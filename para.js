/* ============================================================
   一段话 → 影子跟读练习生成
   依赖：app.js 通过 window.EW_PARA.init(host) 注入能力；
        AI 改写走 coach.js 已封装的云端 LLM 通道（失败降级为本地切句）
   ============================================================ */
(function () {
  'use strict';

  var H = null;
  var ui = { busy: false, msg: '', text: '' };

  var AI_SYS =
    '你是英式英语（RP / en-GB）口语陪练老师，面向中国英语初学者（A1~A2）。\n' +
    '# 任务\n把学生给的一段话，改写成适合影子跟读的短句练习，并给简短中文意思。\n' +
    '# 输出 Schema（只输出 JSON，不要 Markdown）\n' +
    '{"lines":[{"en":"短英文句子","cn":"简短中文意思"}]}\n' +
    '# 约束\n' +
    '1. 最多 12 句；每句尽量 4~14 个英文词，适合开口跟读；\n' +
    '2. 用规范英式英语拼写与表达（colour / programme / theatre 等），语法严谨；\n' +
    '3. 若原文是中文，译成自然简单的英文；若原文已是英文，只做必要的拆句与简化，不改变原意；\n' +
    '4. 不照抄受版权保护的长篇原文；只围绕学生给的这段话做教学改写；\n' +
    '5. en 字段必须是纯英文，cn 字段不超过 30 个汉字。';

  function cutSentences(s, isCn) {
    var ends = isCn ? '。！？!?；;' : '.!?';
    var buf = '', out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      buf += c;
      if (ends.indexOf(c) >= 0) {
        if (!isCn && /\b(Mr|Mrs|Ms|Dr|St|vs|No|Jr|Sr)$/.test(buf.trim().replace(/[.!?]$/, ''))) continue;
        var nxt = s.charAt(i + 1) || '';
        if (!nxt || /\s/.test(nxt)) { if (buf.trim()) out.push(buf.trim()); buf = ''; }
      }
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  }
  function splitLines(raw) {
    var text = String(raw || '').replace(/\r/g, '').trim();
    if (!text) return [];
    var isCn = /[\u4e00-\u9fff]/.test(text);
    var lines = [];
    text.split(/\n+/).forEach(function (row) {
      var t = row.trim().replace(/^[-•*·\d.、)\s]+/, '').trim();
      if (!t) return;
      cutSentences(t, isCn).forEach(function (piece) {
        piece = piece.trim();
        if (!piece) return;
        // 过长句按逗号 / 分号再切，方便初学跟读
        if (piece.length > 180) {
          piece.split(/[,，;；]/).forEach(function (p) {
            p = p.trim();
            if (p.length > 4) lines.push(p.length > 160 ? p.slice(0, 160) : p);
          });
        } else lines.push(piece);
      });
    });
    lines = lines.filter(function (x) { return x.length >= 3; }).slice(0, 40);
    if (!isCn) lines = lines.filter(function (x) { return /[a-z]/i.test(x); });
    return lines;
  }
  function parseJson(text) {
    var s = String(text || '').replace(/```json/gi, '').replace(/```/g, '').trim();
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }
  }
  function normEn(s) {
    var t = String(s || '').replace(/\s+/g, ' ').trim();
    if (!t || /[\u4e00-\u9fff]/.test(t)) return '';
    if (!/[.!?]$/.test(t)) t += '.';
    return t;
  }
  function apply(lines, trans, label, original) {
    lines = (lines || []).map(normEn).filter(Boolean).slice(0, 40);
    if (!lines.length) return false;
    H.loadShadowLines(lines, trans || [], label, original || '');
    return true;
  }

  async function build(useAI) {
    if (ui.busy) return;
    var raw = ui.text || (document.getElementById('paraInput') || {}).value || '';
    var text = String(raw).trim();
    if (!text) { H.toast('先粘贴一段英文或中文', 'err'); return; }
    if (text.length > 3000) { H.toast('一次最多 3000 字，先分两段来练', 'err'); return; }

    if (!useAI) {
      var lines = splitLines(text);
      if (!lines.length) {
        ui.msg = '这段话里没有识别到英文句子；点「✨ AI 改写成初学跟读句」可把中文转成英文练习。';
        H.render(); return;
      }
      if (apply(lines, [], '我粘贴的一段话', text)) {
        ui.msg = '已切成 ' + lines.length + ' 句，点「▶ 开始跟读」逐句练；也可点「🎙 载入并逐词纠错」。';
        H.render();
        H.toast('已切好 ' + lines.length + ' 句，可以开始跟读', 'ok');
      }
      return;
    }

    ui.busy = true; ui.msg = '✨ AI 正在把这段话改成适合跟读的短句…';
    H.render();
    try {
      if (!H.ask) throw new Error('云端未连接');
      var out = await H.ask(AI_SYS, '请把下面这段话改写成适合初学者影子跟读的英文短句，并附中文意思：\n\n' + text);
      var obj = parseJson(out);
      var items = obj && Array.isArray(obj.lines) ? obj.lines : [];
      var en = [], cn = [];
      items.forEach(function (x) {
        var e = normEn(x && x.en);
        if (!e || en.length >= 12) return;
        en.push(e); cn.push(String((x && x.cn) || '').trim().slice(0, 40));
      });
      if (!en.length) throw new Error('AI 没有返回可用的跟读句');
      if (apply(en, cn, 'AI 改写 · 我的一段话', text)) {
        ui.msg = 'AI 已改成 ' + en.length + ' 句适合跟读的英文（附中文译文），逐句英音朗读已准备好。';
        H.render();
        H.toast('已生成 ' + en.length + ' 句跟读练习 ✓', 'ok');
      }
    } catch (e) {
      var lines2 = splitLines(text);
      if (apply(lines2, [], '本地切句 · 我的一段话', text)) {
        ui.msg = 'AI 暂时没连上（' + String((e && e.message) || '网络原因').slice(0, 30) + '），已按原句直接切分 ' + lines2.length + ' 句，照样能跟读。';
        H.render();
        H.toast('AI 暂不可用，已按原句切分跟读', 'ok');
      } else {
        var reason = String((e && e.message) || '网络原因');
        ui.msg = /登录/.test(reason)
          ? '把中文改写成英文跟读句需要云端 AI（当前提示：' + reason.slice(0, 30) + '）。可以先直接粘贴一段英文，点「✂️ 直接切句跟读」立即开练；登录 / 联网后再用 AI 改写。'
          : 'AI 暂时没连上（' + reason.slice(0, 30) + '），这段话里也没有识别到英文句子；可直接粘贴英文段落点「✂️ 直接切句跟读」。';
        ui.busy = false; H.render();
        H.toast('AI 暂不可用，请粘贴英文段落直接切句', 'err');
      }
    }
    ui.busy = false;
    H.render();
  }
  function toDrill() {
    var raw = ui.text || (document.getElementById('paraInput') || {}).value || '';
    var lines = (H.shadowLines && H.shadowLines()) || splitLines(raw);
    if (!lines.length) {
      build(false);
      lines = (H.shadowLines && H.shadowLines()) || [];
    }
    if (!lines.length) { H.toast('还没有可跟读的句子', 'err'); return; }
    var first = lines[0];
    if (H.navigate) H.navigate('coach');
    if (window.EW_COACH) {
      window.EW_COACH.setMode('drill');
      window.EW_COACH.setTarget(first, '我的段落 · 第 1 / ' + lines.length + ' 句');
    }
    H.toast('已载入「跟读纠错」：点「🎙 我来读」，读错会逐词标出来', 'ok');
  }

  function render() {
    var saved = H.paragraphText ? H.paragraphText() : '';
    var val = ui.text || saved || '';
    return '<div class="para-card">' +
      '<div class="para-head"><div><h2>📄 给我一段话 → 练口语影子跟读</h2>' +
      '<p>粘贴一段英文自动按句切分；粘贴中文可让 AI 转成适合初学者的英文短句并配译文。生成后逐句英音朗读、跟读留白、录音对比，也能逐词纠错。</p></div>' +
      '<span class="pill pill-soft">en-GB 英音</span></div>' +
      '<textarea id="paraInput" class="input para-input" placeholder="例如：Good morning, Mrs Brown. Is this your handbag? Thank you very much.&#10;（也可以直接贴一段中文，让 AI 改成简单英文来练）">' + esc(val) + '</textarea>' +
      '<div class="row para-actions">' +
        '<button class="btn btn-primary" data-act="para-build" type="button"' + (ui.busy ? ' disabled' : '') + '>✂️ 直接切句跟读</button>' +
        '<button class="btn btn-soft" data-act="para-ai" type="button"' + (ui.busy ? ' disabled' : '') + '>' + (ui.busy ? '✨ AI 改写中…' : '✨ AI 改写成初学跟读句') + '</button>' +
        '<button class="btn btn-ghost" data-act="para-drill" type="button">🎙 载入并逐词纠错</button>' +
      '</div>' +
      (ui.msg ? '<div class="para-msg tiny">' + esc(ui.msg) + '</div>' : '') +
      '</div>';
  }
  function esc(s) { return H ? H.esc(s) : String(s == null ? '' : s); }

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'paraInput') ui.text = e.target.value;
  });

  function onClick(act, el) {
    if (act === 'para-build') { build(false); return true; }
    if (act === 'para-ai') { build(true); return true; }
    if (act === 'para-drill') { toDrill(); return true; }
    if (act === 'para-focus') {
      if (H.navigate) H.navigate('shadow');
      setTimeout(function () { var t = document.getElementById('paraInput'); if (t) { t.focus(); t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, 80);
      return true;
    }
    return false;
  }

  window.EW_PARA = {
    init: function (host) { H = host; },
    render: render,
    onClick: onClick,
    setText: function (t, label) {
      ui.text = String(t || '');
      ui.msg = label ? '已从「' + label + '」取到英文句子，点「✂️ 直接切句跟读」即可开始。' : '';
      if (H.saveParagraphText) H.saveParagraphText(ui.text);
      H.render();
      setTimeout(function () { var e = document.getElementById('paraInput'); if (e) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60);
    }
  };
})();
