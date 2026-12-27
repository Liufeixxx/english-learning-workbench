/* ============================================================
   coach.js · AI 口语陪练台（v3.0.0）
   三种模式：自由对话 / 句子批改 / 跟读纠错
   依赖：app.js 通过 window.EW_COACH.init(host) 注入能力
   ------------------------------------------------------------
   能力边界（务必如实告知使用者）：
   浏览器 SpeechRecognition 只能给出「识别出的文字 + 置信度」，
   无法测量音准、重音、语调。本模块做的是「目标句 ↔ 识别文字」
   的逐词比对与推测性提示，不是专业发音评分。
   ============================================================ */
(function () {
  'use strict';

  var H = null;
  var MODE = 'chat';                 // chat | sentence | drill
  var busy = false;
  var LOG_LIMIT = 40;               // 对话记录上限，避免云端 payload 膨胀
  var rec = null;                    // 跟读识别实例
  var inputRec = null;               // 自由对话的语音输入实例
  var ui = {
    draft: '', manual: '', interim: '', heard: '',
    listening: false, continuous: false, error: '', notice: '', result: null, aiHint: '', aiHintState: ''
  };
  var drillTarget = '';
  var drillSource = '';

  /* ---------- 小工具 ---------- */
  function esc(s) { return H ? H.esc(s) : String(s == null ? '' : s); }
  function toast(m, k) { if (H) H.toast(m, k); }
  function state() { return H.getState(); }
  function save() { H.save(); }
  function log() {
    var s = state();
    if (!Array.isArray(s.coachLog)) s.coachLog = [];
    return s.coachLog;
  }
  function push(entry) {
    var L = log();
    entry.id = H.uid(); entry.at = Date.now();
    L.push(entry);
    if (L.length > LOG_LIMIT) L.splice(0, L.length - LOG_LIMIT);
    save();
  }
  function rerender() {
    H.render();
    requestAnimationFrame(function () {
      var box = document.getElementById('coachLog');
      if (box) box.scrollTop = box.scrollHeight;
    });
  }
  function setError(msg) { ui.error = msg; ui.notice = ''; rerender(); }
  function clearError() { if (ui.error) { ui.error = ''; } }

  /* ---------- 结构化提示词（角色 + 流程 + 输出 Schema + 约束） ---------- */
  var BASE_ROLE = '# 角色\n' +
    '你是「英音陪练 Amy」，有 15 年经验，专教中国成年初学者的英式英语口语。' +
    '学生正在学《新概念英语》第一册，水平约 CEFR A1–A2，需要鼓励而不是被纠错打击。\n\n' +
    '# 约束\n' +
    '- 只挑最值得改的 1–2 个点，讲中文要大白话，不超过 40 字；学生说得没问题时不要硬找错。\n' +
    '- 英文一律用简洁、自然的英式表达，不用生僻词、不写长句。\n' +
    '- 不确定时说「需核实」，不编造规则。\n' +
    '- 只输出合法 JSON，禁止输出 JSON 以外的任何文字、解释或代码块标记。\n\n';

  var CHAT_SYS = BASE_ROLE +
    '# 任务\n看懂学生想说什么（中文也接受），用英文自然地接一句话，并顺势问一个相关的小问题，把对话继续下去。\n\n' +
    '# 输出 Schema（字段顺序固定）\n' +
    '{"reply_en":"英文回应 + 一个追问，合计不超过 25 词",' +
    '"reply_cn":"对应中文意思，不超过 20 字",' +
    '"tip":"只挑 1 个最值得改的点，中文不超过 40 字；完全没问题就填空字符串",' +
    '"fixed":"学生英文有错时给改正后的整句；否则空字符串"}\n\n' +
    '# 示例\n学生："I am go to shop yesterday."\n' +
    '{"reply_en":"Oh, did you buy anything nice? I went shopping on Saturday too!","reply_cn":"哦，你买了什么好东西吗？我周六也去逛了！","tip":"昨天的事动词要用过去式，go 变 went。","fixed":"I went to the shop yesterday."}';

  var SENTENCE_SYS = BASE_ROLE +
    '# 任务\n批改学生发来的一个英文句子。先肯定说对的地方，再给最少量的修改、一条更地道的说法，最后一句中文点明为什么。\n\n' +
    '# 输出 Schema（字段顺序固定）\n' +
    '{"ok":"说对的地方，中文不超过 20 字",' +
    '"fixes":[{"from":"原句里的错误片段","to":"改后的片段","why":"中文不超过 25 字"}],' +
    '"better":"更地道自然的完整英文一句（若原句已很好就填原句）",' +
    '"better_cn":"上面那句的中文意思",' +
    '"note":"一句话整体建议，中文不超过 30 字"}\n' +
    'fixes 最多 2 条；没有错误时 fixes 为空数组 []。\n\n' +
    '# 示例\n学生："He don\'t like apples."\n' +
    '{"ok":"意思表达得很清楚","fixes":[{"from":"don\'t","to":"doesn\'t","why":"主语 he 是第三人称单数，要用 doesn\'t。"}],"better":"He doesn\'t like apples.","better_cn":"他不喜欢苹果。","note":"记住 he / she / it 后面配 does / doesn\'t。"}';

  var HINT_SYS = BASE_ROLE +
    '# 任务\n学生在做英式英语跟读。下面给出「目标句」和「浏览器语音识别听到的文字」。' +
    '请根据两者的差异，用一句中文给出最可能有用的发音提醒，并明确这是基于识别文字的推测。\n\n' +
    '# 输出 Schema\n{"hint":"一句中文，不超过 45 字，以「可能」或「试试」开头"}\n\n' +
    '# 约束\n不要声称听到了学生的声音，不要给分数，不要评价音准；只根据文字差异推测容易吞掉或读错的词。';

  /* ---------- 云端 LLM：超时保护 + 一次重试 + 明确失败 ---------- */
  function parseJsonObject(text) {
    var s = String(text || '').replace(/```json/gi, '').replace(/```/g, '').trim();
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }
  }
  async function aiChat(system, user, deadlineMs) {
    var cloud = H.getCloud();
    if (!H.cloudReady() || !cloud || !cloud.llm) throw new Error('云端未连接');
    var deadline = Date.now() + (deadlineMs || 22000);
    var lastErr = null;
    for (var attempt = 0; attempt < 2; attempt++) {
      try {
        var models = await cloud.llm.models.list();
        var model = (models || []).find(function (m) { return m.disabled !== true; });
        if (!model) throw new Error('暂时没有可用的模型');
        var buf = '';
        var stream = await cloud.llm.chat.completions.create({
          model: model.id,
          messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
          stream: true,
          temperature: 0.4
        });
        for await (var chunk of stream) {
          if (Date.now() > deadline) break;
          var d = chunk && chunk.choices && chunk.choices[0] && chunk.choices[0].delta;
          if (d && d.content) buf += d.content;
        }
        if (buf.trim()) return buf;
        lastErr = new Error('AI 没有返回内容');
      } catch (e) {
        lastErr = e;
        // 确定性错误（未连接 / 无模型）不重试；瞬时错误才重试一次
        if (/云端未连接|没有可用的模型/.test(String(e && e.message))) break;
      }
    }
    throw lastErr || new Error('AI 暂时没连上');
  }
  function friendlyError(e) {
    var m = String((e && e.message) || e || '');
    if (/云端未连接/.test(m)) return '云端还没连上，AI 反馈暂不可用。你的输入已保留，检查一下网络后点重试。';
    if (/超时|deadline|timeout/i.test(m)) return 'AI 回复超时了，请点重试。';
    if (/没有可用的模型|没有返回内容/.test(m)) return 'AI 这次没给出有效回复，请点重试。';
    return 'AI 暂时没连上（' + m.slice(0, 40) + '），你的输入已保留，可点重试。';
  }

  /* ---------- 断网/失败时的本地规则兜底（先跑通，不静默中断） ---------- */
  function localSentenceFeedback(text) {
    var t = String(text || '').trim();
    var fixes = [];
    function add(from, to, why) { if (fixes.length < 2) fixes.push({ from: from, to: to, why: why }); }
    if (/^i\s/i.test(t) && !/^I\s/.test(t)) add('i', 'I', '英文里的「我」永远要大写。');
    if (t && !/[.!?]$/.test(t)) add('句末', '加上 . / ? / !', '句子结尾别忘标点。');
    if (/\b(he|she|it)\s+don't\b/i.test(t)) add("don't", "doesn't", 'he / she / it 后面要用 doesn\'t。');
    if (/\bi\s+am\s+agree\b/i.test(t)) add('I am agree', 'I agree', 'agree 是动词，前面不加 am。');
    if (/\ba\s+[aeiou]/i.test(t)) add('a + 元音', 'an + 元音', '元音音素前用 an，不用 a。');
    if (/\bvery\s+like\b/i.test(t)) add('very like', 'like ... very much', '「很喜欢」不说 very like。');
    var better = t;
    fixes.forEach(function (f) {
      if (f.from && f.to && f.to.indexOf(' ') < 0) better = better.replace(new RegExp('\\b' + f.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'), f.to);
    });
    if (better === t) better = t.charAt(0).toUpperCase() + t.slice(1);
    if (better && !/[.!?]$/.test(better)) better += '.';
    return {
      ok: fixes.length ? '意思说清楚了' : '句子整体没问题',
      fixes: fixes,
      better: better || t,
      better_cn: '（离线模式暂不提供中文翻译）',
      note: fixes.length ? '先改这一两处就很自然了。' : '保持这样，多说几句练语感。',
      offline: true
    };
  }
  function localChatReply(text) {
    var t = String(text || '').trim();
    var isCn = /[\u4e00-\u9fff]/.test(t);
    return {
      reply_en: isCn ? 'I see! Could you say that in one short English sentence?' : 'Nice! Can you tell me one more thing about it?',
      reply_cn: isCn ? '我明白啦，能试着用一句简单英文说说吗？' : '说得不错！能再多讲一点点吗？',
      tip: '离线模式先练开口，联网后我会给更具体的反馈。',
      fixed: '', offline: true
    };
  }

  /* ---------- 发送：自由对话 / 句子批改 ---------- */
  // 连续语音对话：AI 说完 → 自动开启下一轮收音，形成「你一句我一句」的实时往来
  function speakReply(text) {
    if (!text) return;
    if (ui.continuous && MODE === 'chat') {
      H.speakWithDone(text, function () { if (ui.continuous) startInputASR(true); });
    } else H.speak(text);
  }
  function recentContext() {
    return log().slice(-8).map(function (m) {
      return (m.role === 'me' ? '学生：' : '老师：') + String(m.text || '').slice(0, 160);
    }).join('\n');
  }
  async function send() {
    var text = String(ui.draft || '').trim();
    if (!text) { toast('先说点什么吧', 'err'); return; }
    if (busy) return;
    clearError();
    var ctx = recentContext();          // 先取历史，避免把本句重复喂给模型
    push({ role: 'me', text: text, kind: MODE });
    ui.draft = ''; busy = true; ui.notice = 'Amy 正在想…';
    rerender();

    var system = MODE === 'sentence' ? SENTENCE_SYS : CHAT_SYS;
    var user = MODE === 'sentence'
      ? '请批改这句英文：\n' + text
      : '最近对话：\n' + (ctx || '（这是第一句）') + '\n\n学生刚说：' + text + '\n\n请按 Schema 只输出 JSON。';
    var raw = '';
    try {
      raw = await aiChat(system, user);
      var obj = parseJsonObject(raw);
      if (!obj) throw new Error('AI 回复格式无法解析');
      if (MODE === 'sentence') {
        obj.offline = false;
        push({ role: 'ai', kind: 'sentence', text: text, data: obj });
        ui.result = obj;
        if (obj.better) speakReply(obj.better);
      } else {
        obj.offline = false;
        push({ role: 'ai', kind: 'chat', text: obj.reply_en || '', data: obj });
        if (obj.reply_en) speakReply(obj.reply_en);
      }
      var s = state();
      if (!s.coachStats) s.coachStats = { turns: 0, sentences: 0, drills: 0 };
      if (MODE === 'sentence') s.coachStats.sentences++; else s.coachStats.turns++;
      save();
      ui.notice = '';
    } catch (e) {
      // 降级：本地规则照样给反馈，并明确标注是离线结果，绝不静默中断
      var fb = MODE === 'sentence' ? localSentenceFeedback(text) : localChatReply(text);
      push({
        role: 'ai', kind: MODE === 'sentence' ? 'sentence' : 'chat',
        text: MODE === 'sentence' ? (fb.better || text) : fb.reply_en,
        data: fb, failed: friendlyError(e)
      });
      ui.notice = ''; ui.error = friendlyError(e) + ' 已先用本地规则给出基础反馈。';
      // 降级也不断链：照样朗读兜底回复，连续对话模式下继续下一轮
      speakReply(MODE === 'sentence' ? (fb.better || text) : fb.reply_en);
    }
    busy = false;
    rerender();
  }
  async function retryLast() {
    var L = log();
    var last = L[L.length - 1];
    if (!last || last.role !== 'ai') return;
    var idx = -1;
    for (var i = L.length - 2; i >= 0; i--) { if (L[i].role === 'me') { idx = i; break; } }
    if (idx < 0) return;
    // 回滚本次「学生原句 + 失败的 AI 回复」，再由 send() 重新写入，避免重复
    var original = String(L[idx].text || '');
    var originalMode = L[idx].kind === 'sentence' ? 'sentence' : 'chat';
    L.splice(idx);
    ui.draft = original;
    MODE = originalMode;
    ui.error = '';
    save();
    await send();
  }

  /* ---------- 跟读纠错：语音识别 + 逐词比对 ---------- */
  function tokWords(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).filter(Boolean);
  }
  function diffWords(target, heard) {
    var a = tokWords(target), b = tokWords(heard);
    var n = a.length, m = b.length;
    var dp = [];
    for (var i = 0; i <= n; i++) { dp.push(new Array(m + 1).fill(0)); }
    for (var i2 = n - 1; i2 >= 0; i2--) {
      for (var j2 = m - 1; j2 >= 0; j2--) {
        dp[i2][j2] = a[i2] === b[j2] ? dp[i2 + 1][j2 + 1] + 1 : Math.max(dp[i2 + 1][j2], dp[i2][j2 + 1]);
      }
    }
    var ops = [], i3 = 0, j3 = 0;
    while (i3 < n && j3 < m) {
      if (a[i3] === b[j3]) { ops.push({ t: 'ok', a: a[i3] }); i3++; j3++; }
      else if (dp[i3 + 1][j3] >= dp[i3][j3 + 1]) { ops.push({ t: 'miss', a: a[i3] }); i3++; }
      else { ops.push({ t: 'extra', b: b[j3] }); j3++; }
    }
    while (i3 < n) { ops.push({ t: 'miss', a: a[i3++] }); }
    while (j3 < m) { ops.push({ t: 'extra', b: b[j3++] }); }
    // 把相邻的「漏 + 多」合并成「读成了别的词」，更易读
    var merged = [];
    for (var k = 0; k < ops.length; k++) {
      if (ops[k].t === 'miss' && ops[k + 1] && ops[k + 1].t === 'extra') {
        merged.push({ t: 'wrong', a: ops[k].a, b: ops[k + 1].b }); k++;
      } else merged.push(ops[k]);
    }
    var hit = merged.filter(function (o) { return o.t === 'ok'; }).length;
    return { ops: merged, hit: hit, total: n, rate: n ? Math.round(hit / n * 100) : 0 };
  }
  function localPronHints(d) {
    var hints = [];
    var bad = d.ops.filter(function (o) { return o.t === 'wrong' || o.t === 'miss'; }).map(function (o) { return o.a; });
    if (!d.total) return ['没有可比对的目标句。'];
    if (!d.hit) hints.push('一个词都没对上，可能没说清或没对准麦克风；试试放慢到 0.75× 再读一遍。');
    else if (d.rate < 60) hints.push('句子偏长时容易漏词，试试先拆成两半读，或把留白调长一点。');
    if (bad.some(function (w) { return /^(think|thank|three|this|that|the|mouth|both|with)$/.test(w); })) {
      hints.push('带 th 的词容易含糊：舌尖轻触上齿再送气，别读成 s 或 z。');
    }
    if (bad.some(function (w) { return /s$/.test(w) && w.length <= 5; }) || bad.some(function (w) { return /^(is|it's|lets|books|cats)$/.test(w); })) {
      hints.push('词尾的 -s 很轻，容易被吞掉，试着把最后一个音轻轻带出来。');
    }
    if (d.ops.some(function (o) { return o.t === 'wrong' && o.a && o.b && o.a.slice(-2) === 'ed'; })) {
      hints.push('-ed 结尾别整个吞掉，过去式的词尾要给一个轻音。');
    }
    if (!hints.length) hints.push('每个词都识别到了，节奏保持住；再练一遍可以试着模仿原声的连读和语调。');
    return hints.slice(0, 2);
  }
  function asrSupported() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
  function stopASR() {
    if (rec) { try { rec.abort(); } catch (e) { } rec = null; }
    ui.listening = false;
  }
  function startASR() {
    if (ui.listening) { stopASR(); rerender(); return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      ui.error = '这个浏览器不支持语音识别（建议用 Chrome / Edge）。可以把刚才读的英文打在下面，照样能逐词比对。';
      rerender(); return;
    }
    ui.error = ''; ui.interim = ''; ui.heard = ''; ui.result = null; ui.aiHint = ''; ui.aiHintState = '';
    try {
      rec = new SR();
      rec.lang = 'en-GB'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
      var confidence = null;
      rec.onresult = function (ev) {
        var finalTxt = '', interimTxt = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var r = ev.results[i];
          if (r.isFinal) {
            finalTxt += r[0].transcript;
            if (typeof r[0].confidence === 'number' && r[0].confidence > 0) confidence = r[0].confidence;
          } else interimTxt += r[0].transcript;
        }
        if (finalTxt) ui.heard = (ui.heard + ' ' + finalTxt).trim();
        ui.interim = interimTxt;
        var box = document.getElementById('coachHeard');
        if (box) box.textContent = ui.heard || ui.interim || '（正在听…）';
      };
      rec.onerror = function (ev) {
        stopASR();
        var code = String((ev && ev.error) || '');
        if (code === 'not-allowed' || code === 'service-not-allowed') ui.error = '麦克风没被允许。请在浏览器地址栏放行麦克风；也可以把刚才读的英文打在下面手动比对。';
        else if (code === 'network') ui.error = '浏览器语音识别服务连不上（这类识别需要联网）。已切换为手动输入比对，不影响练习。';
        else if (code === 'no-speech') ui.error = '没听到声音，靠近麦克风再说一次；也可以手动输入比对。';
        else ui.error = '语音识别没能完成（' + code + '），请用下方手动输入比对。';
        rerender();
      };
      rec.onend = function () {
        if (!ui.listening) return;
        ui.listening = false; rec = null; ui.interim = '';
        finishDrill(confidence);
      };
      rec.start();
      ui.listening = true;
      rerender();
    } catch (e) {
      stopASR();
      ui.error = '语音识别启动失败，可以用下方手动输入比对。';
      rerender();
    }
  }
  function finishDrill(confidence) {
    var heard = String(ui.heard || '').trim();
    if (!heard) {
      ui.error = '没识别出文字。可以再说一次，或把刚才读的英文打在下面手动比对。';
      ui.result = null; rerender(); return;
    }
    var d = diffWords(drillTarget, heard);
    ui.result = {
      kind: 'drill', target: drillTarget, heard: heard,
      rate: d.rate, hit: d.hit, total: d.total, ops: d.ops,
      confidence: confidence,
      hints: localPronHints(d),
      lowConfidence: (typeof confidence === 'number' && confidence > 0 && confidence < 0.72)
    };
    var s = state();
    if (!s.coachStats) s.coachStats = { turns: 0, sentences: 0, drills: 0 };
    s.coachStats.drills = (s.coachStats.drills || 0) + 1;
    save();
    rerender();
    // 异步补一句「基于识别文字的推测性发音提示」；失败不影响已有的本地提示
    if (H.cloudReady() && d.rate < 100) {
      ui.aiHintState = 'loading';
      var hintBox = document.getElementById('coachAiHint');
      if (hintBox) hintBox.textContent = 'Amy 正在根据识别结果想一句提示…';
      aiChat(HINT_SYS, '目标句：' + drillTarget + '\n识别到的文字：' + heard +
        '\n漏掉或读错的词：' + d.ops.filter(function (o) { return o.t !== 'ok'; })
          .map(function (o) { return o.a || o.b; }).join(', '), 12000).then(function (raw) {
        var obj = parseJsonObject(raw);
        ui.aiHint = obj && obj.hint ? String(obj.hint) : '';
        ui.aiHintState = ui.aiHint ? 'done' : 'fail';
      }).catch(function () { ui.aiHint = ''; ui.aiHintState = 'fail'; }).then(function () {
        var box = document.getElementById('coachAiHint');
        if (box) box.textContent = ui.aiHint || (ui.aiHintState === 'fail' ? 'AI 提示暂时没连上，上面的基础提示仍然有效。' : '');
      });
    }
  }
  function manualCompare() {
    var t = String(ui.manual || '').trim();
    if (!t) { toast('先把刚才读的英文打进来', 'err'); return; }
    ui.heard = t; ui.error = '';
    finishDrill(null);
    ui.manual = '';
  }
  function setTarget(text, source) {
    drillTarget = String(text || '').trim();
    drillSource = source || '';
    ui.heard = ''; ui.interim = ''; ui.result = null; ui.error = ''; ui.aiHint = ''; ui.aiHintState = '';
    stopASR();
    rerender();
  }
  function pickShadowLine() {
    var lines = H.lines() || [];
    if (!lines.length) {
      // 没载入课文时给一句默认的初学句
      setTarget('Excuse me, is this your handbag?', '默认练习句');
      toast('还没载入课文，先用一句默认练习句', 'ok');
      return;
    }
    var cur = lines[Math.min(H.lineIndex ? H.lineIndex() : 0, lines.length - 1)] || lines[0];
    setTarget(cur, H.sourceLabel() + ' · 当前句');
  }

  /* ---------- 页面渲染 ---------- */
  function modeTabs() {
    var defs = [['chat', '💬 自由对话'], ['sentence', '✏️ 句子批改'], ['drill', '🎙 跟读纠错']];
    return '<div class="coach-tabs">' + defs.map(function (d) {
      return '<button class="coach-tab ' + (MODE === d[0] ? 'active' : '') + '" data-act="coach-mode" data-v="' + d[0] + '">' + d[1] + '</button>';
    }).join('') + '</div>';
  }
  function bubbleHtml(m) {
    var escText = esc(m.text || '');
    if (m.role === 'me') {
      return '<div class="cb-row me"><div class="cb-bubble me">' + escText + '</div></div>';
    }
    var d = m.data || {};
    if (m.kind === 'sentence') {
      var fixes = Array.isArray(d.fixes) ? d.fixes : [];
      var fixHtml = fixes.map(function (f) {
        return '<div class="cf-line"><span class="cf-from">' + esc(f.from) + '</span><span class="cf-arrow">→</span>' +
          '<span class="cf-to">' + esc(f.to) + '</span><span class="cf-why">' + esc(f.why) + '</span></div>';
      }).join('');
      var better = String(d.better || m.text || '');
      return '<div class="cb-row ai"><div class="cb-bubble ai cb-sentence">' +
        '<div class="cb-who">Amy · 句子反馈' + (d.offline ? ' <span class="cb-offline">离线基础版</span>' : '') + '</div>' +
        '<div class="cf-ok">✅ ' + esc(d.ok || '写得不错') + '</div>' +
        (fixHtml ? '<div class="cf-fixes">' + fixHtml + '</div>' : '<div class="cf-ok">没有需要改的地方</div>') +
        '<div class="cf-better"><span class="en">' + esc(better) + '</span>' +
          '<button class="btn btn-ghost btn-sm" data-act="coach-speak" data-text="' + esc(better) + '">🔊 听示范</button></div>' +
        (d.better_cn ? '<div class="tiny muted">' + esc(d.better_cn) + '</div>' : '') +
        (d.note ? '<div class="cf-note">💡 ' + esc(d.note) + '</div>' : '') +
        (m.failed ? '<div class="cb-fail">⚠️ ' + esc(m.failed) + '</div>' : '') +
        '</div></div>';
    }
    var reply = String(d.reply_en || m.text || '');
    return '<div class="cb-row ai"><div class="cb-bubble ai">' +
      '<div class="cb-who">Amy' + (d.offline ? ' <span class="cb-offline">离线基础版</span>' : '') + '</div>' +
      '<div class="cb-en en">' + esc(reply) + '</div>' +
      (d.reply_cn ? '<div class="cb-cn">' + esc(d.reply_cn) + '</div>' : '') +
      (d.fixed ? '<div class="cf-line"><span class="cf-from">你说的</span><span class="cf-arrow">→</span><span class="cf-to">' + esc(d.fixed) + '</span></div>' : '') +
      (d.tip ? '<div class="cf-note">💡 ' + esc(d.tip) + '</div>' : '') +
      '<div class="cb-actions"><button class="btn btn-ghost btn-sm" data-act="coach-speak" data-text="' + esc(reply) + '">🔊 再听一遍</button></div>' +
      (m.failed ? '<div class="cb-fail">⚠️ ' + esc(m.failed) + '</div>' : '') +
      '</div></div>';
  }
  function chatPanel() {
    var L = log();
    if (!L.length) {
      return '<div class="coach-empty"><div class="ce-ico">💬</div>' +
        '<h3>随时说一句，我接着跟你聊</h3>' +
        '<p>中文、英文都行。我会用简单英式英语回应你，顺手挑 1–2 个最值得改的地方。</p>' +
        '<div class="ce-chips">' +
          '<button class="cat-chip" data-act="coach-quick" data-v="I went to the park yesterday.">I went to the park yesterday.</button>' +
          '<button class="cat-chip" data-act="coach-quick" data-v="I am very like English.">I am very like English.</button>' +
          '<button class="cat-chip" data-act="coach-quick" data-v="今天我学了新概念第一课">今天我学了新概念第一课</button>' +
        '</div></div>';
    }
    return '<div class="coach-log" id="coachLog">' + L.map(bubbleHtml).join('') + '</div>';
  }
  function sentencePanel() {
    var L = log().filter(function (m) { return m.kind === 'sentence'; });
    if (!L.length) {
      return '<div class="coach-empty"><div class="ce-ico">✏️</div>' +
        '<h3>打一句英文，我帮你看一眼</h3>' +
        '<p>不会长篇讲语法：只说哪里对、最多改 2 处、给一句更地道的说法。</p>' +
        '<div class="ce-chips">' +
          '<button class="cat-chip" data-act="coach-quick" data-v="He don\'t like apples.">He don\'t like apples.</button>' +
          '<button class="cat-chip" data-act="coach-quick" data-v="I am agree with you.">I am agree with you.</button>' +
          '<button class="cat-chip" data-act="coach-quick" data-v="This is my umbrella.">This is my umbrella.</button>' +
        '</div></div>';
    }
    return '<div class="coach-log" id="coachLog">' + L.map(bubbleHtml).join('') + '</div>';
  }
  function drillPanel() {
    var r = ui.result;
    var diffHtml = '';
    if (r && r.ops) {
      diffHtml = '<div class="cd-diff">' + r.ops.map(function (o) {
        if (o.t === 'ok') return '<span class="cd-w ok">' + esc(o.a) + '</span>';
        if (o.t === 'miss') return '<span class="cd-w miss" title="这个词没被识别到">' + esc(o.a) + '</span>';
        if (o.t === 'wrong') return '<span class="cd-w wrong" title="识别成了别的词">' + esc(o.a) + '→' + esc(o.b) + '</span>';
        return '<span class="cd-w extra" title="多出来的词">+' + esc(o.b) + '</span>';
      }).join('') + '</div>' +
      '<div class="cd-legend"><span><i class="cd-dot ok"></i>识别到</span><span><i class="cd-dot miss"></i>没听到</span><span><i class="cd-dot wrong"></i>听成别的词</span><span><i class="cd-dot extra"></i>多出来的</span></div>';
    }
    var resultHtml = '';
    if (r) {
      resultHtml = '<div class="card cd-result">' +
        '<div class="cd-score"><b>' + r.rate + '%</b><span>文字吻合度（' + r.hit + '/' + r.total + ' 词）<br/><small>不是发音分数</small></span></div>' +
        '<div class="cd-heard"><b>识别听到：</b><span class="en">' + esc(r.heard) + '</span></div>' +
        diffHtml +
        (r.lowConfidence ? '<div class="cd-warn">⚠️ 这次识别置信度偏低，可能是环境吵或语速偏快，不代表一定读错。</div>' : '') +
        '<div class="cd-hints">' + (r.hints || []).map(function (h) { return '<div>💡 ' + esc(h) + '</div>'; }).join('') + '</div>' +
        '<div class="cd-aihint" id="coachAiHint">' + esc(ui.aiHintState === 'loading' ? 'Amy 正在根据识别结果想一句提示…' : ui.aiHint || '') + '</div>' +
        '<div class="row" style="margin-top:10px">' +
          '<button class="btn btn-soft btn-sm" data-act="drill-again">🔁 再读一次</button>' +
          '<button class="btn btn-ghost btn-sm" data-act="coach-speak" data-text="' + esc(r.target) + '">🔊 听原声</button>' +
          '<button class="btn btn-ghost btn-sm" data-act="drill-next">⏭ 换一句</button>' +
        '</div></div>';
    }
    return '<div class="cd-target card">' +
      '<div class="cd-label">要跟读的句子 <span class="tiny muted">' + esc(drillSource) + '</span></div>' +
      '<div class="cd-sentence en">' + esc(drillTarget || '点「取跟读页当前句」或自己输入一句') + '</div>' +
      '<div class="row" style="margin-top:10px">' +
        '<button class="btn btn-primary btn-sm" data-act="drill-start">' + (ui.listening ? '⏹ 停止收音' : '🎙 我来读') + '</button>' +
        '<button class="btn btn-ghost btn-sm" data-act="coach-speak" data-text="' + esc(drillTarget) + '">🔊 先听一遍</button>' +
        '<button class="btn btn-ghost btn-sm" data-act="drill-pick">📖 取跟读页当前句</button>' +
        '<button class="btn btn-ghost btn-sm" data-act="para-focus">📄 粘一段话来跟读</button>' +
      '</div>' +
      '<div class="cd-live" id="coachHeard">' + esc(ui.listening ? (ui.heard || ui.interim || '（正在听…）') : (ui.heard || '')) + '</div>' +
      '<div class="row cd-manual">' +
        '<input id="coachManual" class="input" placeholder="识别连不上？把刚才读的英文打在这里" value="' + esc(ui.manual) + '" />' +
        '<button class="btn btn-soft btn-sm" data-act="drill-manual">用这段文字比对</button>' +
      '</div>' +
      '<details class="cd-more"><summary>能力说明：能纠正什么、不能纠正什么</summary>' +
        '<p>浏览器的语音识别只能判断「它听成了哪几个词」。这里的比对是<b>目标句 ↔ 识别文字</b>的逐词核对，' +
        '能发现漏词、读成别的词、多读的词，并据此给出<b>推测性</b>的发音提醒。</p>' +
        '<p>它<b>测不了</b>音准、重音、连读和语调，也不会给发音分数；「文字吻合度」不等于发音好坏。' +
        '想真正评估音素级发音，需要接入专业发音评测服务（可作为下一轮迭代）。</p>' +
        '<p>Chrome / Edge 的语音识别依赖联网服务，连不上时请用上面的手动输入框，功能照样可用。</p>' +
      '</details>' +
      '</div>' + resultHtml;
  }
  function inputBar() {
    if (MODE === 'drill') return '';
    var ph = MODE === 'sentence' ? '打一句英文，例如：He don\'t like apples.' : '说点什么…（中英文都行，Enter 发送）';
    return '<div class="coach-inputbar">' +
      (busy ? '<span class="coach-busy">Amy 正在想…</span>' : '') +
      '<textarea id="coachInput" class="input" rows="2" placeholder="' + esc(ph) + '">' + esc(ui.draft) + '</textarea>' +
      '<button class="btn btn-primary" data-act="coach-send"' + (busy ? ' disabled' : '') + '>发送</button>' +
      (MODE === 'chat' ? '<button class="btn btn-soft" data-act="coach-asr-input">🎙 说</button>' : '') +
      '</div>';
  }
  function render() {
    var s = state();
    if (!Array.isArray(s.coachLog)) s.coachLog = [];
    if (!drillTarget) drillTarget = 'Excuse me, is this your handbag?';
    var head = '<div class="coach-head">' +
      '<div><h2>🎧 AI 口语陪练</h2><p>随时说、随时改 · 标准英式发音 · 反馈只挑最关键的 1–2 点</p></div>' +
      '<div class="coach-mini-stats"><span class="pill pill-soft">对话 ' + ((s.coachStats && s.coachStats.turns) || 0) + '</span>' +
      '<span class="pill pill-soft">句子 ' + ((s.coachStats && s.coachStats.sentences) || 0) + '</span>' +
      '<span class="pill pill-soft">跟读 ' + ((s.coachStats && s.coachStats.drills) || 0) + '</span></div></div>';

    var banner = ui.error ? '<div class="coach-alert err">⚠️ ' + esc(ui.error) +
      '<button class="btn btn-ghost btn-sm" data-act="coach-retry">重试</button></div>' : '';
    var body = MODE === 'drill' ? drillPanel() : (MODE === 'sentence' ? sentencePanel() : chatPanel());
    var foot = MODE === 'drill' ? '' :
      '<div class="coach-foot"><div class="row" style="gap:8px">' +
        '<button class="btn btn-ghost btn-sm" data-act="coach-clear">清空对话</button>' +
        (MODE === 'chat' ? '<button class="btn ' + (ui.continuous ? 'btn-soft' : 'btn-ghost') + ' btn-sm" data-act="coach-continuous">' +
          (ui.continuous ? '🟢 连续对话：开' : '🎙 连续语音对话') + '</button>' : '') +
      '</div><span class="tiny muted">' +
      (ui.continuous ? 'AI 说完自动继续听你讲，再点一下可关闭' : '对话只保留最近 ' + LOG_LIMIT + ' 条 · 三端同步') +
      '</span></div>';
    return head + modeTabs() + banner + '<div class="coach-body">' + body + '</div>' + inputBar() + foot;
  }

  /* ---------- 对外接口 ---------- */
  function onClick(act, el) {
    switch (act) {
      case 'coach-mode':
        MODE = el.dataset.v || 'chat'; stopASR(); ui.error = ''; ui.result = null;
        state().settings.coachMode = MODE; save();
        rerender(); return true;
      case 'coach-send': send(); return true;
      case 'coach-quick': ui.draft = el.dataset.v || ''; send(); return true;
      case 'coach-speak': H.speak(el.dataset.text || ''); return true;
      case 'coach-retry': if (busy) return true; ui.error = ''; retryLast(); return true;
      case 'coach-clear': {
        var s = state(); s.coachLog = []; ui.result = null; ui.error = '';
        save(); rerender(); toast('对话已清空', 'ok'); return true;
      }
      case 'coach-continuous': {
        ui.continuous = !ui.continuous;
        if (ui.continuous) {
          MODE = 'chat'; ui.error = ''; rerender();
          startInputASR(true);
          toast('连续对话已开启：说一句，Amy 回答后会自动继续听', 'ok');
        } else {
          if (inputRec) { try { inputRec.abort(); } catch (e) { } inputRec = null; }
          stopASR(); toast('连续对话已关闭', 'ok'); rerender();
        }
        return true;
      }
      case 'coach-asr-input': startInputASR(); return true;
      case 'drill-start': startASR(); return true;
      case 'drill-again': ui.heard = ''; ui.result = null; ui.error = ''; ui.aiHint = ''; ui.aiHintState = ''; rerender(); startASR(); return true;
      case 'drill-next': pickShadowLine(); return true;
      case 'drill-pick': pickShadowLine(); return true;
      case 'drill-manual': manualCompare(); return true;
      case 'drill-set-target': setTarget(el.dataset.text || '', '自定义句子'); return true;
      default: return false;
    }
  }
  function startInputASR(autoSend) {
    // 自由对话里的语音输入；连续对话模式下识别完直接发送，形成实时往来
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      ui.error = '这个浏览器不支持语音输入，直接打字一样可以练。';
      ui.continuous = false; rerender(); return;
    }
    var r = new SR();
    inputRec = r;
    r.lang = 'en-GB'; r.interimResults = false; r.continuous = false; r.maxAlternatives = 1;
    r.onresult = function (ev) {
      inputRec = null;
      var txt = ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript || '';
      ui.draft = String(txt || '').trim();
      if (autoSend && ui.continuous && ui.draft) { send(); return; }
      rerender();
      var box = document.getElementById('coachInput'); if (box) box.focus();
      toast('已经转成文字，确认后点发送', 'ok');
    };
    r.onerror = function (ev) {
      inputRec = null;
      var wasContinuous = ui.continuous;
      // 识别失败时主动暂停连聊并明确告知，不静默空转（异常兜底 + 人工介入点）
      if (wasContinuous) ui.continuous = false;
      var code = String((ev && ev.error) || '');
      ui.error = (code === 'network' ? '语音识别服务连不上，请直接打字。' :
        code === 'not-allowed' || code === 'service-not-allowed' ? '麦克风未授权，请直接打字。' :
        '没听清，再说一次或直接打字。') +
        (wasContinuous ? ' 连续对话已暂停，重新点开即可继续。' : '');
      rerender();
    };
    try { r.start(); toast('🎙 正在听，说完会自动停下', 'ok'); }
    catch (e) {
      ui.continuous = false;
      ui.error = '语音输入启动失败，请直接打字。连续对话已暂停。';
      rerender();
    }
  }
  function onInput(id, value) {
    if (id === 'coachInput') { ui.draft = value; return true; }
    if (id === 'coachManual') { ui.manual = value; return true; }
    return false;
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && e.target && e.target.id === 'coachInput') {
      e.preventDefault(); send();
    }
  });

  window.EW_COACH = {
    init: function (host) {
      H = host;
      var m = host.getState().settings && host.getState().settings.coachMode;
      if (m === 'chat' || m === 'sentence' || m === 'drill') MODE = m;
    },
    render: render,
    onClick: onClick,
    onInput: onInput,
    onLeave: function () {
      ui.continuous = false;
      stopASR();
      if (inputRec) { try { inputRec.abort(); } catch (e) { } inputRec = null; }
    },
    getMode: function () { return MODE; },
    setMode: function (m) { if (m === 'chat' || m === 'sentence' || m === 'drill') { MODE = m; H.save(); } },
    setTarget: setTarget,
    ask: aiChat
  };
})();
