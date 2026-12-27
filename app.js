/* ============================================================
   英语学习台 · 应用逻辑
   数据：云端 english_spaces 表（一行 = 一个学习空间）
   本地：localStorage 仅作离线暂存与空间码，不作为唯一存储
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- 0. 常量与工具 ---------------- */
  var CFG = window.__WB_PUBLIC_CONFIG__;
  var TABLE = 'english_spaces';
  var LS_KEY = 'english_desk_space_key';
  var LS_CACHE = 'english_desk_cache_v2';
  var INTERVALS = [1, 2, 4, 7, 15, 30, 60];   // 艾宾浩斯复习间隔（天）
  var CUR = window.NCE_CURRICULUM || { words: [], patterns: [], grammar: [], questions: [] };
  var LES = window.NCE_LESSONS || null;
  var CURRICULUM_VERSION = 4;
  var CATEGORIES = ['单词', '句型', '语法', '文章', '口语', '其他'];
  var CAT_ICON = { '单词': 'abc', '句型': '💬', '语法': '📐', '文章': '📰', '口语': '🗣', '其他': '📌', '笔记': '✍️' };
  var BOOK_COLORS = ['#5b7cfa', '#2eb88c', '#f0a02a', '#8a6cf0', '#e95656', '#3aa8d8'];

  var NAV = [
    { id: 'vocab', ico: '🔤', label: '今日单词' },
    { id: 'books', ico: '📚', label: '课文阅读' },
    { id: 'coach', ico: '🗣', label: 'AI 口语陪练' },
    { id: 'quiz', ico: '✍️', label: '习题练习' },
    { id: 'shadow', ico: '🎧', label: '经典影子跟读' },
    { id: 'review', ico: '🔄', label: '每日复习' },
    { id: 'wordcat', ico: '🗂', label: '分类词库' },
    { id: 'patterns', ico: '💬', label: '核心句型' },
    { id: 'grammar', ico: '📐', label: '语法知识库' },
    { id: 'mistakes', ico: '❌', label: '错题本' },
    { id: 'notes', ico: '📚', label: '我的知识库' },
    { id: 'home', ico: '📖', label: '今日学习' },
    { id: 'me', ico: '👤', label: '我的' }
  ];
  // 侧栏常驻最常用的 7 项（含「我的知识库」），其余收进折叠区，减少视觉冗余
  var PRIMARY_NAV = ['vocab', 'books', 'coach', 'notes', 'quiz', 'shadow', 'review'];
  // 「分类」区保留原有知识点分类入口（不再重复放影子跟读）
  var CAT_NAV = [
    { id: 'categories', ico: '🔤', label: '单词', cat: '单词' },
    { id: 'categories', ico: '💬', label: '句型', cat: '句型' },
    { id: 'categories', ico: '📐', label: '语法', cat: '语法' },
    { id: 'categories', ico: '📰', label: '文章', cat: '文章' }
  ];
  var NCE1_TOTAL = 144;   // 《新概念英语 第一册》共 144 课
  var NCE2_TOTAL = 96;    // 《新概念英语 第二册》共 96 课
  var TAB_IDS = ['vocab', 'books', 'coach', 'review', 'me'];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function uid() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function today() { var d = new Date(); return localDate(d); }
  function localDate(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function addDays(dateStr, n) {
    var p = dateStr.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + n); return localDate(d);
  }
  function daysBetween(a, b) {
    var pa = a.split('-'), pb = b.split('-');
    var da = new Date(+pa[0], +pa[1] - 1, +pa[2]), db = new Date(+pb[0], +pb[1] - 1, +pb[2]);
    return Math.round((db - da) / 86400000);
  }
  function fmtDate(s) { return s ? s.slice(5).replace('-', ' 月 ') + ' 日' : '—'; }
  function strip(s) { return String(s || '').toLowerCase().replace(/[\s.,!?;:'"()\-]/g, ''); }
  function pick(arr, i) { return arr[i % arr.length]; }
  function toast(msg, kind) {
    var t = document.createElement('div');
    t.className = 'toast' + (kind ? ' ' + kind : '');
    t.textContent = msg;
    $('#toastRoot').appendChild(t);
    setTimeout(function () { t.remove(); }, 2800);
  }
  function copyText(txt) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(txt).then(function () { toast('已复制', 'ok'); },
        function () { fallbackCopy(txt); });
    } else fallbackCopy(txt);
  }
  function fallbackCopy(txt) {
    var ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('已复制', 'ok'); } catch (e) { toast('复制失败，请手动选中', 'err'); }
    ta.remove();
  }
  function highlight(text, kw) {
    var out = esc(text || '');
    if (!kw) return out;
    var safe = String(kw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try { return out.replace(new RegExp('(' + safe + ')', 'gi'), '<mark>$1</mark>'); } catch (e) { return out; }
  }
  /* ---- 标准英式发音（en-GB / RP）统一入口 ---- */
  var ukVoice = null, ukVoiceChecked = false;
  function findUkVoice() {
    if (!('speechSynthesis' in window)) return null;
    var vs = window.speechSynthesis.getVoices() || [];
    if (!vs.length) return null;
    var byLang = vs.filter(function (v) { return /^en[-_]gb/i.test(String(v.lang || '').replace('_', '-')); });
    var prefer = [/UK English/i, /British/i, /Daniel/i, /Serena/i, /Kate/i, /Arthur/i, /Google UK/i];
    for (var i = 0; i < prefer.length; i++) {
      var hit = byLang.find(function (v) { return prefer[i].test(v.name); });
      if (hit) return hit;
    }
    return byLang[0] || null;
  }
  function applyUkVoice(u, rate) {
    u.lang = 'en-GB';
    u.rate = Number(rate) || 0.85;
    u.pitch = 1;
    if (!ukVoiceChecked || !ukVoice) {
      ukVoice = findUkVoice(); ukVoiceChecked = true;
      if (window.speechSynthesis && window.speechSynthesis.addEventListener) {
        try {
          window.speechSynthesis.addEventListener('voiceschanged', function () {
            ukVoice = findUkVoice();
          });
        } catch (e) { }
      }
    }
    if (ukVoice) { try { u.voice = ukVoice; } catch (e) { } }
    return u;
  }
  function speak(text) {
    if (!('speechSynthesis' in window)) { toast('当前浏览器不支持朗读', 'err'); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text || ''));
      applyUkVoice(u, state && state.settings ? state.settings.speakRate || 0.85 : 0.85);
      window.speechSynthesis.speak(u);
    } catch (e) { toast('朗读失败', 'err'); }
  }
  function ukVoiceLabel() {
    if (!('speechSynthesis' in window)) return '当前浏览器不支持语音合成';
    var v = ukVoice || findUkVoice();
    return v ? ('英式音色：' + v.name + '（' + v.lang + '）') : '未检测到 en-GB 音色，已按 en-GB 请求发音（建议在系统中安装英语（英国）语音包）';
  }
  /* 朗读全部单词：队列播放，可随时停止 */
  var READQ = { list: [], i: 0, running: false };
  function stopReadAll() {
    READQ.running = false; READQ.list = []; READQ.i = 0;
    try { window.speechSynthesis.cancel(); } catch (e) { }
    render();
  }
  function readAllWords(list) {
    if (!list || !list.length) { toast('没有可朗读的单词', 'err'); return; }
    if (!('speechSynthesis' in window)) { toast('当前浏览器不支持朗读', 'err'); return; }
    READQ.list = list.slice(); READQ.i = 0; READQ.running = true;
    try { window.speechSynthesis.cancel(); } catch (e) { }
    render();   // 先渲染出播放条，再开始队列
    function next() {
      if (!READQ.running) return;
      if (READQ.i >= READQ.list.length) {
        READQ.running = false;
        toast('本组单词朗读完毕', 'ok'); render(); return;
      }
      var w = READQ.list[READQ.i];
      var u = new SpeechSynthesisUtterance(w.en || String(w));
      applyUkVoice(u, (state.settings.speakRate || 0.85));
      var pill = $('#readAllStatus');
      if (pill) pill.textContent = '正在读 ' + (READQ.i + 1) + '/' + READQ.list.length + ' · ' + (w.en || w);
      u.onend = function () { READQ.i++; setTimeout(next, 260); };
      u.onerror = function () { READQ.i++; setTimeout(next, 260); };
      try { window.speechSynthesis.speak(u); } catch (e) { READQ.i++; setTimeout(next, 260); }
    }
    next();
  }

  /* ---------------- 1. 默认数据（示例，可自行编辑替换） ---------------- */
  function seedState() {
    var t = today();
    var bookId = uid();
    return {
      version: 6,
      settings: {
        name: '我的英语', dailyCount: 5, dailyWordCount: 30, aiEnabled: true,
        shadowRate: 0.85, shadowGap: 1, speakRate: 0.85, coachMode: 'chat'
      },
      books: [{
        id: bookId, title: '新概念英语 第一册', subtitle: '共 144 课 · 课文已预置',
        color: BOOK_COLORS[0], createdAt: t, totalLessons: NCE1_TOTAL, learnedNos: [],
        lessons: []
      }],
      wordProgress: {},
      quizSession: null,
      curriculumVersion: 0,
      coachLog: [],
      coachStats: { turns: 0, sentences: 0, drills: 0 },
      points: [
        mkPoint('单词', 'excuse', '/ɪkˈskjuːz/', '原谅；对不起，打扰一下', 'Excuse me! 对不起，打扰一下。', 'Lesson 1', 0),
        mkPoint('单词', 'handbag', '/ˈhændbæɡ/', '手提包', 'Is this your handbag? 这是你的手提包吗？', 'Lesson 1', 0),
        mkPoint('语法', 'is', '/ɪz/', '是（be 动词第三人称单数）', 'He is a student. 他是学生。', 'Lesson 5', 0),
        mkPoint('单词', 'umbrella', '/ʌmˈbrelə/', '雨伞', 'This is not my umbrella. 这不是我的伞。', 'Lesson 3', 0),
        mkPoint('句型', 'Is this your ...?', '', '这是你的……吗？', 'Is this your handbag? 这是你的手提包吗？', 'Lesson 1', 0),
        mkPoint('句型', 'Nice to meet you.', '', '很高兴认识你。', 'Nice to meet you. 很高兴认识你。', 'Lesson 5', 0),
        mkPoint('单词', 'thank you', '/ˈθæŋk juː/', '谢谢', 'Thank you very much. 非常感谢。', 'Lesson 1', 0)
      ],
      notes: [
        {
          id: uid(), title: 'be 动词：am / is / are', category: '语法', tags: ['be动词', '第一册'],
          content: '我用 am，你用 are，is 跟着他她它。\n\n例：\nI am a student.\nYou are my friend.\nHe is a teacher.\n\n否定在后面加 not：is not = isn\'t。\n疑问把 be 提到句首：Is this your handbag?',
          sketch: '', createdAt: t, updatedAt: t,
          mastery: 'learning', level: 0, nextReviewAt: t, lastReviewedAt: '', archived: false
        },
        {
          id: uid(), title: 'Lesson 1 课堂手写笔记', category: '句型', tags: ['Excuse me', '礼貌用语'],
          content: 'Excuse me 用在「打扰别人之前」。\nSorry 用在「做错事之后」。\nPardon? 表示没听清，请对方再说一遍（语调上扬）。\n\n小提醒：Thank you very much 比 Thank you 更礼貌。',
          sketch: '', createdAt: t, updatedAt: t,
          mastery: 'learning', level: 1, nextReviewAt: addDays(t, 2), lastReviewedAt: '', archived: false
        }
      ],
      mistakes: [],
      reviewLog: [],
      shadowStats: { days: {}, totalLines: 0, rounds: 0 },
      shadowRecent: [],
      shadowCustom: null,
      todayReview: null,
      lastDailyDate: '',
      streak: 1
    };
  }
  function mkPoint(cat, en, ph, cn, ex, src, level) {
    var t = today();
    return {
      id: uid(), category: cat, en: en, phonetic: ph || '', cn: cn || '', example: ex || '',
      source: src || '', mastery: 'learning', level: level || 0,
      nextReviewAt: addDays(t, INTERVALS[level || 0]), lastReviewedAt: '',
      createdAt: t, archived: false
    };
  }

  /* ---------------- 2. 全局状态与云端存储 ---------------- */
  var state = null;
  var cloud = null;
  var cloudReady = false;
  var spaceKey = '';
  var saveTimer = null, retryTimer = null, retryCount = 0;
  var page = 'vocab';
  var currentCat = '';
  var currentBookId = '';
  var homeFilter = 'today';
  var noteSearch = '';
  var noteCat = '';
  var reviewFilter = 'all';
  var readQueue = [];

  function genKey() {
    var bytes = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes);
    else for (var i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    return Array.prototype.map.call(bytes, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function resolveSpaceKey() {
    var fromUrl = '';
    try {
      var sp = new URL(location.href).searchParams;
      // 发布平台生成的分享链接带 sharecode；同时兼容手动拼接的 space / spaceKey
      fromUrl = sp.get('space') || sp.get('sharecode') || sp.get('spaceKey') || '';
    } catch (e) { }
    var saved = '';
    try { saved = localStorage.getItem(LS_KEY) || ''; } catch (e) { }
    var key = (fromUrl || saved || genKey()).trim().toLowerCase();
    if (/^[a-z0-9-]{6,64}$/.test(key) === false) key = genKey();
    try { localStorage.setItem(LS_KEY, key); } catch (e) { }
    return key;
  }
  function readCache() {
    try {
      var d = JSON.parse(localStorage.getItem(LS_CACHE) || 'null');
      // 防止切换空间后读到另一个空间的本机缓存
      if (d && spaceKey && d._space && d._space !== spaceKey) return null;
      return d;
    } catch (e) { return null; }
  }
  function writeCache(d) {
    try { localStorage.setItem(LS_CACHE, JSON.stringify(Object.assign({}, d, { _space: spaceKey }))); } catch (e) { }
  }
  function setSync(kind, text) {
    var dot = $('#syncDot'), label = $('#syncText');
    if (!dot || !label) return;
    dot.className = 'sync-dot' + (kind === 'ok' ? '' : kind === 'err' ? ' err' : ' warn');
    label.textContent = text || (kind === 'ok' ? '已同步到云端' : kind === 'saving' ? '正在保存…' : kind === 'err' ? '云端未连接 · 已暂存本机' : '离线模式 · 已暂存本机');
  }
  function initCloud() {
    if (!CFG || !window.WorkBuddyCloud || typeof WorkBuddyCloud.createWorkBuddyCloud !== 'function') return false;
    try {
      cloud = WorkBuddyCloud.createWorkBuddyCloud({
        endpoint: CFG.endpoint,
        oauthRelayBaseUrl: CFG.oauthRelayBaseUrl,
        publishableKey: CFG.publishableKey
      });
      return true;
    } catch (e) { console.warn('[cloud] init failed', e && e.message); return false; }
  }
  function unwrap(res) {
    if (res && res.error) throw res.error;
    return res ? res.data : null;
  }
  async function loadFromCloud() {
    var res = await cloud.database.from(TABLE).select('payload').eq('space_key', spaceKey).maybeSingle();
    var row = unwrap(res);
    return row && row.payload ? row.payload : null;
  }
  /* 预置教材由代码生成，不写进云端 payload：云端只存用户自己的内容，
     既省空间又能在教材更新后自动刷新。加载时 normalize() 会重新注入。 */
  function stripBuiltin(d) {
    if (!d || !Array.isArray(d.books)) return d;
    var copy;
    try { copy = JSON.parse(JSON.stringify(d)); } catch (e) { return d; }
    copy.books.forEach(function (b) {
      if (!Array.isArray(b.lessons)) return;
      b.lessons = b.lessons.filter(function (l) { return !l.builtin; });
      b.curriculumPreset = true;
    });
    copy.curriculumVersion = 0;
    return copy;
  }
  async function saveToCloud(payload) {
    var res = await cloud.database.from(TABLE).upsert({
      space_key: spaceKey, payload: stripBuiltin(payload), updated_at: new Date().toISOString()
    }).select();
    var rows = unwrap(res);
    if (Array.isArray(rows) && rows.length === 0) throw new Error('写入被拒绝（请检查空间码或网络）');
  }
  function scheduleSave() {
    state.savedAt = Date.now();
    writeCache(state);
    setSync('saving');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSave, 700);
  }
  async function flushSave() {
    if (!cloudReady) { setSync('offline'); return; }
    try {
      await saveToCloud(state);
      retryCount = 0; clearTimeout(retryTimer);
      setSync('ok');
    } catch (e) {
      console.warn('[cloud] save failed', e && e.message);
      retryCount++;
      setSync('err');
      if (retryCount === 1) toast('云端暂时没连上，改动已暂存在本机', 'err');
      if (retryCount <= 3) {
        clearTimeout(retryTimer);
        retryTimer = setTimeout(flushSave, Math.min(30000, 4000 * Math.pow(2, retryCount - 1)));
      }
    }
  }
  window.addEventListener('beforeunload', function () { if (saveTimer) { clearTimeout(saveTimer); writeCache(state); } });

  /* ---------------- 3. 业务辅助 ---------------- */
  function allPoints() { return state.points.concat(state.notes).filter(function (p) { return !p.archived; }); }
  function findPoint(id) {
    return state.points.find(function (p) { return p.id === id; }) || state.notes.find(function (p) { return p.id === id; });
  }
  function isDue(p) { return !!p.nextReviewAt && p.nextReviewAt <= today(); }
  function dueCount() { return allPoints().filter(isDue).length; }
  function masteredCount() { return allPoints().filter(function (p) { return p.mastery === 'mastered'; }).length; }
  function pointTitle(p) { return p.title || p.en || p.cn || '（未命名）'; }
  function pointCn(p) { return p.cn || p.title || p.content || ''; }
  function pointEn(p) { return p.en || p.title || ''; }
  function gradePoint(id, ok, userAnswer, question) {
    var p = findPoint(id);
    if (!p) return;
    if (ok) {
      p.level = Math.min((p.level || 0) + 1, INTERVALS.length - 1);
      p.mastery = p.level >= 3 ? 'mastered' : 'learning';
    } else {
      p.level = 0; p.mastery = 'learning';
      state.mistakes.unshift({
        id: uid(), pointId: p.id, title: pointTitle(p), question: question || '',
        answer: p.example || pointEn(p) || pointCn(p), myAnswer: userAnswer || '',
        createdAt: today(), cleared: false
      });
    }
    p.lastReviewedAt = today();
    p.nextReviewAt = addDays(today(), INTERVALS[p.level]);
    scheduleSave();
  }
  function markMastered(id) {
    var p = findPoint(id); if (!p) return;
    p.mastery = 'mastered'; p.level = Math.max(p.level || 0, 3);
    p.lastReviewedAt = today(); p.nextReviewAt = addDays(today(), INTERVALS[3]);
    scheduleSave(); toast('已标记掌握，并加入复习计划 ✓', 'ok');
  }

  /* ---------------- 4. 每日复习（自动生成 · 幂等） ---------------- */
  function pickReviewPoints(n) {
    var pts = allPoints();
    if (!pts.length) return [];
    var t = today();
    var due = pts.filter(function (p) { return isDue(p) && p.mastery !== 'mastered'; });
    var dueMastered = pts.filter(function (p) { return isDue(p) && p.mastery === 'mastered'; });
    var rest = pts.filter(function (p) { return !isDue(p); }).sort(function (a, b) {
      return String(a.lastReviewedAt || a.createdAt || '').localeCompare(String(b.lastReviewedAt || b.createdAt || ''));
    });
    return due.concat(dueMastered, rest).slice(0, Math.max(1, n));
  }
  // 为「影子跟读题」挑一句真正能跟读的英文：优先取课文里含该知识点的原句
  function shadowSentenceFor(p) {
    var key = strip(pointEn(p)).slice(0, 36), found = '';
    (state.books || []).some(function (b) {
      return (b.lessons || []).some(function (l) {
        return splitLines(l.content || '').some(function (s) {
          if (key && key.length > 2 && strip(s).indexOf(key) >= 0) { found = s; return true; }
          return false;
        });
      });
    });
    if (found) return found.slice(0, 180);
    var ex = String(p.example || '').replace(/[\u4e00-\u9fff]/g, ' ').replace(/\s+/g, ' ').trim();
    if (ex.length > 6) return ex.slice(0, 180);
    var en = String(pointEn(p) || '').trim();
    if (en.length > 2) return (/[.!?]$/.test(en) ? en : en + '.').slice(0, 180);
    return (splitLines(p.content || '')[0] || 'Listen and repeat after me.').slice(0, 180);
  }
  function buildQuestion(p, i) {
    var isNote = !!p.content && !p.en;
    var types = isNote ? ['recall', 'shadow'] : ['cn2en', 'en2cn', 'make', 'shadow'];
    var type = pick(types, i + (p.title || p.en || '').length);
    var en = pointEn(p), cn = pointCn(p), ex = p.example || '';
    var q, a = '', label = '', mode = 'reveal', hint = '', shadowText = '';
    if (type === 'cn2en') {
      label = '看中文 · 写英文'; mode = 'input'; q = '请写出对应的英文：<b>' + esc(cn) + '</b>'; a = en;
      hint = '提示：首字母 ' + (en ? esc(en[0].toUpperCase()) : '') + '，共 ' + en.length + ' 个字母';
    } else if (type === 'en2cn') {
      label = '看英文 · 说中文'; q = '<span class="en">' + esc(en) + '</span> 是什么意思？'; a = cn;
      hint = '先在心里说出来，再点「显示答案」对照';
    } else if (type === 'make') {
      label = '造句练习'; q = '用 <span class="en">' + esc(en) + '</span> 造一个英文句子，大声说出来。';
      a = ex || (en + ' — ' + cn); hint = '参考答案会给你一个地道的例句';
    } else if (type === 'shadow') {
      label = '🎧 影子跟读'; shadowText = shadowSentenceFor(p);
      q = '<div class="sh-mini-quote en">「' + esc(shadowText) + '」</div>' +
        '<div class="small muted">听一句 → 原声一停就跟着念 → 录下来和原声对比。开口就算完成，不考拼写。</div>';
      a = cn || ex || shadowText; hint = '模仿语音语调和节奏，比逐个单词说对更重要';
    } else {
      label = '回忆笔记'; q = '不看书，回忆一下「<b>' + esc(pointTitle(p)) + '</b>」讲了什么？能说出 2 个要点吗？';
      a = p.content || cn; hint = '回忆之后再展开答案对照';
    }
    return {
      id: uid(), pointId: p.id, type: type, label: label, mode: mode,
      title: pointTitle(p), question: q, answer: a, hint: hint, shadowText: shadowText,
      due: isDue(p), result: null, userAnswer: '', ai: false
    };
  }
  function ensureDailyReview(force) {
    var t = today();
    if (!force && state.todayReview && state.todayReview.date === t && state.lastDailyDate === t) return;
    var n = Math.min(10, Math.max(5, Number(state.settings.dailyCount) || 5));
    var picks = pickReviewPoints(n);
    state.todayReview = {
      date: t,
      items: picks.map(buildQuestion),
      ai: false
    };
    state.lastDailyDate = t;
    scheduleSave();
  }
  function reviewDoneCount() {
    if (!state.todayReview) return 0;
    return state.todayReview.items.filter(function (q) { return q.result; }).length;
  }

  /* ---------------- 5. AI 智能出题（云端免密钥大模型） ---------------- */
  function parseJsonArray(text) {
    var s = String(text || '').replace(/```json/gi, '').replace(/```/g, '').trim();
    var a = s.indexOf('['), b = s.lastIndexOf(']');
    if (a < 0 || b <= a) return null;
    try {
      var arr = JSON.parse(s.slice(a, b + 1));
      return Array.isArray(arr) ? arr : null;
    } catch (e) { return null; }
  }
  async function aiGenerateQuestions() {
    if (!cloudReady || !cloud || !cloud.llm) throw new Error('云端未连接');
    var models = await cloud.llm.models.list();
    if (!models || !models.length) throw new Error('暂时没有可用的模型');
    var model = models.find(function (m) { return m.disabled !== true; });
    if (!model) throw new Error('暂时没有可用的模型');

    var items = (state.todayReview && state.todayReview.items) || [];
    var brief = items.map(function (q, i) {
      var p = findPoint(q.pointId) || {};
      return (i + 1) + '. 标题：' + pointTitle(p) + '；英文：' + pointEn(p) + '；中文：' + (p.cn || '') +
        '；例句：' + (p.example || '') + '；笔记：' + String(p.content || '').slice(0, 220);
    }).join('\n');

    var system = '你是一位耐心的中国英语初学者老师。请针对给出的每个知识点各出 1 道笔头练习题，难度适合《新概念英语》第一册水平。' +
      '题型在「看中文写英文 / 看英文选中文 / 补全句子 / 用词造句」中轮换，不要出「口语 / 跟读」类题目（口语在专门的影子跟读页完成）。只输出一个 JSON 数组，' +
      '每个元素形如 {"label":"题型","question":"题干","answer":"参考答案","hint":"小提示"}，不要输出数组以外的任何文字。';
    var userMsg = '以下是今天要复习的 ' + items.length + ' 个知识点：\n' + brief +
      '\n\n请按同样顺序输出 ' + items.length + ' 道题的 JSON 数组。';

    var buf = '';
    for await (var chunk of cloud.llm.chat.completions.create({
      model: model.id,
      messages: [{ role: 'system', content: system }, { role: 'user', content: userMsg }],
      stream: true,
      temperature: 0.7
    })) {
      var d = chunk && chunk.choices && chunk.choices[0] && chunk.choices[0].delta;
      if (d && d.content) buf += d.content;
    }
    var arr = parseJsonArray(buf);
    if (!arr || !arr.length) throw new Error('题目解析失败');
    var merged = 0;
    items.forEach(function (q, i) {
      var a = arr[i];
      if (!a || !a.question) return;
      if (q.type === 'shadow') return;   // 跟读题保留播放器，AI 只扩展笔头题
      q.label = String(a.label || 'AI 练习').slice(0, 20);
      q.question = esc(String(a.question).slice(0, 400));
      q.answer = String(a.answer || '').slice(0, 400);
      q.hint = String(a.hint || '').slice(0, 200);
      q.mode = 'reveal'; q.type = 'ai'; q.ai = true; q.result = null; q.userAnswer = '';
      merged++;
    });
    if (!merged && !items.some(function (q) { return q.type === 'shadow'; })) throw new Error('没有生成有效题目');
    if (state.todayReview) state.todayReview.ai = true;
    scheduleSave();
    return merged;
  }

  /* ---------------- 6. 渲染：导航 ---------------- */
  function renderNav() {
    function item(n) {
      var badge = '';
      if (n.id === 'review' && dueCount() > 0) badge = '<span class="nav-badge">' + dueCount() + '</span>';
      if (n.id === 'notes') badge = '<span class="nav-count">' + state.notes.filter(function (x) { return !x.archived; }).length + '</span>';
      return '<button class="nav-item ' + (page === n.id && !currentCat ? 'active' : '') + '" data-act="nav" data-page="' + n.id + '">' +
        '<span class="nav-ico">' + n.ico + '</span><span class="nav-label">' + n.label + '</span>' + badge + '</button>';
    }
    var primary = NAV.filter(function (n) { return PRIMARY_NAV.indexOf(n.id) >= 0; });
    var more = NAV.filter(function (n) { return PRIMARY_NAV.indexOf(n.id) < 0; });
    var moreOpen = more.some(function (n) { return page === n.id; });
    $('#nav').innerHTML = primary.map(item).join('') +
      '<details class="nav-more"' + (moreOpen ? ' open' : '') + '>' +
        '<summary>更多模块 <span class="tiny muted">' + more.length + '</span></summary>' +
        '<nav class="nav nav-more-list">' + more.map(item).join('') + '</nav></details>';

    $('#navCats').innerHTML = CAT_NAV.map(function (n) {
      return '<button class="nav-item ' + (page === 'categories' && currentCat === n.cat ? 'active' : '') + '" data-act="cat-nav" data-cat="' + esc(n.cat) + '">' +
        '<span class="nav-ico">' + n.ico + '</span><span class="nav-label">' + n.label + '</span></button>';
    }).join('');

    $('#tabbar').innerHTML = TAB_IDS.map(function (id) {
      var n = NAV.find(function (x) { return x.id === id; });
      var badge = (id === 'review' && dueCount() > 0) ? '<span class="nav-badge">' + dueCount() + '</span>' : '';
      return '<button class="tab-item ' + (page === id && !currentCat ? 'active' : '') + '" data-act="nav" data-page="' + id + '">' +
        '<span class="ti">' + n.ico + '</span>' + badge + '<span>' + n.label.replace('今日', '') + '</span></button>';
    }).join('');
    var brand = $('#brandName'); if (brand) brand.textContent = state.settings.name || '我的英语';
  }

  var PAGE_META = {
    vocab: ['今日单词', '30 词 · 英式发音 · 点词标记'],
    books: ['课文阅读', '240 课已预置 · 点哪课学哪课'],
    coach: ['AI 口语陪练', '随时说、随时改 · 只挑最关键的 1–2 点'],
    wordcat: ['分类词库', '按场景 / 词性专项刷题'],
    patterns: ['核心句型', '语法解析 + 拓展变体'],
    grammar: ['语法知识库', '定义 + 正误例句 + 易错点'],
    quiz: ['习题练习', '四类题型 · 自动批改与解析'],
    search: ['全局搜索', '单词 / 课文 / 课号 / 句型 / 语法'],
    home: ['今日学习', '今天的单词与复习安排'],
    notes: ['我的知识库', '手写笔记上传 · 分类标签索引 · 全文搜索'],
    shadow: ['经典影子跟读', '听一句、跟一句，录音对比'],
    review: ['每日复习', '自动选题 + 艾宾浩斯计划'],
    categories: ['分类学习', '按类别查看知识点'],
    mistakes: ['错题本', '把没记住的再练一遍'],
    me: ['我的', '学习数据与设置']
  };
  function renderChrome() {
    var m = PAGE_META[page] || PAGE_META.vocab;
    $('#pageTitle').textContent = page === 'categories' && currentCat ? currentCat : m[0];
    $('#pageSub').textContent = m[1];
    $('#datePill').textContent = fmtDate(today());
    var tt = $('#topTabs');
    if (tt) {
      // 用户规范：顶部【今日单词】【课文阅读】；本轮增加「我的知识库」专门入口
      tt.innerHTML =
        '<button class="top-tab ' + (page === 'vocab' || page === 'home' || page === 'wordcat' ? 'active' : '') + '" data-act="nav" data-page="vocab">今日单词</button>' +
        '<button class="top-tab ' + (page === 'books' ? 'active' : '') + '" data-act="nav" data-page="books">课文阅读</button>' +
        '<button class="top-tab ' + (page === 'coach' || page === 'shadow' ? 'active' : '') + '" data-act="nav" data-page="coach">AI 陪练</button>' +
        '<button class="top-tab ' + (page === 'notes' ? 'active' : '') + '" data-act="nav" data-page="notes">我的知识库</button>';
    }
    renderNav();
  }

  /* ---------------- 7. 渲染：今日学习 ---------------- */
  function wordCardHtml(p) {
    var due = isDue(p), mastered = p.mastery === 'mastered';
    var avatar = CAT_ICON[p.category] || 'abc';
    return '<div class="word-card ' + (due ? 'due' : '') + ' ' + (mastered ? 'mastered' : '') + '">' +
      '<div class="word-avatar">' + avatar + '</div>' +
      '<div class="word-main">' +
        '<div class="word-top"><span class="word-en">' + esc(pointEn(p)) + '</span>' +
          (p.phonetic ? '<span class="word-ph">' + esc(p.phonetic) + '</span>' : '') + '</div>' +
        '<div class="word-cn">' + esc(pointCn(p)) + '</div>' +
        (p.example ? '<div class="word-ex">' + esc(p.example) + '</div>' : '') +
        '<div class="word-foot">' +
          '<span class="pill ' + (due ? 'pill-red' : mastered ? 'pill-green' : 'pill-gray') + '">' +
            (due ? '🔴 今天要复习' : mastered ? '✓ 已掌握' : '学习中') + '</span>' +
          '<span class="pill pill-soft">' + esc(p.category) + '</span>' +
          (p.source ? '<span class="tiny muted">' + esc(p.source) + '</span>' : '') +
          (p.nextReviewAt ? '<span class="tiny muted">下次复习 ' + fmtDate(p.nextReviewAt) + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<div class="word-actions">' +
        (pointEn(p) ? '<button class="speak-btn" data-act="speak" data-text="' + esc(pointEn(p)) + '">🔊 读音</button>' : '') +
        '<button class="btn btn-sm ' + (mastered ? 'btn-ghost' : 'btn-soft') + '" data-act="master" data-id="' + p.id + '">' +
          (mastered ? '重新学习' : '标记掌握') + '</button>' +
      '</div>' +
    '</div>';
  }
  function homeGroup() {
    var pts = state.points.filter(function (p) { return !p.archived; });
    if (homeFilter === 'due') pts = pts.filter(isDue);
    else if (homeFilter === 'learning') pts = pts.filter(function (p) { return p.mastery !== 'mastered' && !isDue(p); });
    else if (homeFilter === 'mastered') pts = pts.filter(function (p) { return p.mastery === 'mastered'; });
    else pts = pts.slice().sort(function (a, b) {
      return (isDue(b) ? 1 : 0) - (isDue(a) ? 1 : 0) || String(a.nextReviewAt || '').localeCompare(String(b.nextReviewAt || ''));
    });
    return pts.slice(0, 20);
  }
  function renderHome() {
    var pts = homeGroup();
    var due = dueCount();
    var hero = '<div class="hero">' +
      '<h2>今天也要加油呀 👋</h2>' +
      '<p>每天学一点，标记掌握的知识点会自动进入复习计划（艾宾浩斯：1 / 2 / 4 / 7 / 15 / 30 天）</p>' +
      '<div class="hero-stats">' +
        '<div><strong>' + state.points.filter(function (p) { return !p.archived; }).length + '</strong><span>学习卡片</span></div>' +
        '<div><strong>' + masteredCount() + '</strong><span>已掌握</span></div>' +
        '<div><strong style="color:#ffe1e1">' + due + '</strong><span>今天待复习</span></div>' +
        '<div><strong>' + (state.streak || 1) + '</strong><span>连续学习天数</span></div>' +
      '</div></div>';

    var tabs = '<div class="segment" style="margin-bottom:16px">' +
      '<button class="active" data-act="nav" data-page="home">📖 今日学习</button>' +
      '<button data-act="nav" data-page="review">🔄 复习</button>' +
      '<button data-act="cat-nav" data-cat="">🗂 分类</button>' +
      '</div>';

    var tools = '<div class="tool-row">' +
      '<button class="tool-btn" data-act="dictation"><span class="tb-ico">✍️</span> 默写今日单词</button>' +
      '<button class="tool-btn" data-act="read-group"><span class="tb-ico">🔊</span> 朗读本组</button>' +
      '<button class="tool-btn" data-act="nav" data-page="coach"><span class="tb-ico">🗣</span> AI 陪练</button>' +
      '<button class="tool-btn" data-act="new-point"><span class="tb-ico">＋</span> 添加知识点</button>' +
      '<button class="tool-btn" data-act="nav" data-page="review"><span class="tb-ico">🎯</span> 去今日复习</button>' +
      '</div>';

    var filters = '<div class="segment" style="margin-bottom:14px">' +
      [['today', '今日 20 词'], ['due', '🔴 需要复习'], ['learning', '学习中'], ['mastered', '已掌握']].map(function (f) {
        return '<button class="' + (homeFilter === f[0] ? 'active' : '') + '" data-act="home-filter" data-v="' + f[0] + '">' + f[1] + '</button>';
      }).join('') + '</div>';

    var list = pts.length ? '<div class="grid" style="gap:12px">' + pts.map(wordCardHtml).join('') + '</div>' :
      emptyHtml('📭', '这一组还没有内容', '换个筛选看看，或点「添加知识点」记一条新的。');

    return hero + tabs + tools +
      '<div class="section"><div class="section-head"><h2>今日单词卡</h2><span class="hint">按《新概念英语》单元顺序 · 点「标记掌握」自动进复习</span></div>' +
      filters + list + '</div>';
  }

  /* ---------------- 8. 渲染：课文与书籍（含 144 课索引） ---------------- */
  function isLearned(b, n) {
    var a = b.learnedNos || [];
    return a.indexOf(n) >= 0 || a.indexOf(String(n)) >= 0;
  }
  function lessonByNo(b, n) {
    return (b.lessons || []).find(function (l) { return String(l.no) === String(n); });
  }
  function lessonIndexHtml(b) {
    var total = Number(b.totalLessons) || 0;
    if (!total || total > 400) return '';
    var filled = 0, learned = 0, groups = [], cells = [], groupStart = 1;
    for (var n = 1; n <= total; n++) {
      var l = lessonByNo(b, n), lr = isLearned(b, n);
      if (l) filled++;
      if (lr) learned++;
      var cls = 'lesson-cell' + (lr ? ' learned' : l ? ' filled' : '') + (n % 2 === 0 ? ' even' : '');
      cells.push('<button class="' + cls + '" data-act="cell" data-no="' + n + '" title="Lesson ' + n +
        (l ? ' · ' + esc(l.title) : ' · 尚未录入原文') + (lr ? ' · 已学' : '') + '">' +
        '<span class="lc-no">' + n + '</span>' +
        (l ? '<span class="lc-dot">●</span>' : '') +
        '<span class="lc-title">' + (l ? esc(String(l.title).slice(0, 13)) : '待录入') + '</span></button>');
      if (n % 24 === 0 || n === total) {
        groups.push('<div class="cell-group"><div class="cell-group-head"><b>第 ' + groupStart + '–' + n + ' 课</b>' +
          '<span class="tiny muted">奇数课多为课文，偶数课多为句型练习</span></div>' +
          '<div class="cell-grid">' + cells.join('') + '</div></div>');
        groupStart = n + 1; cells = [];
      }
    }
    var pctF = Math.round(filled / total * 100), pctL = Math.round(learned / total * 100);
    return '<div class="section"><div class="section-head"><h2>📖 ' + esc(b.title) + ' · 全 ' + total + ' 课索引</h2>' +
      '<span class="hint">点空白课号即可录入那一课的原文</span></div>' +
      '<div class="card index-summary">' +
        '<div class="row" style="justify-content:space-between"><div><b>已录入原文 ' + filled + ' / ' + total + ' 课</b>' +
          '<div class="tiny muted" style="margin-top:3px">蓝色格 = 已录入课文，可直接打开学习或影子跟读</div></div>' +
          '<div><b>已学 ' + learned + ' / ' + total + ' 课</b>' +
          '<div class="tiny muted" style="margin-top:3px">绿色格 = 已标记学过的课</div></div></div>' +
        '<div class="progress" style="margin-top:12px"><i style="width:' + pctL + '%"></i></div>' +
        '<div class="tiny muted" style="margin-top:6px">学习进度 ' + pctL + '% · 原文录入进度 ' + pctF + '%</div>' +
        '<div class="row" style="margin-top:14px;gap:8px">' +
          '<button class="btn btn-primary btn-sm" data-act="new-lesson">＋ 录入 / 编辑课文</button>' +
          '<button class="btn btn-soft btn-sm" data-act="bulk-lesson">📥 批量粘贴课文</button>' +
          '<button class="btn btn-soft btn-sm" data-act="mark-learned">✓ 批量标记已学</button>' +
          '<button class="btn btn-ghost btn-sm" data-act="nav" data-page="coach">🗣 去 AI 陪练</button>' +
          '<div class="row" style="gap:6px;margin-left:auto"><input id="lsJump" class="input" style="width:92px" placeholder="课号" inputmode="numeric" />' +
          '<button class="btn btn-ghost btn-sm" data-act="jump-lesson">跳到该课</button></div>' +
        '</div>' +
        '<div class="legend"><span><i class="lg-empty"></i>未录入</span><span><i class="lg-filled"></i>已录入原文</span>' +
        '<span><i class="lg-learned"></i>已学</span><span class="tiny muted">● 表示这一课有课文原文，可以跟读</span></div>' +
      '</div>' + groups.join('') + '</div>';
  }
  function renderBooks() {
    var books = state.books;
    var cards = books.map(function (b) {
      var lessons = b.lessons || [], total = Number(b.totalLessons) || 0;
      var learnedN = (b.learnedNos || []).length;
      return '<div class="book-card ' + (currentBookId === b.id ? 'selected' : '') + '" data-act="open-book" data-id="' + b.id + '">' +
        '<div class="book-stripe" style="background:' + esc(b.color || BOOK_COLORS[0]) + '"></div>' +
        '<div class="book-tools">' +
          '<button class="icon-btn" data-act="edit-book" data-id="' + b.id + '" title="编辑">✎</button>' +
          '<button class="icon-btn" data-act="del-book" data-id="' + b.id + '" title="删除">🗑</button>' +
        '</div>' +
        '<div class="book-cover" style="background:' + esc(b.color || BOOK_COLORS[0]) + '">📕</div>' +
        '<h3>' + esc(b.title) + '</h3><div class="sub">' + esc(b.subtitle || '我的英语书') + '</div>' +
        '<div class="book-meta"><span class="pill pill-soft">' + (total ? lessons.length + ' / ' + total + ' 课有原文' : lessons.length + ' 篇课文') + '</span>' +
          '<span class="pill pill-green">已学 ' + learnedN + ' 课</span>' +
          '<span class="pill pill-gray">' + lessons.reduce(function (s, l) { return s + (l.words || []).length; }, 0) + ' 个生词</span></div>' +
      '</div>';
    }).join('');

    var head = '<div class="tip">📚 240 课已预置 · 点课号直达任意一课 · 新增书籍自动可搜</div>' +
      '<div class="section"><div class="section-head">' +
      '<h2>我的英语书</h2><div class="row">' +
        '<button class="btn btn-ghost btn-sm" data-act="nav" data-page="search">🔍 搜课文 / 课号</button>' +
        '<button class="btn btn-ghost btn-sm" data-act="seed-usa">＋ 走遍美国（示例）</button>' +
        '<button class="btn btn-primary btn-sm" data-act="new-book">＋ 新增书籍</button>' +
      '</div></div>' +
      (books.length ? '<div class="grid grid-3">' + cards + '</div>' : emptyHtml('📚', '还没有书籍', '点「新增书籍」把《走遍美国》或任何教材加进来。')) +
      '</div>';

    var active = books.find(function (b) { return b.id === currentBookId; }) || books[0];
    if (!active) return head;
    currentBookId = active.id;
    var lessons = (active.lessons || []).slice().sort(function (a, b) {
      return (parseInt(a.no, 10) || 9999) - (parseInt(b.no, 10) || 9999);
    });
    // 课号宫格已是主要入口，列表只展示前 24 课，避免 144 条长列表拖慢手机
    var lessonList = lessons.slice(0, 24).map(function (l) {
      var canShadow = splitLines(l.content || '').length > 0;
      return '<div class="lesson-item" data-act="open-lesson" data-id="' + l.id + '">' +
        '<div class="lesson-no">' + esc(l.no || '·') + '</div>' +
        '<div style="flex:1;min-width:0"><h4>' + esc(l.title) + '</h4><p>' +
          (l.cnTitle ? '<span class="muted">' + esc(l.cnTitle) + ' · </span>' : '') +
          esc(String(l.content || '（暂无正文）').replace(/\n/g, ' ').slice(0, 80)) + '</p></div>' +
        (canShadow ? '<button class="btn btn-soft btn-sm" data-act="shadow-lesson" data-id="' + l.id + '">🎧 跟读</button>' : '') +
        '<span class="pill pill-soft">' + (l.words || []).length + ' 生词</span><span class="muted">›</span>' +
      '</div>';
    }).join('');

    var listBlock = '<div class="section"><div class="section-head"><h2>课文速览 · 共 ' + lessons.length + ' 篇</h2>' +
      '<span class="hint">点开可看中英对照、生词、核心句型，或一键影子跟读</span></div>' +
      (lessons.length ? lessonList : emptyHtml('📄', '还没有课文', '点上面的课号格子，或用「批量粘贴课文」一次录入多课。')) +
      (lessons.length > 24 ? '<div class="tiny muted" style="margin-top:10px">仅显示前 24 课；想学任意课请点上方课号索引，或用「🔍 搜课文 / 课号」直达。</div>' : '') +
      '<details class="sh-fold"><summary>教材内容说明</summary>' +
      '<div class="tiny muted">课号与标题按教材体系建立；课文正文为按每课主题编写的教学示例对话，不是教材原文。' +
      '可在课文详情点「编辑」替换为你合法持有的教材内容，替换结果长期保存在云端。</div></details>' +
      '</div>';

    return head + lessonIndexHtml(active) + listBlock;
  }

  /* ---------------- 9. 渲染：知识库 ---------------- */
  function noteSearchHit(n, kw) {
    if (!kw) return true;
    var hay = [n.title, n.content, (n.tags || []).join(' '), n.category, n.en, n.cn].join(' ').toLowerCase();
    return hay.indexOf(kw.toLowerCase()) >= 0;
  }
  function renderNotes() {
    var kw = noteSearch.trim();
    var notes = state.notes.filter(function (n) { return !n.archived; })
      .filter(function (n) { return !noteCat || n.category === noteCat; })
      .filter(function (n) { return noteSearchHit(n, kw); })
      .sort(function (a, b) { return String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')); });

    var chips = ['', '单词', '句型', '语法', '文章', '口语', '其他'].map(function (c) {
      return '<button class="cat-chip ' + (noteCat === c ? 'active' : '') + '" data-act="note-cat" data-v="' + c + '">' + (c || '全部') + '</button>';
    }).join('');

    var list = notes.map(function (n) {
      return '<div class="note-card" data-act="open-note" data-id="' + n.id + '">' +
        (n.sketch ? '<img class="note-thumb" src="' + esc(n.sketch) + '" alt="手写笔记" />' : '') +
        '<div class="row" style="gap:7px;margin-bottom:8px">' +
          '<span class="pill ' + (isDue(n) ? 'pill-red' : n.mastery === 'mastered' ? 'pill-green' : 'pill-soft') + '">' +
            (isDue(n) ? '🔴 待复习' : n.mastery === 'mastered' ? '✓ 已掌握' : esc(n.category || '笔记')) + '</span>' +
          '<span class="tiny muted">' + fmtDate(n.updatedAt) + '</span></div>' +
        '<h3>' + highlight(n.title, kw) + '</h3>' +
        '<div class="note-excerpt">' + highlight(String(n.content || '').slice(0, 260), kw) + '</div>' +
        '<div class="note-meta">' + (n.tags || []).map(function (t) { return '<span class="tag-chip">' + highlight(t, kw) + '</span>'; }).join('') +
          (n.sketch ? '<span class="pill pill-orange">✍️ 含手写</span>' : '') + '</div>' +
      '</div>';
    }).join('');

    return '<div class="section">' +
      '<div class="row" style="margin-bottom:14px">' +
        '<div class="search-box"><input id="noteSearchInput" class="input" type="search" placeholder="搜索标题、笔记内容、标签…（支持全文）" value="' + esc(noteSearch) + '" /></div>' +
        '<button class="btn btn-primary" data-act="new-note">＋ 写笔记</button>' +
      '</div>' +
      '<div class="row" style="gap:7px;margin-bottom:16px">' + chips + '</div>' +
      '<div class="section-head"><h2>共 ' + notes.length + ' 条笔记</h2><span class="hint">' +
        (kw ? '全文搜索「' + esc(kw) + '」的结果' : '点开任意一条即可查看 / 编辑 / 加入复习') + '</span></div>' +
      (notes.length ? '<div class="grid grid-2">' + list + '</div>' :
        emptyHtml(kw ? '🔍' : '📝', kw ? '没有找到相关笔记' : '知识库还是空的', kw ? '换个关键词，或清除搜索再试。' : '把手写笔记录进来，随时新增、编辑、全文搜索。')) +
      '</div>';
  }

  /* ---------------- 10. 渲染：每日复习 ---------------- */
  function quizHtml(q, i) {
    var done = q.result === 'ok', bad = q.result === 'bad', isSh = q.type === 'shadow';
    var inputHtml = q.mode === 'input' && !q.result ?
      '<input class="quiz-input" id="quizInput_' + i + '" placeholder="在这里输入英文…" autocomplete="off" />' : '';
    var shadowHtml = isSh ? '<div class="sh-mini">' +
      '<div class="sh-mini-status" id="qzStatus_' + i + '">① 点「听原声」 → ② 原声一停立刻跟着念 → ③ 录下来和原声对比</div>' +
      '<div class="sh-gapbar"><i id="qzBar_' + i + '"></i></div></div>' : '';
    var actions = '';
    if (!q.result) {
      var badBtn = '<button class="btn btn-ghost btn-sm" data-act="quiz-bad" data-i="' + i + '">还没记住</button>';
      var goodBtn = '<button class="btn btn-green btn-sm" data-act="quiz-good" data-i="' + i + '">' + (isSh ? '✓ 我读过了' : '✓ 我记住了') + '</button>';
      if (isSh) {
        actions = '<button class="btn btn-primary btn-sm" data-act="qz-listen" data-i="' + i + '">🔊 听原声</button>' +
          '<button class="btn btn-ghost btn-sm" data-act="qz-play" data-i="' + i + '" id="qzPlay_' + i + '" ' + ((MINI[i] && MINI[i].url) ? '' : 'disabled') + '>▶ 听我的</button>' +
          '<button class="btn btn-soft btn-sm" data-act="qz-rec" data-i="' + i + '">🎙 录我的一遍</button>' +
          goodBtn + badBtn;
      } else if (q.mode === 'input' && !q._reveal) {
        actions = '<button class="btn btn-primary btn-sm" data-act="quiz-submit" data-i="' + i + '">提交答案</button>' + badBtn;
      } else if (!q._reveal) {
        actions = '<button class="btn btn-soft btn-sm" data-act="quiz-reveal" data-i="' + i + '">显示答案</button>' + goodBtn + badBtn;
      } else {
        actions = goodBtn + badBtn;
      }
    } else {
      actions = '<span class="pill ' + (done ? 'pill-green' : 'pill-red') + '">' + (done ? '✓ 已掌握，下次 ' + fmtDate((findPoint(q.pointId) || {}).nextReviewAt) : '已加入错题本，明天再来') + '</span>' +
        '<button class="btn btn-ghost btn-sm" data-act="quiz-redo" data-i="' + i + '">再练一次</button>';
    }
    var answerHtml = (q.result || q._reveal) ?
      '<div class="quiz-answer ' + (bad ? 'wrong' : '') + '"><b>' + (isSh ? '这句话的意思：' : '参考答案：') + '</b>' + esc(q.answer) +
        (q.userAnswer ? '<br/><span class="small">你写的：' + esc(q.userAnswer) + '</span>' : '') +
        (q.hint ? '<br/><span class="small">💡 ' + esc(q.hint) + '</span>' : '') + '</div>' : '';

    return '<div class="quiz-card ' + (isSh || q.type === 'oral' || q.type === 'ai' ? 'oral-card' : '') + ' ' + (done ? 'done' : '') + ' ' + (bad ? 'wrong' : '') + '">' +
      '<div class="quiz-head"><span class="quiz-num">' + (i + 1) + '</span>' +
        '<span class="pill ' + (q.ai ? 'pill-purple' : 'pill-soft') + '">' + esc(q.label) + '</span>' +
        (q.due ? '<span class="pill pill-red">🔴 到期复习</span>' : '') +
        '<span class="tiny muted">' + esc(q.title) + '</span></div>' +
      '<div class="quiz-q">' + q.question + '</div>' + shadowHtml + inputHtml + answerHtml +
      '<div class="quiz-actions">' + actions + '</div>' +
    '</div>';
  }
  function renderReview() {
    ensureDailyReview(false);
    var r = state.todayReview;
    var items = r ? r.items : [];
    var done = reviewDoneCount();
    var pct = items.length ? Math.round(done / items.length * 100) : 0;

    var hero = '<div class="review-hero">' +
      '<h2>🔄 今日复习 · ' + fmtDate(today()) + '</h2>' +
      '<p>自动从你的知识库与单词卡中选取 ' + items.length + ' 个知识点，扩展成笔头练习题和影子跟读题。到期未复习的内容会标红。</p>' +
      '<div style="margin-top:14px"><div class="progress" style="background:rgba(255,255,255,.3)"><i style="width:' + pct + '%;background:#fff"></i></div>' +
      '<div class="tiny" style="margin-top:6px;opacity:.9">已完成 ' + done + ' / ' + items.length + ' 题</div></div></div>';

    var tools = '<div class="row" style="margin-bottom:16px">' +
      '<button class="btn btn-ghost btn-sm" data-act="review-regen">🔀 换一批题</button>' +
      '<button class="btn btn-soft btn-sm" data-act="ai-question">✨ AI 智能出题</button>' +
      '<button class="btn btn-ghost btn-sm" data-act="nav" data-page="shadow">🎧 整课影子跟读</button>' +
      '<button class="btn btn-ghost btn-sm" data-act="nav" data-page="mistakes">❌ 看错题本</button>' +
      '<span class="tiny muted">' + (r && r.ai ? '本批已使用 AI 扩展笔头题目' : '当前为本地规则出题；口语一律用影子跟读完成') + '</span>' +
      '</div>';

    var body = items.length ? items.map(quizHtml).join('') :
      emptyHtml('🌱', '还没有可复习的知识点', '先去「知识库」写几条笔记，或在「今日学习」添加知识点。');

    return hero + tools + body +
      '<div class="tiny muted" style="margin-top:16px;line-height:1.9">' +
      '复习规则：答对 → 间隔按 1 → 2 → 4 → 7 → 15 → 30 → 60 天递增；答错 → 回到第 1 天并自动进错题本。<br/>' +
      '🎧 影子跟读题：点「听原声」，原声一停就立刻跟着念（几乎同时），再录下自己的声音对比；读完后点「✓ 我读过了」计入复习进度。<br/>' +
      '「标记掌握」的知识点不会消失，会按更长间隔继续出现在复习里，到期时显示为红色。</div>';
  }

  /* ---------------- 11. 渲染：分类 / 错题 / 我的 ---------------- */
  function renderCategories() {
    var pts = state.points.filter(function (p) { return !p.archived && (!currentCat || p.category === currentCat); });
    pts.sort(function (a, b) { return (isDue(b) ? 1 : 0) - (isDue(a) ? 1 : 0); });
    var chips = [''].concat(CATEGORIES).map(function (c) {
      return '<button class="cat-chip ' + (currentCat === c ? 'active' : '') + '" data-act="cat-nav" data-cat="' + c + '">' + (c || '全部') + '</button>';
    }).join('');
    return '<div class="section"><div class="row" style="gap:7px;margin-bottom:16px">' + chips + '</div>' +
      '<div class="section-head"><h2>' + (currentCat || '全部') + ' · ' + pts.length + ' 个知识点</h2>' +
      '<button class="btn btn-primary btn-sm" data-act="new-point">＋ 添加知识点</button></div>' +
      (pts.length ? '<div class="grid" style="gap:12px">' + pts.map(wordCardHtml).join('') + '</div>' :
        emptyHtml('🗂', '这个分类还没有内容', '在课文里添加生词，或点「添加知识点」手动录入。')) +
      '</div>';
  }
  function renderMistakes() {
    var ms = state.mistakes.filter(function (m) { return !m.cleared; });
    return '<div class="section"><div class="section-head"><h2>还没记住的 ' + ms.length + ' 条</h2>' +
      '<span class="hint">答错的题会自动收进这里</span></div>' +
      (ms.length ? ms.map(function (m) {
        return '<div class="card mistake-card" style="padding:16px 18px;margin-bottom:11px">' +
          '<div class="row"><b style="flex:1">' + esc(m.title) + '</b><span class="tiny muted">' + fmtDate(m.createdAt) + '</span></div>' +
          '<div class="small muted" style="margin-top:6px">' + esc(m.question).slice(0, 160) + '</div>' +
          (m.myAnswer ? '<div class="small" style="color:var(--red)">我写的：' + esc(m.myAnswer) + '</div>' : '') +
          '<div class="small" style="color:var(--green);margin-top:4px">正确：' + esc(m.answer) + '</div>' +
          '<div class="row" style="margin-top:11px">' +
            '<button class="btn btn-green btn-sm" data-act="mistake-clear" data-id="' + m.id + '">✓ 已经记住了</button>' +
            '<button class="btn btn-ghost btn-sm" data-act="speak" data-text="' + esc(m.answer) + '">🔊 读一遍</button>' +
          '</div></div>';
      }).join('') : emptyHtml('🎉', '错题本是空的', '太棒了！继续保持，答错的题会自动出现在这里。')) +
      '</div>';
  }
  function renderMe() {
    var pts = allPoints();
    var totalBooks = state.books.length;
    var totalLessons = state.books.reduce(function (s, b) { return s + (b.lessons || []).length; }, 0);
    var stats = '<div class="grid grid-4" style="margin-bottom:22px">' +
      [['📚', totalBooks, '本书籍'], ['📄', totalLessons, '篇课文'], ['📝', state.notes.filter(function (n) { return !n.archived; }).length, '条手写笔记'],
       ['🔤', CUR.words.length, '词库词条'], ['✓', wordCounts().known, '已掌握单词'], ['🔴', wordCounts().due, '到期单词'],
       ['🔤', pts.length, '个知识点'], ['✓', masteredCount(), '已掌握卡'], ['🔴', dueCount(), '待复习卡'],
       ['🎯', state.reviewLog.length, '完成复习天数'], ['❌', state.mistakes.filter(function (m) { return !m.cleared; }).length, '错题'],
       ['🎧', shadowTodayLines(), '今日跟读句'], ['🗣', (state.shadowStats && state.shadowStats.totalLines) || 0, '累计跟读句']]
      .map(function (s) { return '<div class="stat"><div class="num">' + s[1] + '</div><div class="lbl">' + s[0] + ' ' + s[2] + '</div></div>'; }).join('') +
      '</div>';

    var space = '<div class="section"><div class="section-head"><h2>🌐 我的学习空间</h2><span class="hint">打开同一个分享链接即可继续</span></div>' +
      '<div class="space-box">' +
        '<div class="tiny muted" style="margin-bottom:6px">空间码（相当于你这本学习笔记本的钥匙，请勿公开分享）</div>' +
        '<div class="row"><span class="space-code" style="flex:1;min-width:180px">' + esc(spaceKey) + '</span>' +
          '<button class="btn btn-soft btn-sm" data-act="copy-space">复制</button>' +
          '<button class="btn btn-ghost btn-sm" data-act="switch-space">切换 / 输入空间码</button></div>' +
        '<div class="tiny muted" style="margin-top:10px;line-height:1.8">数据保存在云端：手机、平板、电脑打开<b>同一个分享链接</b>会自动进入同一个学习空间，看到同一份笔记。' +
        '如果换了链接，也可以在「切换 / 输入空间码」里填同一个码。建议定期导出 JSON 备份。</div>' +
      '</div></div>';

    var settings = '<div class="section"><div class="section-head"><h2>⚙️ 设置</h2></div><div class="card" style="padding:6px 18px">' +
      '<div class="setting-row"><div class="lbl"><b>工作台名称</b><span>显示在左上角</span></div>' +
        '<input class="input" id="setName" style="width:180px" value="' + esc(state.settings.name) + '" />' +
        '<button class="btn btn-soft btn-sm" data-act="save-name">保存</button></div>' +
      '<div class="setting-row"><div class="lbl"><b>每天复习数量</b><span>自动从知识库选题，范围 5 ~ 10 题</span></div>' +
        '<select class="input" id="setDaily" style="width:110px">' +
          [5, 6, 7, 8, 9, 10].map(function (n) { return '<option value="' + n + '" ' + (Number(state.settings.dailyCount) === n ? 'selected' : '') + '>' + n + ' 题</option>'; }).join('') +
        '</select><button class="btn btn-soft btn-sm" data-act="save-daily">保存</button></div>' +
      '<div class="setting-row"><div class="lbl"><b>每日背诵词量</b><span>默认 30 词，范围 5 ~ 100 词</span></div>' +
        '<input type="number" class="input" id="setDailyWords" min="5" max="100" step="5" style="width:110px" value="' + state.settings.dailyWordCount + '" />' +
        '<button class="btn btn-soft btn-sm" data-act="save-daily-words">保存</button></div>' +
      '<div class="setting-row"><div class="lbl"><b>英式发音语速</b><span>0.6× 慢速 ~ 1.1× 常速，越低越慢</span></div>' +
        '<select class="input" id="setSpeakRate" style="width:110px">' +
          [0.6, 0.7, 0.75, 0.85, 0.95, 1.1].map(function (r) {
            return '<option value="' + r + '" ' + (Number(state.settings.speakRate || 0.85) === r ? 'selected' : '') + '>' + r + '×</option>';
          }).join('') +
        '</select><button class="btn btn-soft btn-sm" data-act="save-speak-rate">保存</button></div>' +
      '<div class="setting-row"><div class="lbl"><b>发音音色</b><span>全站统一 en-GB 标准英式发音</span></div>' +
        '<span class="tiny muted">' + esc(ukVoiceLabel()) + '</span></div>' +
      '<div class="setting-row"><div class="lbl"><b>AI 智能出题</b><span>用大模型把知识点扩展成更自然的练习题</span></div>' +
        '<button class="btn ' + (state.settings.aiEnabled ? 'btn-green' : 'btn-ghost') + ' btn-sm" data-act="toggle-ai">' +
          (state.settings.aiEnabled ? '已开启' : '已关闭') + '</button></div>' +
      '</div></div>';

    var preset = '<div class="section"><div class="section-head"><h2>📚 预置教材</h2><span class="hint">全部内容已内置，无需逐课录入</span></div>' +
      '<div class="card" style="padding:16px 18px"><div class="row" style="gap:10px;flex-wrap:wrap">' +
        '<span class="pill pill-soft">新概念英语 第一册 · 144 课</span>' +
        '<span class="pill pill-soft">新概念英语 第二册 · 96 课</span>' +
        '<span class="pill pill-green">' + CUR.words.length + ' 个词条</span>' +
        '<span class="pill pill-green">' + CUR.patterns.length + ' 条句型</span>' +
        '<span class="pill pill-green">' + CUR.grammar.length + ' 条语法</span>' +
        '<span class="pill pill-green">' + CUR.questions.length + ' 道习题</span></div>' +
        '<div class="tiny muted" style="margin-top:12px;line-height:1.9">' +
        '课号与标题按教材体系建立，课文正文为按每课主题编写的教学示例对话（非教材原文，避免版权问题），可在课文详情里点「编辑」替换为你手上的教材内容。<br/>' +
        '新增任意书籍（如《走遍美国》）后，其课文会自动进入全局搜索，不需要额外配置。预置教材由代码生成、不占云端空间。</div></div></div>';

    var data = '<div class="section"><div class="section-head"><h2>💾 数据管理</h2></div>' +
      '<div class="row">' +
        '<button class="btn btn-ghost" data-act="export">⬇ 导出全部数据</button>' +
        '<button class="btn btn-ghost" data-act="import">⬆ 导入备份</button>' +
        '<button class="btn btn-ghost" data-act="reseed">↺ 恢复示例内容</button>' +
        '<button class="btn btn-danger" data-act="reset">清空我的数据</button>' +
      '</div>' +
      '<div class="tiny muted" style="margin-top:12px;line-height:1.9">' +
      '出错了怎么办：① 先刷新页面；② 网络断开时改动会暂存在本机，恢复后自动重试同步；' +
      '③ 换设备用「空间码」；④ 重要笔记建议定期「导出全部数据」留一份备份。</div></div>';

    return stats + preset + space + settings + data;
  }

  function emptyHtml(ico, title, sub) {
    return '<div class="empty card"><div class="empty-ico">' + ico + '</div><h3>' + esc(title) + '</h3><p>' + esc(sub) + '</p></div>';
  }

  /* ============================================================
     11A. 词汇学习模块：每日任务 / 词级艾宾浩斯 / 分类词库
     ============================================================ */
  var vocabBook = 0, vocabScene = '', vocabView = 'today', vocabKw = '';
  var grammarCat = '', grammarKw = '', patternKw = '', searchKw = '';
  var quizType = 'all', quizCat = '';

  function wp(w) { return state.wordProgress[w.id] || null; }
  function wordStatus(w) {
    var p = wp(w);
    if (!p || !p.status || p.status === 'new') return 'new';
    if (p.nextReviewAt && p.nextReviewAt <= today()) return 'due';
    return 'known';
  }
  function setWordStatus(w, status) {
    var p = state.wordProgress[w.id] || { level: 0, wrong: 0 };
    p.status = status;
    p.last = today();
    if (status === 'known') {
      p.level = Math.min((p.level || 0) + 1, INTERVALS.length - 1);
      p.nextReviewAt = addDays(today(), INTERVALS[p.level]);
    } else {
      p.level = 0; p.wrong = (p.wrong || 0);
      p.nextReviewAt = addDays(today(), 1);
    }
    state.wordProgress[w.id] = p;
    scheduleSave();
  }
  function wordPool() {
    return CUR.words.filter(function (w) {
      if (vocabBook && w.book !== vocabBook) return false;
      if (vocabScene && w.scene !== vocabScene) return false;
      if (vocabKw) {
        var k = vocabKw.toLowerCase();
        if ((w.en + ' ' + w.cn + ' ' + w.example + ' ' + w.ipa).toLowerCase().indexOf(k) < 0) return false;
      }
      return true;
    });
  }
  function dailyWordList() {
    var n = state.settings.dailyWordCount || 30;
    var pool = wordPool(), touched = [], due = [], fresh = [], rest = [];
    pool.forEach(function (w) {
      var p = wp(w);
      // 今天刚标记过的词固定在列表里，方便立刻看到「已掌握 / 待复习」状态变化
      if (p && p.last === today()) { touched.push(w); return; }
      var s = wordStatus(w);
      if (s === 'due') due.push(w);
      else if (s === 'new') fresh.push(w);
      else rest.push(w);
    });
    rest.sort(function (a, b) {
      return String((wp(a) || {}).nextReviewAt || '').localeCompare(String((wp(b) || {}).nextReviewAt || ''));
    });
    return touched.concat(due, fresh, rest).slice(0, n);
  }
  function wordCounts() {
    var due = 0, known = 0, fresh = 0;
    CUR.words.forEach(function (w) {
      var s = wordStatus(w);
      if (s === 'due') due++; else if (s === 'known') known++; else fresh++;
    });
    return { due: due, known: known, fresh: fresh, total: CUR.words.length };
  }
  function wordRowHtml(w, i) {
    var s = wordStatus(w), p = wp(w);
    var cls = s === 'due' ? 'due' : s === 'known' ? 'known' : 'fresh';
    var badge = s === 'due' ? '<span class="pill pill-red">🔴 待复习</span>' :
      s === 'known' ? '<span class="pill pill-green">✓ 已掌握</span>' :
      '<span class="pill pill-gray">生词</span>';
    return '<div class="word-row ' + cls + '" data-act="word-open" data-id="' + esc(w.id) + '">' +
      '<div class="wr-bar"></div>' +
      '<div class="wr-main">' +
        '<div class="wr-line1"><span class="wr-en">' + esc(w.en) + '</span>' +
          '<span class="wr-ipa">' + esc(w.ipa) + '</span>' +
          '<span class="wr-pos">' + esc(w.pos) + '</span></div>' +
        '<div class="wr-cn">' + esc(w.cn) + '</div>' +
        '<div class="wr-ex en">' + esc(w.example) + '</div>' +
      '</div>' +
      '<div class="wr-side">' + badge +
        '<button class="speak-btn" data-act="speak" data-text="' + esc(w.en) + '" title="标准英式发音">🔊</button>' +
        (p && p.nextReviewAt ? '<span class="tiny muted">下次 ' + fmtDate(p.nextReviewAt) + '</span>' : '') +
      '</div></div>';
  }
  function renderVocab() {
    var c = wordCounts();
    var list = dailyWordList();
    var pool = wordPool();
    var viewList = vocabView === 'fresh' ? pool.filter(function (w) { return wordStatus(w) === 'new'; }).slice(0, 60) :
      vocabView === 'known' ? pool.filter(function (w) { return wordStatus(w) === 'known'; }).slice(0, 60) :
      vocabView === 'due' ? pool.filter(function (w) { return wordStatus(w) === 'due'; }).slice(0, 60) : list;
    var doneToday = list.filter(function (w) { return wp(w) && wp(w).last === today(); }).length;
    var pct = list.length ? Math.round(doneToday / list.length * 100) : 0;

    var hero = '<div class="vocab-hero">' +
      '<div class="vh-left"><h2>今日单词任务 📖</h2>' +
        '<p>默认每天 30 词，可自定义；到期词优先，生词补足。发音统一为标准英式 <span class="en">en-GB</span>。</p>' +
        '<div class="vh-stats"><div><strong>' + c.total + '</strong><span>词库总量</span></div>' +
          '<div><strong>' + c.known + '</strong><span>已掌握</span></div>' +
          '<div><strong>' + c.fresh + '</strong><span>生词</span></div>' +
          '<div><strong style="color:#ffd9d4">' + c.due + '</strong><span>今日到期</span></div></div></div>' +
      '<div class="vh-right"><div class="progress-ring" style="--p:' + pct + '"><span>' + pct + '%</span></div>' +
        '<div class="tiny muted">今日 ' + doneToday + ' / ' + list.length + ' 词</div>' +
        '<button class="btn btn-soft btn-sm" data-act="daily-count">每日词量：' + state.settings.dailyWordCount + ' 词 ✎</button>' +
      '</div></div>';

    var tools = '<div class="tool-row">' +
      '<button class="tool-btn primary" data-act="' + (READQ.running ? 'read-all-stop' : 'read-all') + '">' +
        '<span class="tb-ico">' + (READQ.running ? '⏹' : '🔊') + '</span> ' + (READQ.running ? '停止朗读' : '朗读全部单词') + '</button>' +
      '<button class="tool-btn" data-act="nav" data-page="wordcat"><span class="tb-ico">🗂</span> 分类词库</button>' +
      '<button class="tool-btn" data-act="nav" data-page="review"><span class="tb-ico">🔄</span> 复习队列</button>' +
      '<button class="tool-btn" data-act="nav" data-page="quiz"><span class="tb-ico">✍️</span> 专项刷题</button>' +
      '<span class="tiny muted">' + esc(ukVoiceLabel()) + '</span>' +
      '</div>';

    var readBar = READQ.running ? '<div class="read-all-bar" id="readAllBar">🔊 正在用英式发音朗读本组单词 · ' +
      '<span id="readAllStatus">准备中…</span>' +
      '<button class="btn btn-ghost btn-sm" data-act="read-all-stop">⏹ 停止</button></div>' : '';

    var books = '<div class="chips">' +
      [[0, '全部教材'], [1, '新概念 第一册'], [2, '新概念 第二册']].map(function (b) {
        return '<button class="chip ' + (vocabBook === b[0] ? 'active' : '') + '" data-act="vocab-book" data-v="' + b[0] + '">' + b[1] + '</button>';
      }).join('') + '</div>';

    var scenes = ['', '问候', '物品', '人物', '家庭', '家居', '天气', '购物', '饮食', '出行', '工作', '健康', '动作', '方位', '时间', '语法词'];
    var sceneHtml = '<div class="chips chips-wrap">' + scenes.map(function (s) {
      return '<button class="chip chip-sm ' + (vocabScene === s ? 'active' : '') + '" data-act="vocab-scene" data-v="' + esc(s) + '">' + (s || '全部场景') + '</button>';
    }).join('') + '</div>';

    var filters = '<div class="segment" style="margin-bottom:14px">' +
      [['today', '今日 ' + list.length + ' 词'], ['fresh', '生词'], ['known', '熟词'], ['due', '🔴 到期复习']].map(function (f) {
        return '<button class="' + (vocabView === f[0] ? 'active' : '') + '" data-act="vocab-view" data-v="' + f[0] + '">' + f[1] + '</button>';
      }).join('') + '</div>';

    var listHtml = viewList.length ? '<div class="word-list">' + viewList.map(wordRowHtml).join('') + '</div>' :
      emptyHtml('📭', '这一组还没有单词', '换个筛选条件，或点「分类词库」按场景专项记忆。');

    return hero + tools + readBar +
      '<div class="section"><div class="section-head"><h2>单词列表</h2>' +
        '<span class="hint">点单词即可标记「已掌握 / 待复习」；右侧 🔊 单独发音</span></div>' +
        books + sceneHtml +
        '<div class="search-line"><input id="vocabKwInput" class="search-input" placeholder="搜单词 / 释义 / 例句…" value="' + esc(vocabKw) + '" />' +
        '<span class="tiny muted">本筛选下 ' + pool.length + ' 词</span></div>' +
        filters + listHtml +
        '<div class="tiny muted" style="margin-top:12px">音标为英式 RP（DJ 体系）；例句与记忆提示为教学自编。' +
        '点开任意单词可查看词性、例句、记忆方法与出处课号。</div></div>';
  }
  function findWord(id) { return CUR.words.find(function (w) { return w.id === id; }); }
  function wordOpen(w) {
    if (!w) return;
    var s = wordStatus(w), p = wp(w);
    openModal({
      title: '单词详情 · ' + w.en,
      body: '<div class="wd-head"><div><div class="wd-en">' + esc(w.en) + '</div>' +
          '<div class="wd-ipa">' + esc(w.ipa) + ' <span class="pill pill-soft">' + esc(w.pos) + '</span></div></div>' +
        '<button class="speak-btn big" data-act="speak" data-text="' + esc(w.en) + '">🔊 英式发音</button></div>' +
        '<div class="wd-grid">' +
          '<div class="wd-item"><b>中文释义</b><p>' + esc(w.cn) + '</p></div>' +
          '<div class="wd-item"><b>词性</b><p>' + esc(w.pos) + '</p></div>' +
          '<div class="wd-item"><b>出处</b><p>新概念英语 第' + (w.book === 1 ? '一' : '二') + '册 · Lesson ' + esc(w.lesson) + '</p></div>' +
          '<div class="wd-item"><b>场景分类</b><p>' + esc(w.scene) + ' / ' + esc(w.posGroup) + '</p></div>' +
        '</div>' +
        '<div class="wd-item"><b>实用例句</b><p class="en">' + esc(w.example) + '</p></div>' +
        '<div class="wd-item"><b>记忆方法</b><p>' + esc(w.tip) + '</p></div>' +
        '<div class="wd-item"><b>记忆状态</b><p>' + (s === 'known' ? '✓ 已掌握' : s === 'due' ? '🔴 到期需复习' : '生词') +
          (p && p.nextReviewAt ? ' · 下次复习 ' + fmtDate(p.nextReviewAt) : '') +
          ' · 艾宾浩斯第 ' + ((p && p.level || 0) + 1) + ' 阶（1/2/4/7/15/30/60 天）</p></div>',
      foot: '<button class="btn btn-ghost" data-act="close-modal">关闭</button>' +
        '<button class="btn btn-red" data-act="word-status" data-id="' + esc(w.id) + '" data-v="new">🔴 待复习</button>' +
        '<button class="btn btn-green" data-act="word-status" data-id="' + esc(w.id) + '" data-v="known">✓ 已掌握</button>'
    });
  }
  function dailyCountForm() {
    openModal({
      title: '每日背诵数量',
      body: '<div class="tip">每天自动从词库挑出这么多单词：到期优先 → 生词补足 → 熟词滚动复习。默认 30 词。</div>' +
        '<label class="field"><span>每天背几个单词（5 ~ 100）</span>' +
        '<input type="number" id="dailyWordN" min="5" max="100" step="5" value="' + state.settings.dailyWordCount + '" /></label>' +
        '<div class="tip">改完立即生效，明天会自动按新数量生成任务。已标记「已掌握」的词仍按艾宾浩斯间隔回到队列。</div>',
      foot: '<button class="btn btn-ghost" data-act="close-modal">取消</button>' +
        '<button class="btn btn-primary" id="dailyWordSave">保存</button>',
      onMount: function (root) {
        $('#dailyWordSave', root).addEventListener('click', function () {
          var n = Math.max(5, Math.min(100, Number($('#dailyWordN', root).value) || 30));
          state.settings.dailyWordCount = n;
          scheduleSave(); closeModal(); render(); toast('每日词量已设为 ' + n + ' 词', 'ok');
        });
      }
    });
  }
  function startCategoryQuiz(kind, value) {
    var pool = CUR.words.filter(function (w) { return kind === 'scene' ? w.scene === value : w.posGroup === value; });
    if (pool.length < 4) { toast('这个分类的词太少，换一个试试', 'err'); return; }
    var qs = [];
    for (var i = 0; i < Math.min(8, pool.length); i++) {
      var w = pool[i];
      var opts = [w.cn];
      var guard = 0;
      while (opts.length < 4 && guard++ < 40) {
        var other = CUR.words[(i * 37 + guard * 13) % CUR.words.length].cn;
        if (opts.indexOf(other) < 0) opts.push(other);
      }
      // 固定顺序打乱，但保证答案下标可存
      var correct = opts[0], shift = i % 4;
      var shuffled = opts.slice(shift).concat(opts.slice(0, shift));
      qs.push({
        type: 'choice', level: w.book, cat: '专项 · ' + value,
        q: '「' + w.en + '」' + w.ipa + ' 的意思是？', options: shuffled,
        answer: shuffled.indexOf(correct),
        analysis: '正确答案：' + w.cn + '。\n词性 ' + w.pos + '，出自新概念第' + (w.book === 1 ? '一' : '二') + '册 Lesson ' + w.lesson +
          '。\n例句：' + w.example + '\n记忆提示：' + w.tip
      });
    }
    state.quizSession = { custom: true, title: '专项刷题 · ' + value, items: qs.map(function (q) { return { q: q, userAnswer: null, correct: null }; }), graded: false, createdAt: today() };
    scheduleSave(); navigate('quiz');
    toast('已生成 ' + qs.length + ' 道专项题', 'ok');
  }
  function renderWordcat() {
    var byScene = {}, byPos = {};
    CUR.words.forEach(function (w) {
      byScene[w.scene] = (byScene[w.scene] || 0) + 1;
      byPos[w.posGroup] = (byPos[w.posGroup] || 0) + 1;
    });
    function cards(obj, kind, ico) {
      return Object.keys(obj).sort(function (a, b) { return obj[b] - obj[a]; }).map(function (k) {
        return '<div class="cat-card"><div class="cat-ico">' + ico + '</div>' +
          '<h4>' + esc(k) + '</h4><div class="sub">' + obj[k] + ' 词</div>' +
          '<div class="row" style="margin-top:10px;gap:6px">' +
            '<button class="btn btn-soft btn-sm" data-act="cat-browse" data-kind="' + kind + '" data-v="' + esc(k) + '">看单词</button>' +
            '<button class="btn btn-ghost btn-sm" data-act="cat-quiz" data-kind="' + kind + '" data-v="' + esc(k) + '">专项刷题</button>' +
          '</div></div>';
      }).join('');
    }
    return '<div class="tip">分类词库共 ' + CUR.words.length + ' 词。点「专项刷题」自动生成该分类的看英文选中文练习，答错自动进错题本。</div>' +
      '<div class="section"><div class="section-head"><h2>按场景分类</h2><span class="hint">' + Object.keys(byScene).length + ' 个场景</span></div>' +
      '<div class="grid grid-3">' + cards(byScene, 'scene', '🎬') + '</div></div>' +
      '<div class="section"><div class="section-head"><h2>按词性分类</h2><span class="hint">' + Object.keys(byPos).length + ' 类</span></div>' +
      '<div class="grid grid-3">' + cards(byPos, 'pos', '🔤') + '</div></div>';
  }

  /* ============================================================
     11B. 核心句型 / 语法知识库
     ============================================================ */
  function renderPatterns() {
    var list = CUR.patterns.filter(function (p) {
      if (!patternKw) return true;
      var k = patternKw.toLowerCase();
      return (p.en + p.cn + p.analysis + p.example + (p.variants || []).join(' ')).toLowerCase().indexOf(k) >= 0;
    });
    var html = list.map(function (p) {
      return '<div class="grammar-card">' +
        '<div class="gc-head"><span class="pill pill-soft">' + esc(p.lesson) + '</span>' +
          '<button class="btn btn-ghost btn-sm" data-act="speak" data-text="' + esc(p.example) + '">🔊 跟读例句</button></div>' +
        '<h3 class="en">' + esc(p.en) + '</h3><div class="gc-cn">' + esc(p.cn) + '</div>' +
        '<div class="gc-block"><b>📐 语法解析</b><p>' + esc(p.analysis) + '</p></div>' +
        '<div class="gc-block"><b>🔁 拓展变体句式</b>' + (p.variants || []).map(function (v) {
          return '<div class="variant en">· ' + esc(v) + '</div>';
        }).join('') + '</div></div>';
    }).join('');
    return '<div class="tip">共 ' + CUR.patterns.length + ' 条核心句型，覆盖两册重点语法。每条附语法解析与拓展变体，例句可点 🔊 用英式发音跟读。</div>' +
      '<div class="search-line"><input id="patternKwInput" class="search-input" placeholder="搜句型 / 语法解析 / 出处课号…" value="' + esc(patternKw) + '" /></div>' +
      (html || emptyHtml('🔍', '没有匹配的句型', '换个关键词试试。'));
  }
  function renderGrammar() {
    var cats = [];
    CUR.grammar.forEach(function (g) { if (cats.indexOf(g.cat) < 0) cats.push(g.cat); });
    var list = CUR.grammar.filter(function (g) {
      if (grammarCat && g.cat !== grammarCat) return false;
      if (grammarKw) {
        var k = grammarKw.toLowerCase();
        if ((g.title + g.def + g.right + g.wrong + g.why + g.trap).toLowerCase().indexOf(k) < 0) return false;
      }
      return true;
    });
    var html = list.map(function (g) {
      return '<div class="grammar-card">' +
        '<div class="gc-head"><span class="pill pill-purple">' + esc(g.cat) + '</span>' +
          '<span class="pill pill-gray">新概念 第' + (g.book === 1 ? '一' : '二') + '册</span>' +
          '<span class="tiny muted">' + esc(g.lessons) + '</span></div>' +
        '<h3>' + esc(g.title) + '</h3>' +
        '<div class="gc-block"><b>📖 定义</b><p>' + esc(g.def).replace(/\n/g, '<br/>') + '</p></div>' +
        '<div class="gc-pair"><div class="gc-ok"><b>✓ 正确例句</b><p class="en">' + esc(g.right) + '</p></div>' +
          '<div class="gc-no"><b>✗ 错误例句</b><p class="en">' + esc(g.wrong) + '</p></div></div>' +
        '<div class="gc-block"><b>💡 为什么</b><p>' + esc(g.why) + '</p></div>' +
        '<div class="gc-trap"><b>⚠️ 常见易错点</b><p>' + esc(g.trap).replace(/\n/g, '<br/>') + '</p></div>' +
        '</div>';
    }).join('');
    var chips = '<div class="chips chips-wrap"><button class="chip chip-sm ' + (!grammarCat ? 'active' : '') + '" data-act="grammar-cat" data-v="">全部</button>' +
      cats.map(function (c) {
        return '<button class="chip chip-sm ' + (grammarCat === c ? 'active' : '') + '" data-act="grammar-cat" data-v="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') + '</div>';
    return '<div class="tip">共 ' + CUR.grammar.length + ' 条语法知识，覆盖名词、时态、介词、从句、疑问句等；每条含定义、正误例句对比与易错点解析。</div>' +
      chips + '<div class="search-line"><input id="grammarKwInput" class="search-input" placeholder="搜语法知识点 / 例句…" value="' + esc(grammarKw) + '" /></div>' +
      (html || emptyHtml('🔍', '没有匹配的语法条目', '换个关键词或分类试试。'));
  }

  /* ============================================================
     11C. 习题练习：四类题型 / 自动批改 / 逐题解析 / 错题本
     ============================================================ */
  var TYPE_LABEL = { choice: '单选题', translate: '英汉互译', rewrite: '句型改写', listening: '听力选择' };
  function seededShuffle(arr, seed) {
    var a = arr.slice(), s = seed || 1;
    for (var i = a.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      var j = Math.floor(s / 233280 * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function newQuizSession() {
    var pool = CUR.questions.filter(function (q) { return quizType === 'all' || q.type === quizType; });
    if (!pool.length) pool = CUR.questions.slice();
    var seed = today().split('-').join('') * 1 + quizType.length * 7 + (state.quizSession ? 3 : 0);
    var picked = seededShuffle(pool, seed).slice(0, 8);
    state.quizSession = {
      custom: false, title: (quizType === 'all' ? '综合练习' : TYPE_LABEL[quizType]),
      items: picked.map(function (q) { return { q: q, userAnswer: null, correct: null }; }),
      graded: false, createdAt: today()
    };
    scheduleSave();
  }
  function normalizeAnswer(s) {
    return strip(String(s || '')).replace(/[’‘]/g, "'").replace(/'/g, '');
  }
  function gradeQuiz() {
    var s = state.quizSession;
    if (!s || s.graded) return;
    var right = 0;
    s.items.forEach(function (it, i) {
      var q = it.q;
      var ua = it.userAnswer;
      var el = $('#qa_' + i);
      if (el && el.value !== undefined) ua = el.value;
      it.userAnswer = ua;
      var ok = false;
      if (q.type === 'choice' || q.type === 'listening') ok = Number(ua) === q.answer;
      else {
        var norm = normalizeAnswer(ua);
        ok = !!norm && (q.answers || []).some(function (a) { return normalizeAnswer(a) === norm; });
      }
      it.correct = ok;
      if (ok) right++;
      else {
        state.mistakes = state.mistakes || [];
        state.mistakes.unshift({
          id: uid(), title: '[' + TYPE_LABEL[q.type] + '] ' + String(q.q).slice(0, 40),
          question: q.q, answer: q.type === 'choice' || q.type === 'listening' ? q.options[q.answer] : (q.answers || [])[0],
          analysis: q.analysis, type: q.type, cleared: false, createdAt: today()
        });
      }
    });
    s.graded = true; s.score = right; s.total = s.items.length;
    state.reviewLog = state.reviewLog || [];
    scheduleSave(); render();
    toast('批改完成：' + right + ' / ' + s.items.length + ' 题正确', right === s.items.length ? 'ok' : 'err');
  }
  function quizItemHtml(it, i) {
    var q = it.q, graded = state.quizSession.graded;
    var body = '';
    if (q.type === 'choice' || q.type === 'listening') {
      if (q.type === 'listening') {
        body = '<div class="listen-box"><button class="btn btn-soft btn-sm" data-act="speak" data-text="' + esc(q.audio) + '">🔊 播放听力原文</button>' +
          '<span class="tiny muted">可重复播放；原文在批改后显示</span></div>';
      }
      body += '<div class="opts">' + q.options.map(function (o, oi) {
        var sel = Number(it.userAnswer) === oi;
        var stateCls = graded ? (oi === q.answer ? 'right' : sel ? 'wrong' : '') : (sel ? 'selected' : '');
        return '<button class="opt ' + stateCls + '" data-act="quiz-opt" data-i="' + i + '" data-v="' + oi + '"' + (graded ? ' disabled' : '') + '>' +
          '<span class="opt-k">' + 'ABCD'[oi] + '</span>' + esc(o) + '</button>';
      }).join('') + '</div>';
    } else {
      body = '<div class="quiz-task">' + esc(q.task || (q.direction === 'cn2en' ? '把下面的中文译成英文' : '把下面的英文译成中文')) + '</div>' +
        '<input class="quiz-input" id="qa_' + i + '" placeholder="在这里写你的答案…" value="' + esc(it.userAnswer || '') + '"' + (graded ? ' disabled' : '') + ' />';
    }
    var result = graded ? '<div class="quiz-verdict ' + (it.correct ? 'ok' : 'no') + '">' +
      (it.correct ? '✓ 回答正确' : '✗ 答错了 · 已自动收进错题本') + '</div>' : '';
    var analysis = graded ? '<div class="quiz-analysis"><b>📝 完整解析</b>' +
      '<p>' + esc(q.analysis).replace(/\n/g, '<br/>') + '</p>' +
      (q.type === 'listening' ? '<p class="en"><b>听力原文：</b>' + esc(q.audio) + '</p>' : '') +
      (!it.correct && (q.type === 'choice' || q.type === 'listening') ? '<p><b>正确答案：</b>' + esc(q.options[q.answer]) + '</p>' : '') +
      (!it.correct && q.type !== 'choice' && q.type !== 'listening' ? '<p><b>参考答案：</b><span class="en">' + esc((q.answers || [])[0]) + '</span></p>' : '') +
      (it.userAnswer && q.type !== 'choice' && q.type !== 'listening' ? '<p class="small muted">你写的：' + esc(it.userAnswer) + '</p>' : '') +
      '</div>' : '';
    return '<div class="quiz-card quiz-new">' +
      '<div class="quiz-head"><span class="quiz-num">' + (i + 1) + '</span>' +
        '<span class="pill pill-soft">' + TYPE_LABEL[q.type] + '</span>' +
        '<span class="pill pill-gray">' + esc(q.cat || '综合') + '</span></div>' +
      '<div class="quiz-q">' + esc(q.q) + '</div>' + body + result + analysis + '</div>';
  }
  function renderQuiz() {
    var s = state.quizSession;
    var tabs = '<div class="chips chips-wrap">' +
      [['all', '全部题型'], ['choice', '单选题'], ['translate', '英汉互译'], ['rewrite', '句型改写'], ['listening', '听力选择']].map(function (t) {
        return '<button class="chip chip-sm ' + (quizType === t[0] ? 'active' : '') + '" data-act="quiz-type" data-v="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div>';
    var head = '<div class="hero quiz-hero"><h2>习题练习 ✍️</h2>' +
      '<p>四类题型 · 提交即自动批改 · 每题附完整详细解析 · 答错自动收录错题本。听力题用标准英式发音播放。</p>' +
      '<div class="hero-stats"><div><strong>' + CUR.questions.length + '</strong><span>题库总量</span></div>' +
        '<div><strong>' + Object.keys(TYPE_LABEL).length + '</strong><span>题型</span></div>' +
        '<div><strong>' + (state.mistakes || []).filter(function (m) { return !m.cleared; }).length + '</strong><span>错题</span></div>' +
        '<div><strong>' + (s && s.graded ? s.score + '/' + s.total : '—') + '</strong><span>上组得分</span></div></div></div>';
    var actions = '<div class="tool-row">' +
      '<button class="tool-btn primary" data-act="quiz-new"><span class="tb-ico">🎲</span> 生成一组练习</button>' +
      (s && !s.graded ? '<button class="tool-btn" data-act="quiz-grade"><span class="tb-ico">✅</span> 交卷并批改</button>' : '') +
      '<button class="tool-btn" data-act="nav" data-page="mistakes"><span class="tb-ico">❌</span> 看错题本</button>' +
      '</div>';
    if (!s) return head + tabs + actions + emptyHtml('📝', '还没有题目', '点「生成一组练习」开始；也可以先在上面的题型里选一类专项练。');
    var banner = s.graded ? '<div class="score-banner ' + (s.score === s.total ? 'perfect' : '') + '">' +
      '本组得分 <strong>' + s.score + ' / ' + s.total + '</strong> · ' +
      (s.score === s.total ? '全对，太棒了！' : '错题已自动进错题本，下方逐题看解析。') + '</div>' : '';
    return head + tabs + actions + banner +
      '<div class="section"><div class="section-head"><h2>' + esc(s.title || '本组练习') + '</h2>' +
        '<span class="hint">' + s.items.length + ' 题 · ' + (s.graded ? '已批改' : '作答中') + '</span></div>' +
      s.items.map(quizItemHtml).join('') + '</div>';
  }

  /* ============================================================
     11D. 全局搜索：词 / 课文 / 课号 / 句型 / 语法（含后来新增的书）
     ============================================================ */
  function globalSearch(kw) {
    var k = String(kw || '').trim().toLowerCase();
    if (!k) return null;
    var words = CUR.words.filter(function (w) {
      return (w.en + ' ' + w.cn + ' ' + w.ipa + ' ' + w.example).toLowerCase().indexOf(k) >= 0;
    }).slice(0, 24);
    var lessons = [];
    state.books.forEach(function (b) {
      (b.lessons || []).forEach(function (l) {
        var hay = (String(l.no) + ' ' + (l.title || '') + ' ' + (l.cnTitle || '') + ' ' +
          (l.content || '') + ' ' + (l.translation || '') + ' ' + b.title).toLowerCase();
        if (hay.indexOf(k) >= 0) lessons.push({ book: b, lesson: l });
      });
    });
    lessons = lessons.slice(0, 24);
    var patterns = CUR.patterns.filter(function (p) {
      return (p.en + p.cn + p.analysis + (p.variants || []).join(' ')).toLowerCase().indexOf(k) >= 0;
    }).slice(0, 12);
    var grammar = CUR.grammar.filter(function (g) {
      return (g.title + g.def + g.right + g.wrong + g.trap).toLowerCase().indexOf(k) >= 0;
    }).slice(0, 12);
    // 我的知识库：按标题 / 标签 / 索引词 / 手写转录 / 全文检索
    var kb = (state.notes || []).filter(function (n) {
      return !n.archived && (window.EW_KB ? window.EW_KB.match(n, k) :
        [n.title, n.content, (n.tags || []).join(' ')].join(' ').toLowerCase().indexOf(k) >= 0);
    }).slice(0, 16);
    return { words: words, lessons: lessons, patterns: patterns, grammar: grammar, kb: kb };
  }
  function renderSearch() {
    var r = globalSearch(searchKw);
    var box = '<div class="search-line big"><input id="globalSearchInput" class="search-input" placeholder="搜单词、课文、句型、语法，以及我的知识库笔记与索引…" value="' + esc(searchKw) + '" />' +
      (searchKw ? '<span class="tiny muted">搜索范围：' + CUR.words.length + ' 词 · ' +
        state.books.reduce(function (n, b) { return n + (b.lessons || []).length; }, 0) + ' 篇课文 · ' +
        (state.notes || []).filter(function (x) { return !x.archived; }).length + ' 条知识库笔记</span>' : '') + '</div>';
    if (!r) return '<div class="tip">📚 教材已全部预置：新概念 1（144 课）+ 2（96 课）。想学哪一课，直接搜课号或标题；后续添加的新书也会自动进入搜索范围。</div>' +
      box + '<div class="section"><div class="section-head"><h2>试试这些</h2></div><div class="chips chips-wrap">' +
      ['Lesson 1', 'handbag', '现在完成时', '定语从句', 'Excuse me', 'passport', '虚拟', 'Lesson 96'].map(function (k) {
        return '<button class="chip" data-act="search-kw" data-v="' + esc(k) + '">' + esc(k) + '</button>';
      }).join('') + '</div></div>';
    var total = r.words.length + r.lessons.length + r.patterns.length + r.grammar.length + (r.kb || []).length;
    if (!total) return box + emptyHtml('🔍', '没找到「' + searchKw + '」', '换个词试试；也可以直接到「课文阅读」按课号索引点选。');
    function group(title, ico, items, fn) {
      if (!items.length) return '';
      return '<div class="section"><div class="section-head"><h2>' + ico + ' ' + title + '（' + items.length + '）</h2></div>' +
        '<div class="grid" style="gap:8px">' + items.map(fn).join('') + '</div></div>';
    }
    return box + '<div class="tip">共找到 ' + total + ' 条结果（每组最多显示前若干条）。</div>' +
      group('单词', '🔤', r.words, function (w) {
        return '<div class="hit" data-act="word-open" data-id="' + esc(w.id) + '"><b class="en">' + highlight(w.en, searchKw) + '</b> ' +
          '<span class="hit-ipa">' + esc(w.ipa) + '</span> <span class="hit-cn">' + highlight(w.cn, searchKw) + '</span>' +
          '<span class="tiny muted">第' + (w.book === 1 ? '一' : '二') + '册 L' + esc(w.lesson) + '</span></div>';
      }) +
      group('课文 / 课号', '📚', r.lessons, function (x) {
        var l = x.lesson;
        return '<div class="hit" data-act="open-lesson" data-id="' + esc(l.id) + '"><b>Lesson ' + highlight(String(l.no), searchKw) + ' · ' + highlight(l.title, searchKw) + '</b>' +
          '<span class="tiny muted">' + esc(x.book.title) + '</span>' +
          '<span class="hit-cn">' + esc(String(l.cnTitle || '').slice(0, 30)) + '</span></div>';
      }) +
      group('核心句型', '💬', r.patterns, function (p) {
        return '<div class="hit" data-act="search-jump" data-v="patterns"><b class="en">' + highlight(p.en, searchKw) + '</b>' +
          '<span class="hit-cn">' + highlight(p.cn, searchKw) + '</span></div>';
      }) +
      group('语法知识', '📐', r.grammar, function (g) {
        return '<div class="hit" data-act="search-jump" data-v="grammar"><b>' + highlight(g.title, searchKw) + '</b>' +
          '<span class="hit-cn">' + esc(g.lessons) + '</span></div>';
      }) +
      group('我的知识库 · 手写笔记', '📚', r.kb || [], function (n) {
        var imgs = (n.images || []).length + (n.sketch ? 1 : 0);
        return '<div class="hit" data-act="kb-open" data-id="' + esc(n.id) + '"><b>' + highlight(n.title, searchKw) + '</b>' +
          '<span class="pill pill-soft">' + esc(n.category || '其他') + '</span>' +
          (imgs ? '<span class="pill pill-orange">✍️ ' + imgs + ' 张手写</span>' : '') +
          '<span class="hit-cn">' + highlight(String(n.transcript || n.content || (n.tags || []).join(' ')).slice(0, 60), searchKw) + '</span></div>';
      });
  }

  var RENDERERS = {
    home: renderHome, books: renderBooks,
    notes: function () { return window.EW_KB ? window.EW_KB.render() : renderNotes(); },
    review: renderReview,
    shadow: renderShadow, categories: renderCategories, mistakes: renderMistakes, me: renderMe,
    vocab: renderVocab, wordcat: renderWordcat, patterns: renderPatterns,
    grammar: renderGrammar, quiz: renderQuiz, search: renderSearch,
    coach: function () { return window.EW_COACH ? window.EW_COACH.render() : '<div class="tip">陪练模块未加载，请刷新页面。</div>'; }
  };
  function render() {
    renderChrome();
    var fn = RENDERERS[page] || renderHome;
    $('#content').innerHTML = fn();
    // 陪练台是对话流，重渲染后保持滚动位置，不跳回顶部
    if (page !== 'coach') window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function navigate(p, cat) {
    if (page === 'coach' && p !== 'coach' && window.EW_COACH) window.EW_COACH.onLeave();
    page = p;
    if (cat !== undefined) currentCat = cat;
    try { history.replaceState(null, '', '#' + p); } catch (e) { }
    closeSidebar();
    render();
  }

  /* ---------------- 12. 弹层 ---------------- */
  function openModal(opt) {
    var root = $('#modalRoot');
    root.innerHTML = '<div class="modal-mask" data-act="close-modal"></div>' +
      '<div class="modal ' + (opt.wide ? 'wide' : '') + '" role="dialog" aria-modal="true">' +
        '<div class="modal-head"><h3>' + esc(opt.title) + '</h3>' +
          '<button class="icon-btn" data-act="close-modal" aria-label="关闭">✕</button></div>' +
        '<div class="modal-body">' + opt.body + '</div>' +
        (opt.foot ? '<div class="modal-foot">' + opt.foot + '</div>' : '') +
      '</div>';
    if (opt.onMount) opt.onMount(root);
  }
  function closeModal() { $('#modalRoot').innerHTML = ''; }
  function confirmBox(title, message, okLabel, onOk) {
    openModal({
      title: title,
      body: '<div style="font-size:15px;line-height:1.9">' + message + '</div>',
      foot: '<button class="btn btn-ghost" data-act="close-modal">取消</button>' +
            '<button class="btn btn-danger" id="confirmOk">' + esc(okLabel) + '</button>',
      onMount: function (root) {
        $('#confirmOk', root).addEventListener('click', function () { closeModal(); onOk(); });
      }
    });
  }
  function closeSidebar() {
    $('#sidebar').classList.remove('open');
    var s = $('.sidebar-scrim'); if (s) s.remove();
  }
  function openSidebar() {
    $('#sidebar').classList.add('open');
    if (!$('.sidebar-scrim')) {
      var d = document.createElement('div');
      d.className = 'sidebar-scrim'; d.setAttribute('data-act', 'close-sidebar');
      document.body.appendChild(d);
    }
  }

  /* ---------------- 13. 表单弹层：书籍 / 课文 / 知识点 / 笔记 ---------------- */
  function bookForm(book) {
    var b = book || {};
    var colors = BOOK_COLORS.map(function (c) {
      return '<button type="button" class="icon-btn color-opt" data-color="' + c + '" style="background:' + c + ';width:34px;height:34px;border:3px solid ' +
        ((b.color || BOOK_COLORS[0]) === c ? '#1e2740' : 'transparent') + '"></button>';
    }).join('');
    openModal({
      title: book ? '编辑书籍' : '新增英语书籍',
      body: '<label class="field"><span>书名 *</span><input id="bkTitle" value="' + esc(b.title || '') + '" placeholder="例如：走遍美国 / 新概念英语 第二册" /></label>' +
        '<label class="field"><span>副标题 / 备注</span><input id="bkSub" value="' + esc(b.subtitle || '') + '" placeholder="例如：第 1 单元开始 / 每天 1 课" /></label>' +
        '<label class="field"><span>这本书共几课（填 0 或留空 = 自由新增，不生成课号索引）</span>' +
          '<input id="bkTotal" type="number" min="0" max="400" value="' + (Number(b.totalLessons) || '') + '" placeholder="例如：第一册填 144；走遍美国可填 26" />' +
          '<div class="tip">填了总课数，课文页就会出现完整的课号格子，点任意课号直接录入 / 复习那一课。</div></label>' +
        '<div class="field"><span>封面颜色</span><div class="row" id="bkColors">' + colors + '</div>' +
        '<input type="hidden" id="bkColor" value="' + esc(b.color || BOOK_COLORS[0]) + '" /></div>' +
        '<div class="tiny muted">添加后即可在「课文」里按书新增任意篇课文与生词。</div>',
      foot: '<button class="btn btn-ghost" data-act="close-modal">取消</button>' +
            '<button class="btn btn-primary" id="bkSave">保存</button>',
      onMount: function (root) {
        $$('.color-opt', root).forEach(function (btn) {
          btn.addEventListener('click', function () {
            $('#bkColor', root).value = btn.dataset.color;
            $$('.color-opt', root).forEach(function (x) { x.style.border = '3px solid transparent'; });
            btn.style.border = '3px solid #1e2740';
          });
        });
        $('#bkSave', root).addEventListener('click', function () {
          var title = $('#bkTitle', root).value.trim();
          if (!title) { toast('请填写书名', 'err'); return; }
          var total = Math.max(0, Math.min(400, Number($('#bkTotal', root).value) || 0));
          if (book) {
            book.title = title; book.subtitle = $('#bkSub', root).value.trim(); book.color = $('#bkColor', root).value;
            book.totalLessons = total;
          } else {
            var nb = { id: uid(), title: title, subtitle: $('#bkSub', root).value.trim(), color: $('#bkColor', root).value,
              createdAt: today(), lessons: [], learnedNos: [], totalLessons: total };
            state.books.push(nb); currentBookId = nb.id;
          }
          scheduleSave(); closeModal(); render(); toast('已保存', 'ok');
        });
      }
    });
  }
  function currentBook() {
    return state.books.find(function (x) { return x.id === currentBookId; }) || state.books[0];
  }
  function nextFreeNo(b) {
    var total = Number(b.totalLessons) || 0;
    if (!total) return String((b.lessons || []).length + 1);
    for (var n = 1; n <= total; n++) if (!lessonByNo(b, n)) return String(n);
    return String(total + 1);
  }
  function lessonForm(lesson, presetNo) {
    var b = currentBook();
    if (!b) { toast('请先新增一本书', 'err'); return; }
    var l = lesson || {};
    var no = presetNo ? String(presetNo) : (l.no || nextFreeNo(b));
    var learned = isLearned(b, parseInt(no, 10));
    openModal({
      title: (lesson ? '编辑课文' : '录入课文') + ' · ' + b.title + (b.totalLessons ? ' · 全 ' + b.totalLessons + ' 课' : ''), wide: true,
      body: '<div class="grid grid-2" style="gap:0 14px">' +
          '<label class="field"><span>课号</span><input id="lsNo" value="' + esc(no) + '" placeholder="例如：1 / 2A / Episode 3" /></label>' +
          '<label class="field"><span>课文标题 *</span><input id="lsTitle" value="' + esc(l.title || '') + '" placeholder="例如：Excuse me!" /></label>' +
        '</div>' +
        '<label class="field"><span>英文课文正文</span><textarea id="lsContent" style="min-height:150px" placeholder="把教材里的课文原文粘贴/录入到这里，一行一句更好读（影子跟读会按行逐句播放）">' + esc(l.content || '') + '</textarea></label>' +
        '<label class="field"><span>中文译文（可选）</span><textarea id="lsTrans" placeholder="对照译文，帮助理解">' + esc(l.translation || '') + '</textarea></label>' +
        '<label class="field"><span>生词（每行一个，格式：英文 | 音标 | 中文 | 例句）</span>' +
          '<textarea id="lsWords" placeholder="excuse | /ɪkˈskjuːz/ | 原谅 | Excuse me!">' +
          esc((l.words || []).map(function (w) { return [w.en, w.phonetic, w.cn, w.example].join(' | '); }).join('\n')) +
          '</textarea><div class="tip">保存后生词可一键加入「今日学习」和复习计划。</div></label>' +
        '<label class="field"><span>备注</span><input id="lsNote" value="' + esc(l.note || '') + '" placeholder="这课的重点、易错点" /></label>' +
        '<label class="check-field"><input type="checkbox" id="lsLearned" ' + (learned ? 'checked' : '') + ' /> <span>这一课我已经学过了（课号索引里标绿）</span></label>',
      foot: '<button class="btn btn-ghost" data-act="close-modal">取消</button>' +
            '<button class="btn btn-soft" id="lsSaveNext">保存并录下一课</button>' +
            '<button class="btn btn-primary" id="lsSave">保存课文</button>',
      onMount: function (root) {
        function doSave(next) {
          var title = $('#lsTitle', root).value.trim();
          if (!title) { toast('请填写课文标题，不确定可以填 Lesson ' + no, 'err'); return; }
          var noVal = $('#lsNo', root).value.trim() || no;
          var words = $('#lsWords', root).value.split('\n').map(function (line) {
            var p = line.split('|').map(function (x) { return x.trim(); });
            return p[0] ? { en: p[0], phonetic: p[1] || '', cn: p[2] || '', example: p[3] || '' } : null;
          }).filter(Boolean);
          var obj = {
            id: l.id || uid(), no: noVal,
            title: title, content: $('#lsContent', root).value, translation: $('#lsTrans', root).value,
            note: $('#lsNote', root).value, words: words, createdAt: l.createdAt || today()
          };
          b.lessons = b.lessons || [];
          if (lesson) { var i = b.lessons.findIndex(function (x) { return x.id === lesson.id; }); if (i >= 0) b.lessons[i] = obj; }
          else b.lessons.push(obj);
          var num = parseInt(noVal, 10);
          if (num) {
            b.learnedNos = (b.learnedNos || []).filter(function (x) { return String(x) !== String(num); });
            if ($('#lsLearned', root).checked) b.learnedNos.push(num);
          }
          scheduleSave();
          if (next) { closeModal(); lessonForm(null, nextFreeNo(b)); toast('已保存，继续录下一课', 'ok'); }
          else { closeModal(); render(); toast('课文已保存', 'ok'); }
        }
        $('#lsSave', root).addEventListener('click', function () { doSave(false); });
        $('#lsSaveNext', root).addEventListener('click', function () { doSave(true); });
      }
    });
  }
  function lessonDetail(lesson) {
    var words = lesson.words || [];
    var canShadow = splitLines(lesson.content || '').length > 0;
    // 逐句对照必须按原始换行对齐，不能套用 splitLines（它会过滤纯中文行）
    function rawLines(t) {
      return String(t || '').replace(/\r/g, '').split('\n')
        .map(function (x) { return x.trim(); }).filter(Boolean);
    }
    var enLines = rawLines(lesson.content), cnLines = rawLines(lesson.translation);
    var pat = CUR.patterns.find(function (p) { return p.id === lesson.patternId; });
    var bilingual = enLines.length ? enLines.map(function (en, i) {
      return '<div class="bi-line"><div class="bi-no">' + (i + 1) + '</div>' +
        '<div class="bi-body"><div class="bi-en en">' + esc(en) +
          '<button class="bi-speak" data-act="speak" data-text="' + esc(en) + '" title="英式发音">🔊</button></div>' +
        (cnLines[i] ? '<div class="bi-cn">' + esc(cnLines[i]) + '</div>' : '') +
        '</div></div>';
    }).join('') : '<div class="lesson-text">' + esc(lesson.content || '（暂无正文，点「编辑」补充）') + '</div>';
    var patternHtml = pat ? '<div class="section-head" style="margin-top:22px"><h2>本课核心句型</h2></div>' +
      '<div class="pattern-inline"><div class="pi-en en">' + esc(pat.en) + '</div>' +
      '<div class="pi-cn">' + esc(pat.cn) + '</div>' +
      '<div class="gc-block"><b>📐 语法解析</b><p>' + esc(pat.analysis) + '</p></div>' +
      '<div class="gc-block"><b>🔁 拓展变体句式</b>' + (pat.variants || []).map(function (v) {
        return '<div class="variant en">· ' + esc(v) + '</div>';
      }).join('') + '</div></div>' : '';
    openModal({
      title: (lesson.no ? 'Lesson ' + esc(lesson.no) + ' · ' : '') + lesson.title +
        (lesson.cnTitle ? '（' + lesson.cnTitle + '）' : ''), wide: true,
      body: '<div class="row" style="margin-bottom:16px">' +
          (canShadow ? '<button class="btn btn-primary btn-sm" data-act="shadow-lesson" data-id="' + lesson.id + '">🎧 影子跟读本课</button>' : '') +
          '<button class="btn btn-soft btn-sm" data-act="speak" data-text="' + esc(String(lesson.content || '').replace(/\n/g, ' ')) + '">🔊 朗读全文</button>' +
          '<button class="btn btn-ghost btn-sm" data-act="edit-lesson" data-id="' + lesson.id + '">✎ 编辑</button>' +
          '<button class="btn btn-ghost btn-sm" data-act="lesson-to-points" data-id="' + lesson.id + '">＋ 生词加入学习</button>' +
        '</div>' +
        '<div class="section-head"><h2>中英逐句对照</h2><span class="hint">点每句 🔊 单独用英式发音朗读</span></div>' +
        '<div class="bilingual">' + bilingual + '</div>' +
        patternHtml +
        (words.length ? '<div class="section-head" style="margin-top:22px"><h2>本课生词 · ' + words.length + ' 个</h2></div><div>' +
          words.map(function (w) { return '<span class="word-chip"><b>' + esc(w.en) + '</b>' + (w.phonetic ? ' <span class="muted en">' + esc(w.phonetic) + '</span>' : '') +
            ' · ' + esc(w.cn) + '</span>'; }).join('') + '</div>' : '') +
        (lesson.note ? '<div class="tiny muted" style="margin-top:18px">备注：' + esc(lesson.note) + '</div>' : ''),
      foot: '<button class="btn btn-ghost" data-act="close-modal">关闭</button>'
    });
  }
  function pointForm() {
    openModal({
      title: '添加知识点',
      body: '<label class="field"><span>英文 / 标题 *</span><input id="ptEn" placeholder="例如：excuse / Nice to meet you." /></label>' +
        '<div class="grid grid-2" style="gap:0 12px">' +
          '<label class="field"><span>音标（可选）</span><input id="ptPh" placeholder="/ɪkˈskjuːz/" /></label>' +
          '<label class="field"><span>分类</span><select id="ptCat">' + CATEGORIES.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></label>' +
        '</div>' +
        '<label class="field"><span>中文意思 *</span><input id="ptCn" placeholder="原谅；对不起，打扰一下" /></label>' +
        '<label class="field"><span>例句</span><input id="ptEx" placeholder="Excuse me! 对不起，打扰一下。" /></label>' +
        '<label class="field"><span>来源</span><input id="ptSrc" placeholder="例如：新概念一册 Lesson 1" /></label>',
      foot: '<button class="btn btn-ghost" data-act="close-modal">取消</button><button class="btn btn-primary" id="ptSave">保存</button>',
      onMount: function (root) {
        $('#ptSave', root).addEventListener('click', function () {
          var en = $('#ptEn', root).value.trim(), cn = $('#ptCn', root).value.trim();
          if (!en || !cn) { toast('请填写英文和中文意思', 'err'); return; }
          var p = mkPoint($('#ptCat', root).value, en, $('#ptPh', root).value.trim(), cn,
            $('#ptEx', root).value.trim(), $('#ptSrc', root).value.trim(), 0);
          state.points.push(p);
          scheduleSave(); closeModal(); render(); toast('已加入今日学习', 'ok');
        });
      }
    });
  }
  function initHandPad(canvas, existing) {
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    function resize() {
      var w = canvas.clientWidth || 500, h = 190;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#2b3a5c';
      if (existing) { var img = new Image(); img.onload = function () { ctx.drawImage(img, 0, 0, w, h); }; img.src = existing; }
    }
    setTimeout(resize, 30);
    var drawing = false, touched = false, cleared = false;
    function pos(e) { var r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    canvas.addEventListener('pointerdown', function (e) {
      drawing = true; touched = true; cleared = false;
      canvas.setPointerCapture(e.pointerId);
      var p = pos(e); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + .1, p[1] + .1); ctx.stroke();
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return; var p = pos(e); ctx.lineTo(p[0], p[1]); ctx.stroke();
    });
    canvas.addEventListener('pointerup', function () { drawing = false; });
    canvas.addEventListener('pointercancel', function () { drawing = false; });
    return {
      clear: function () {
        var w = canvas.clientWidth || 500;
        ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, w, 190);
        touched = true; cleared = true;
      },
      data: function () { return canvas.toDataURL('image/jpeg', 0.62); },
      touched: function () { return touched; },
      cleared: function () { return cleared; }
    };
  }
  function noteForm(note) {
    var n = note || {};
    openModal({
      title: note ? '编辑笔记' : '写一条笔记', wide: true,
      body: '<label class="field"><span>标题 *</span><input id="ntTitle" value="' + esc(n.title || '') + '" placeholder="例如：Lesson 7 手写笔记 / be 动词小结" /></label>' +
        '<div class="grid grid-2" style="gap:0 12px">' +
          '<label class="field"><span>分类</span><select id="ntCat">' + CATEGORIES.map(function (c) { return '<option ' + ((n.category || '其他') === c ? 'selected' : '') + '>' + c + '</option>'; }).join('') + '</select></label>' +
          '<label class="field"><span>标签（逗号分隔）</span><input id="ntTags" value="' + esc((n.tags || []).join(', ')) + '" placeholder="be动词, 第一册" /></label>' +
        '</div>' +
        '<label class="field"><span>笔记正文（可把手写笔记内容录入 / 粘贴到这里）</span>' +
          '<textarea id="ntContent" style="min-height:170px" placeholder="今天学到的、容易忘的、老师强调的……都可以记下来">' + esc(n.content || '') + '</textarea></label>' +
        '<div class="field"><span>✍️ 手写板（可选，可用鼠标或手指直接在下面写）</span>' +
          '<div class="pad-wrap"><canvas id="handPad"></canvas></div>' +
          '<div class="pad-tools"><button type="button" class="btn btn-ghost btn-sm" id="padClear">清空画板</button>' +
          '<span class="tiny muted">手写内容会作为图片和笔记一起保存</span>' +
          (n.sketch ? '<span class="pill pill-orange">已有手写内容</span>' : '') + '</div></div>',
      foot: '<button class="btn btn-ghost" data-act="close-modal">取消</button>' +
            '<button class="btn btn-primary" id="ntSave">保存笔记</button>',
      onMount: function (root) {
        var pad = initHandPad($('#handPad', root), n.sketch || '');
        $('#padClear', root).addEventListener('click', pad.clear);
        $('#ntSave', root).addEventListener('click', function () {
          var title = $('#ntTitle', root).value.trim();
          if (!title) { toast('请填写笔记标题', 'err'); return; }
          // 未动过画板时保留原手写图，避免异步加载图片时把已有内容覆盖掉
          var sketch = n.sketch || '';
          try { if (pad.touched()) sketch = pad.cleared() ? '' : pad.data(); } catch (e) { }
          var obj = {
            id: n.id || uid(), title: title, category: $('#ntCat', root).value,
            tags: $('#ntTags', root).value.split(/[,，]/).map(function (x) { return x.trim(); }).filter(Boolean),
            content: $('#ntContent', root).value, sketch: sketch,
            createdAt: n.createdAt || today(), updatedAt: today(),
            mastery: n.mastery || 'learning', level: n.level || 0,
            nextReviewAt: n.nextReviewAt || today(), lastReviewedAt: n.lastReviewedAt || '', archived: false
          };
          if (note) { var i = state.notes.findIndex(function (x) { return x.id === note.id; }); if (i >= 0) state.notes[i] = obj; }
          else state.notes.unshift(obj);
          scheduleSave(); closeModal(); render(); toast('笔记已保存', 'ok');
        });
      }
    });
  }
  function noteDetail(note) {
    openModal({
      title: note.title, wide: true,
      body: '<div class="row" style="margin-bottom:14px">' +
          '<span class="pill pill-soft">' + esc(note.category || '笔记') + '</span>' +
          (isDue(note) ? '<span class="pill pill-red">🔴 今天待复习</span>' : '<span class="pill pill-green">下次复习 ' + fmtDate(note.nextReviewAt) + '</span>') +
          '<span class="tiny muted">更新于 ' + fmtDate(note.updatedAt) + '</span></div>' +
        (note.tags && note.tags.length ? '<div class="row" style="gap:6px;margin-bottom:12px">' + note.tags.map(function (t) { return '<span class="tag-chip">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        (note.sketch ? '<img class="note-thumb" style="max-height:320px" src="' + esc(note.sketch) + '" alt="手写笔记" />' : '') +
        '<div class="note-detail-body">' + esc(note.content || '（这条笔记还没有正文）') + '</div>',
      foot: '<button class="btn btn-danger" data-act="del-note" data-id="' + note.id + '">删除</button>' +
            '<div class="spacer"></div>' +
            '<button class="btn btn-soft" data-act="master" data-id="' + note.id + '">标记掌握</button>' +
            '<button class="btn btn-ghost" data-act="edit-note" data-id="' + note.id + '">✎ 编辑</button>' +
            '<button class="btn btn-primary" data-act="close-modal">完成</button>'
    });
  }

  /* ---------------- 14. 默写 / 朗读 ---------------- */
  function dictation() {
    var pool = state.points.filter(function (p) { return !p.archived && p.en && p.cn; });
    if (!pool.length) { toast('还没有可默写的单词', 'err'); return; }
    var qs = pool.slice().sort(function () { return Math.random() - .5; }).slice(0, Math.min(5, pool.length));
    var idx = 0, right = 0, answered = false;
    openModal({
      title: '✍️ 默写今日单词',
      body: '<div id="dictBody"></div>',
      foot: '<button class="btn btn-ghost" data-act="close-modal">结束</button>' +
            '<button class="btn btn-primary" id="dictNext">下一题</button>',
      onMount: function (root) {
        function show() {
          var q = qs[idx];
          $('#dictBody', root).innerHTML = '<div class="tiny muted">第 ' + (idx + 1) + ' / ' + qs.length + ' 题 · 已答对 ' + right + ' 题</div>' +
            '<div class="progress" style="margin:10px 0 20px"><i style="width:' + Math.round(idx / qs.length * 100) + '%"></i></div>' +
            '<div style="font-size:20px;font-weight:700;margin-bottom:6px">' + esc(q.cn) + '</div>' +
            (q.phonetic ? '<div class="en muted" style="margin-bottom:16px">' + esc(q.phonetic) + '</div>' : '') +
            '<input class="quiz-input" id="dictInput" placeholder="写出英文单词或句子" autocomplete="off" />' +
            '<div id="dictFeedback" style="margin-top:14px"></div>';
          answered = false;
          var inp = $('#dictInput', root);
          inp.focus();
          inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#dictNext', root).click(); });
        }
        function next() {
          var q = qs[idx];
          if (!answered) {
            var val = ($('#dictInput', root).value || '').trim();
            var ok = strip(val) === strip(q.en);
            if (ok) right++;
            gradePoint(q.id, ok, val, '默写：' + q.cn);
            $('#dictFeedback', root).innerHTML = '<div class="quiz-answer ' + (ok ? '' : 'wrong') + '">' +
              (ok ? '✓ 正确！' : '✗ 正确答案：<b>' + esc(q.en) + '</b>') +
              (q.example ? '<br/><span class="small">' + esc(q.example) + '</span>' : '') + '</div>';
            $('#dictNext', root).textContent = '下一题 →';
            answered = true;
            return;
          }
          idx++;
          if (idx >= qs.length) {
            $('#dictBody', root).innerHTML = '<div class="empty"><div class="empty-ico">🎉</div><h3>默写完成！</h3>' +
              '<p>答对 ' + right + ' / ' + qs.length + ' 题。答错的已自动放进错题本。</p></div>';
            $('#dictNext', root).textContent = '完成';
            $('#dictNext', root).onclick = closeModal;
            return;
          }
          $('#dictNext', root).textContent = '提交答案';
          show();
        }
        $('#dictNext', root).textContent = '提交答案';
        $('#dictNext', root).addEventListener('click', next);
        show();
      }
    });
  }
  function readGroup() {
    var pts = homeGroup().filter(function (p) { return p.en; }).slice(0, 12);
    if (!pts.length) { toast('这一组没有可朗读的内容', 'err'); return; }
    toast('开始朗读本组，共 ' + pts.length + ' 条', 'ok');
    var i = 0;
    function step() {
      if (i >= pts.length) return;
      speak(pts[i].en);
      i++;
      readQueue.push(setTimeout(step, 2300));
    }
    step();
  }

  /* ---------------- 15. 导入导出 / 空间码 ---------------- */
  function exportData() {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '英语学习台备份-' + today() + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('备份已导出', 'ok');
  }
  function importData() {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.json,application/json';
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var d = JSON.parse(reader.result);
          if (!d || !Array.isArray(d.books) || !Array.isArray(d.notes) || !Array.isArray(d.points)) throw new Error('格式不对');
          confirmBox('导入备份', '导入会<b>覆盖当前空间的全部内容</b>，确定继续吗？<br/>建议先导出一份当前数据留底。', '确认导入', function () {
            state = normalize(d);
            scheduleSave(); render(); toast('导入成功', 'ok');
          });
        } catch (e) { toast('文件不是有效的备份', 'err'); }
      };
      reader.readAsText(f);
    });
    inp.click();
  }
  /* ============================================================
     14Z. 预置教材注入：新概念 1（144 课）+ 新概念 2（96 课）
     只补齐空缺课号；用户自己录入/编辑过的课文一律保留。
     ============================================================ */
  function injectCurriculum(d) {
    if (!LES || !CUR.words.length) return d;
    if (Number(d.curriculumVersion) >= CURRICULUM_VERSION) return d;
    var built = LES.build();
    var t = today();

    function ensureBook(re, title, total, colorIdx, sub) {
      var b = d.books.find(function (x) { return re.test(String(x.title || '')); });
      if (!b) {
        b = { id: uid(), title: title, subtitle: sub, color: BOOK_COLORS[colorIdx],
          createdAt: t, totalLessons: total, learnedNos: [], lessons: [] };
        d.books.push(b);
      }
      return b;
    }
    var b1 = ensureBook(/新概念.*(第一册|一册|第1册|1册|First)/i, '新概念英语 第一册',
      NCE1_TOTAL, 0, '共 144 课 · 已预置双语课文');
    var b2 = ensureBook(/新概念.*(第二册|二册|第2册|2册|Second)/i, '新概念英语 第二册',
      NCE2_TOTAL, 1, '共 96 课 · 已预置双语课文');

    function fill(b, metas, bookNo, total) {
      b.totalLessons = total;
      b.curriculumPreset = true;
      if (!Array.isArray(b.lessons)) b.lessons = [];
      var map = {};
      b.lessons.forEach(function (l) { map[String(l.no)] = l; });
      metas.forEach(function (m) {
        var no = String(m.no);
        var ws = CUR.words.filter(function (w) {
          return w.book === bookNo && String(w.lesson) === no;
        }).slice(0, 8).map(function (w) {
          return { en: w.en, phonetic: w.ipa, cn: w.cn, example: w.example };
        });
        var old = map[no];
        var isOldDemo = old && /示例课文，仅用于演示/.test(String(old.note || ''));
        if (!old || isOldDemo) {
          var obj = {
            id: (old && old.id) || uid(), no: no, title: m.title, cnTitle: m.cnTitle,
            content: m.content, translation: m.translation,
            note: '教学示例课文：按本课主题编写，非教材原文。可在「编辑」中替换为你手上的教材内容。',
            words: ws, patternId: m.patternId, scene: m.scene, isDrill: !!m.isDrill,
            builtin: true, createdAt: t
          };
          if (isOldDemo) b.lessons[b.lessons.indexOf(old)] = obj;
          else b.lessons.push(obj);
        } else {
          // 用户自建课文：只补元信息，绝不动正文
          if (!old.cnTitle) old.cnTitle = m.cnTitle;
          if (!old.patternId) old.patternId = m.patternId;
          if (!old.scene) old.scene = m.scene;
          if (!(old.words || []).length && ws.length) old.words = ws;
        }
      });
      b.lessons.sort(function (a, c) { return (parseInt(a.no, 10) || 0) - (parseInt(c.no, 10) || 0); });
    }
    fill(b1, built.nce1, 1, NCE1_TOTAL);
    fill(b2, built.nce2, 2, NCE2_TOTAL);
    d.curriculumVersion = CURRICULUM_VERSION;
    return d;
  }

  function normalize(d) {
    var base = seedState();
    d.settings = Object.assign({}, base.settings, d.settings || {});
    ['books', 'points', 'notes', 'mistakes', 'reviewLog', 'shadowRecent', 'coachLog'].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = []; });
    d.version = 6; d.todayReview = d.todayReview || null; d.lastDailyDate = d.lastDailyDate || '';
    d.wordProgress = (d.wordProgress && typeof d.wordProgress === 'object') ? d.wordProgress : {};
    d.quizSession = d.quizSession || null;
    d.shadowCustom = (d.shadowCustom && typeof d.shadowCustom === 'object') ? d.shadowCustom : null;
    // 陪练台：对话记录限 40 条，避免 payload 膨胀
    if (d.coachLog.length > 40) d.coachLog = d.coachLog.slice(-40);
    if (!d.coachStats || typeof d.coachStats !== 'object') d.coachStats = { turns: 0, sentences: 0, drills: 0 };
    if (!d.settings.coachMode) d.settings.coachMode = 'chat';
    if (!Number.isFinite(Number(d.settings.dailyWordCount))) d.settings.dailyWordCount = 30;
    d.settings.dailyWordCount = Math.max(5, Math.min(100, Number(d.settings.dailyWordCount) || 30));
    d.streak = d.streak || 1;
    d.shadowStats = (d.shadowStats && typeof d.shadowStats === 'object') ? d.shadowStats : { days: {}, totalLines: 0, rounds: 0 };
    if (!d.shadowStats.days || typeof d.shadowStats.days !== 'object') d.shadowStats.days = {};
    d.notes.forEach(function (n) {
      if (!n.id) n.id = uid();
      // 我的知识库：兼容旧笔记，补齐上传图片 / 索引字段
      if (!Array.isArray(n.images)) n.images = [];
      if (!Array.isArray(n.indexKeys)) n.indexKeys = [];
      if (typeof n.transcript !== 'string') n.transcript = '';
      n.pinned = !!n.pinned; n.archived = !!n.archived;
    });
    d.points.forEach(function (p) { if (!p.id) p.id = uid(); });
    d.books.forEach(function (b) {
      if (!b.id) b.id = uid();
      if (!Array.isArray(b.lessons)) b.lessons = [];
      if (!Array.isArray(b.learnedNos)) b.learnedNos = [];
      // 旧空间升级：《新概念英语 第一册》自动补齐 144 课索引
      if (!b.totalLessons && /新概念英语/.test(String(b.title || '')) && /第一册|一册|第1册|1册/.test(String(b.title || ''))) {
        b.totalLessons = NCE1_TOTAL;
        b.subtitle = '共 144 课 · 按课号学习与复习';
      }
      b.lessons.forEach(function (l) { if (!l.id) l.id = uid(); });
    });
    // 旧版「口语练习」文字题升级为影子跟读题
    if (d.todayReview && Array.isArray(d.todayReview.items)) {
      d.todayReview.items.forEach(function (q) {
        if (q.type === 'oral') {
          q.type = 'shadow'; q.label = '🎧 影子跟读';
          var p = d.points.concat(d.notes).find(function (x) { return x.id === q.pointId; }) || {};
          var ex = String(p.example || '').replace(/[\u4e00-\u9fff]/g, ' ').replace(/\s+/g, ' ').trim();
          q.shadowText = (ex.length > 6 ? ex : String(p.en || p.title || 'Listen and repeat after me.')).slice(0, 180);
          if (!/[.!?]$/.test(q.shadowText)) q.shadowText += '.';
          q.question = '<div class="sh-mini-quote en">「' + esc(q.shadowText) + '」</div>' +
            '<div class="small muted">听一句 → 原声一停就立刻跟着念 → 录下来对比。开口就算完成，不考拼写。</div>';
          q.mode = 'reveal';
        }
      });
    }
    injectCurriculum(d);
    return d;
  }

  /* ============================================================
     15A. 批量录入课文 / 批量标记已学
     ============================================================ */
  function parseBulkLessons(text) {
    var out = [], cur = null;
    String(text || '').split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim();
      var m = line.match(/^#\s*([0-9A-Za-z]+)\s*[.、:：]?\s*(.*)$/);
      if (m) {
        cur = { no: m[1], title: m[2].trim() || ('Lesson ' + m[1]), content: [], translation: [] };
        out.push(cur); return;
      }
      if (!cur || !line) return;
      if (/^\/\//.test(line)) { cur.translation.push(line.replace(/^\/\/\s*/, '')); return; }
      if (/[\u4e00-\u9fff]/.test(line) && !/[A-Za-z]/.test(line)) { cur.translation.push(line); return; }
      cur.content.push(line);
    });
    return out.filter(function (x) { return x.content.length; });
  }
  function bulkLessonForm() {
    var b = currentBook(); if (!b) return;
    openModal({
      title: '批量粘贴课文 · ' + b.title, wide: true,
      body: '<div class="tip-card">一次可以录入多课。每一课用 <b>#课号 标题</b> 开头，下面每行写一句英文；' +
        '<b>//</b> 开头的行（或纯中文行）会当作中文译文。已存在的课会更新正文，不会重复创建。</div>' +
        '<label class="field"><span>课文文本</span><textarea id="blText" style="min-height:250px;font-family:var(--font-en)" placeholder="#1 Excuse me!&#10;Excuse me!&#10;Yes?&#10;//对不起！&#10;//什么事？&#10;&#10;#3 Sorry, sir.&#10;My coat and my umbrella please."></textarea></label>' +
        '<div class="row"><button type="button" class="btn btn-ghost btn-sm" id="blDemo">填入格式示例</button>' +
        '<span class="tiny muted">教材原文请按你手上的书录入；本工具只做切分，不预置任何教材内容。</span></div>',
      foot: '<button class="btn btn-ghost" data-act="close-modal">取消</button><button class="btn btn-primary" id="blSave">批量保存</button>',
      onMount: function (root) {
        $('#blDemo', root).addEventListener('click', function () {
          $('#blText', root).value = '#1 Excuse me!\nExcuse me!\nYes?\nIs this your handbag?\n//对不起！\n//什么事？\n//这是您的手提包吗？\n\n#3 Sorry, sir.\nMy coat and my umbrella please.\nHere is my ticket.\n//请把我的大衣和伞拿给我。\n//这是我的牌子。';
          toast('已填入示例，改成你教材里的原文即可', 'ok');
        });
        $('#blSave', root).addEventListener('click', function () {
          var arr = parseBulkLessons($('#blText', root).value);
          if (!arr.length) { toast('没识别到课文，请检查「#课号 标题」格式', 'err'); return; }
          var added = 0, updated = 0;
          b.lessons = b.lessons || [];
          arr.forEach(function (x) {
            var l = lessonByNo(b, x.no);
            if (l) {
              l.content = x.content.join('\n');
              if (x.title.indexOf('Lesson ') !== 0) l.title = x.title;
              if (x.translation.length) l.translation = x.translation.join('\n');
              updated++;
            } else {
              b.lessons.push({ id: uid(), no: x.no, title: x.title, content: x.content.join('\n'),
                translation: x.translation.join('\n'), note: '', words: [], createdAt: today() });
              added++;
            }
          });
          scheduleSave(); closeModal(); render();
          toast('已新增 ' + added + ' 课、更新 ' + updated + ' 课', 'ok');
        });
      }
    });
  }
  function markLearnedForm() {
    var b = currentBook(); if (!b) return;
    var total = Number(b.totalLessons) || 144;
    openModal({
      title: '批量标记已学 · ' + b.title,
      body: '<div class="tip-card">第一册快学完了，可以把学过的课一次性标绿，之后按课号复习、跟读。' +
        '这个标记只记录「学过」，不要求先录入课文原文。</div>' +
        '<div class="grid grid-2" style="gap:0 12px">' +
          '<label class="field"><span>从第几课</span><input id="mlFrom" type="number" min="1" max="' + total + '" value="1" /></label>' +
          '<label class="field"><span>到第几课</span><input id="mlTo" type="number" min="1" max="' + total + '" value="' + total + '" /></label></div>' +
        '<div class="row"><button type="button" class="btn btn-ghost btn-sm ml-preset" data-a="1" data-z="' + total + '">全部 ' + total + ' 课</button>' +
          '<button type="button" class="btn btn-ghost btn-sm ml-preset" data-a="1" data-z="' + Math.round(total / 2) + '">前半册</button>' +
          '<button type="button" class="btn btn-ghost btn-sm ml-preset" data-a="' + (Math.round(total / 2) + 1) + '" data-z="' + total + '">后半册</button>' +
          '<span class="tiny muted">当前已学 ' + (b.learnedNos || []).length + ' 课</span></div>',
      foot: '<button class="btn btn-ghost" data-act="close-modal">取消</button>' +
            '<button class="btn btn-ghost" id="mlClear">取消这些课的已学标记</button>' +
            '<button class="btn btn-primary" id="mlSave">标记为已学</button>',
      onMount: function (root) {
        $$('.ml-preset', root).forEach(function (btn) {
          btn.addEventListener('click', function () {
            $('#mlFrom', root).value = btn.dataset.a; $('#mlTo', root).value = btn.dataset.z;
          });
        });
        function apply(on) {
          var from = Math.max(1, Math.min(total, Number($('#mlFrom', root).value) || 1));
          var to = Math.max(1, Math.min(total, Number($('#mlTo', root).value) || total));
          if (to < from) { var tmp = from; from = to; to = tmp; }
          var set = {};
          (b.learnedNos || []).forEach(function (n) { set[String(n)] = true; });
          for (var n = from; n <= to; n++) { if (on) set[String(n)] = true; else delete set[String(n)]; }
          b.learnedNos = Object.keys(set).map(Number).sort(function (x, y) { return x - y; });
          scheduleSave(); closeModal(); render();
          toast('第 ' + from + '–' + to + ' 课已' + (on ? '标为已学' : '取消已学标记'), 'ok');
        }
        $('#mlSave', root).addEventListener('click', function () { apply(true); });
        $('#mlClear', root).addEventListener('click', function () { apply(false); });
      }
    });
  }

  /* ============================================================
     15B. 影子跟读引擎（Shadowing）
     逐句跟读：听一句 → 留白复述 → 下一句；同步影子：原声不停
     录音仅在浏览器本地临时回放，不上传云端
     ============================================================ */
  function splitLines(text) {
    var s = String(text || '').replace(/\r/g, '');
    var arr = s.split(/\n+/).map(function (x) { return x.trim(); })
      .filter(function (x) { return x && /[A-Za-z]/.test(x); });
    if (arr.length <= 1 && s.trim()) {
      var parts = s.match(/[^.!?]+[.!?]*/g) || [];
      arr = parts.map(function (x) { return x.trim(); }).filter(function (x) { return /[A-Za-z]/.test(x); });
    }
    return arr.slice(0, 80);
  }
  function splitTrans(text) {
    return String(text || '').split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 80);
  }
  function shadowTodayLines() {
    var s = state && state.shadowStats && state.shadowStats.days && state.shadowStats.days[today()];
    return s ? (s.lines || 0) : 0;
  }
  function shadowSourceOptions() {
    var opts = [];
    (state.books || []).forEach(function (b) {
      (b.lessons || []).forEach(function (l) {
        if (!splitLines(l.content || '').length) return;
        opts.push({ key: b.id + '::' + l.id, label: b.title + ' · Lesson ' + (l.no || '?') + ' · ' + (l.title || '') });
      });
    });
    return opts;
  }
  function findLessonAnywhere(id) {
    var found = null;
    (state.books || []).some(function (b) {
      var l = (b.lessons || []).find(function (x) { return x.id === id; });
      if (l) { found = { book: b, lesson: l }; return true; }
      return false;
    });
    return found;
  }
  var SH = {
    lines: [], trans: [], idx: 0, mode: 'echo', rate: 0.85, gap: 1,
    loopOne: false, autoRec: false, running: false, token: 0, timer: null,
    rec: null, recChunks: [], recStream: null, audioUrl: '',
    sourceLabel: '', lessonKey: '', pendingKey: '', showTrans: false
  };
  function shLoadLesson(key) {
    var parts = String(key || '').split('::');
    var b = (state.books || []).find(function (x) { return x.id === parts[0]; });
    var l = b && (b.lessons || []).find(function (x) { return x.id === parts[1]; });
    if (!l) return false;
    SH.lines = splitLines(l.content || '');
    SH.trans = splitTrans(l.translation || '');
    SH.sourceLabel = b.title + ' · Lesson ' + (l.no || '?') + ' · ' + (l.title || '');
    SH.lessonKey = key; SH.idx = 0;
    state.shadowRecent = [{ key: key, label: SH.sourceLabel, at: today() }]
      .concat((state.shadowRecent || []).filter(function (r) { return r.key !== key; })).slice(0, 6);
    return true;
  }
  function shLoadCustom(text) {
    SH.lines = splitLines(text); SH.trans = [];
    SH.sourceLabel = '我粘贴的练习文本'; SH.lessonKey = 'custom'; SH.idx = 0;
  }
  function shLoadDefault() {
    if (SH.pendingKey) { var k = SH.pendingKey; SH.pendingKey = ''; if (shLoadLesson(k)) return; }
    // 今天生成过的「一段话跟读」刷新后仍可直接续练
    var sc = state.shadowCustom;
    if (sc && Array.isArray(sc.lines) && sc.lines.length && sc.at === today()) {
      SH.lines = sc.lines.slice(); SH.trans = (sc.trans || []).slice();
      SH.sourceLabel = sc.label || '我的一段话'; SH.lessonKey = 'para'; SH.idx = 0;
      SH.showTrans = SH.trans.some(function (x) { return !!x; });
      return;
    }
    var r = (state.shadowRecent || [])[0];
    if (r && shLoadLesson(r.key)) return;
    var opts = shadowSourceOptions();
    if (opts.length) shLoadLesson(opts[0].key);
  }
  function shSetStatus(text, kind) {
    var el = $('#shStatus'); if (!el) return;
    el.textContent = text; el.className = 'sh-status ' + (kind || 'idle');
  }
  function shPaint() {
    var num = $('#shCurNum');
    if (num) num.textContent = SH.lines.length ? (SH.idx + 1) + ' / ' + SH.lines.length : '0 / 0';
    var cur = $('#shCurText'); if (cur) cur.textContent = SH.lines[SH.idx] || '—';
    var pb = $('#shProgressBar');
    if (pb) pb.style.width = (SH.lines.length ? Math.round(SH.idx / SH.lines.length * 100) : 0) + '%';
    $$('.sh-line').forEach(function (el, i) {
      el.classList.toggle('cur', i === SH.idx);
      el.classList.toggle('past', i < SH.idx);
    });
    var active = $('.sh-line.cur'), box = $('#shLines');
    if (active && box) {
      var top = active.offsetTop;
      if (top < box.scrollTop || top + active.offsetHeight > box.scrollTop + box.clientHeight) {
        box.scrollTop = Math.max(0, top - 24);
      }
    }
  }
  function shCountDown(ms, barId) {
    var bar = $('#' + (barId || 'shGapBar')); if (!bar) return;
    bar.style.transition = 'none'; bar.style.width = '100%';
    void bar.offsetWidth;
    bar.style.transition = 'width ' + ms + 'ms linear';
    bar.style.width = '0%';
  }
  function shCancel() {
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { }
  }
  function shSpeak(text, rate, done) {
    var my = ++SH.token, finished = false, guard = null;
    function finish() {
      if (finished) return; finished = true;
      if (guard) clearTimeout(guard);
      if (my === SH.token && SH.running) done();
    }
    shCancel();
    if (!('speechSynthesis' in window)) { guard = setTimeout(finish, 700); return; }
    try {
      var u = new SpeechSynthesisUtterance(String(text));
      applyUkVoice(u, Number(rate) || 0.85);
      u.onend = finish; u.onerror = finish;
      var est = Math.max(1300, Math.min(14000, String(text).length * 80 / (Number(rate) || 0.85) + 600));
      guard = setTimeout(finish, est * 1.9);   // 某些浏览器不触发 onend 时的兜底
      window.speechSynthesis.speak(u);
    } catch (e) { guard = setTimeout(finish, 500); }
  }
  function shBump() {
    if (!state.shadowStats) state.shadowStats = { days: {}, totalLines: 0, rounds: 0 };
    var s = state.shadowStats;
    if (!s.days) s.days = {};
    var d = s.days[today()] || (s.days[today()] = { lines: 0, rounds: 0 });
    d.lines++; s.totalLines = (s.totalLines || 0) + 1;
  }
  function shRecMime() {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
    return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg']
      .filter(function (m) { return MediaRecorder.isTypeSupported(m); })[0] || '';
  }
  async function shStartRecord() {
    if (SH.rec) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      shSetStatus('这个浏览器不支持录音，直接开口跟读一样有效', 'warn'); return;
    }
    try {
      var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      var mime = shRecMime();
      var rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      SH.recChunks = []; SH.recStream = stream; SH.rec = rec;
      rec.ondataavailable = function (e) { if (e.data && e.data.size) SH.recChunks.push(e.data); };
      rec.onstop = function () {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { }
        if (SH.recChunks.length) {
          if (SH.audioUrl) URL.revokeObjectURL(SH.audioUrl);
          SH.audioUrl = URL.createObjectURL(new Blob(SH.recChunks, { type: mime || 'audio/webm' }));
          var b = $('#shPlayMine'); if (b) b.disabled = false;
        }
      };
      rec.start();
      shSetStatus('🎙 正在录你的声音…', 'rec');
    } catch (e) {
      shSetStatus('麦克风没打开（可在浏览器地址栏允许），直接开口跟读也有效', 'warn');
    }
  }
  function shStopRecord() {
    if (!SH.rec) return;
    try { if (SH.rec.state !== 'inactive') SH.rec.stop(); } catch (e) { }
    SH.rec = null;
  }
  function shPlayMine() {
    if (!SH.audioUrl) { toast('先录一遍自己的声音吧', 'err'); return; }
    try { new Audio(SH.audioUrl).play(); } catch (e) { toast('回放失败', 'err'); }
  }
  function shPlayCurrent() {
    if (!SH.running || !SH.lines.length) return;
    if (SH.idx >= SH.lines.length) { shFinish(); return; }
    shPaint();
    var line = SH.lines[SH.idx];
    shSetStatus('🔊 仔细听原声（第 ' + (SH.idx + 1) + ' 句）', 'listen');
    shSpeak(line, SH.rate, function () {
      if (!SH.running) return;
      if (SH.mode === 'sync') { shBump(); SH.idx++; shPlayCurrent(); return; }
      var wait = Math.round(Math.max(1500, Math.min(9000, line.length * 90 / SH.rate)) * SH.gap);
      shSetStatus('🗣 现在跟读！立刻重复这一句', 'repeat');
      shCountDown(wait);
      if (SH.autoRec) shStartRecord();
      SH.timer = setTimeout(function () {
        if (SH.autoRec) shStopRecord();
        if (!SH.running) return;
        shBump();
        if (SH.loopOne) { shPlayCurrent(); return; }
        SH.idx++; shPlayCurrent();
      }, wait);
    });
  }
  function shResume() {
    if (!SH.lines.length) { toast('先选一篇课文或粘贴要跟读的英文', 'err'); return; }
    SH.running = true;
    SH.rate = Number(state.settings.shadowRate) || SH.rate;
    SH.gap = Number(state.settings.shadowGap) || SH.gap;
    var btn = $('#shStartBtn'); if (btn) btn.textContent = '⏸ 暂停';
    shPlayCurrent();
  }
  function shPause() {
    SH.running = false; SH.token++; clearTimeout(SH.timer);
    shCancel(); shStopRecord();
    shSetStatus('⏸ 已暂停，点「继续」从这一句重新开始', 'paused');
    var btn = $('#shStartBtn'); if (btn) btn.textContent = '▶ 继续跟读';
  }
  function shStop(quiet) {
    SH.running = false; SH.token++; clearTimeout(SH.timer);
    shCancel(); shStopRecord();
    var btn = $('#shStartBtn'); if (btn) btn.textContent = '▶ 开始跟读';
    var gap = $('#shGapBar'); if (gap) { gap.style.transition = 'none'; gap.style.width = '0%'; }
    if (!quiet) shSetStatus('已停止。点「▶ 开始跟读」随时再来一遍', 'idle');
  }
  function shFinish() {
    SH.running = false; shCancel(); shStopRecord();
    if (!state.shadowStats) state.shadowStats = { days: {}, totalLines: 0, rounds: 0 };
    if (!state.shadowStats.days) state.shadowStats.days = {};
    var d = state.shadowStats.days[today()] || (state.shadowStats.days[today()] = { lines: 0, rounds: 0 });
    d.rounds++; state.shadowStats.rounds = (state.shadowStats.rounds || 0) + 1;
    SH.idx = 0;
    var btn = $('#shStartBtn'); if (btn) btn.textContent = '▶ 再来一轮';
    shSetStatus('🎉 这一轮完成！共 ' + SH.lines.length + ' 句，可以再练一轮或换一课', 'done');
    var gap = $('#shGapBar'); if (gap) { gap.style.transition = 'none'; gap.style.width = '0%'; }
    var st = $('#shTodayLines'); if (st) st.textContent = shadowTodayLines();
    scheduleSave(); toast('🎉 本轮影子跟读完成', 'ok');
  }
  function shGoto(idx) {
    if (!SH.lines.length) return;
    SH.idx = Math.max(0, Math.min(SH.lines.length - 1, idx));
    SH.token++; clearTimeout(SH.timer); shCancel(); shStopRecord();
    shPaint();
    if (SH.running) shPlayCurrent();
    else shSetStatus('已跳到第 ' + (SH.idx + 1) + ' 句，点「▶ 开始跟读」从这里开始', 'idle');
  }

  /* ---------------- 渲染：影子跟读页 ---------------- */
  function renderShadow() {
    if (!SH.lines.length) shLoadDefault();
    var opts = shadowSourceOptions();
    var selectHtml = '<option value="">— 选一篇已录入原文的课文 —</option>' + opts.map(function (o) {
      return '<option value="' + esc(o.key) + '" ' + (o.key === SH.lessonKey ? 'selected' : '') + '>' + esc(o.label) + '</option>';
    }).join('');
    var recent = (state.shadowRecent || []).slice(0, 4);

    var hero = '<div class="coach-entry card">' +
      '<div><h2>🎧 经典影子跟读</h2><p>听一句、跟一句，练语速和语调。想实时对话、读错了给提示，用 <b>AI 口语陪练</b>。</p></div>' +
      '<button class="btn btn-primary btn-sm" data-act="nav" data-page="coach">🗣 去 AI 陪练</button></div>';

    var stats = '<div class="tiny muted" style="margin:10px 0 14px">今日 <b id="shTodayLines">' + shadowTodayLines() + '</b> 句 · 累计 ' +
      ((state.shadowStats && state.shadowStats.totalLines) || 0) + ' 句 · 完成 ' +
      ((state.shadowStats && state.shadowStats.rounds) || 0) + ' 轮</div>';

    var source = '<details class="sh-fold"><summary>① 换跟读材料 <span class="tiny muted">' + esc(SH.sourceLabel) + '</span></summary>' +
      '<div class="card source-card">' +
        '<label class="field"><span>我的课文（' + opts.length + ' 篇有原文）</span><select id="shLesson">' + selectHtml + '</select></label>' +
        '<div class="row"><button class="btn btn-primary btn-sm" data-act="sh-load">载入这篇课文</button>' +
        '<button class="btn btn-ghost btn-sm" data-act="nav" data-page="books">去课文页录入更多</button></div>' +
        (recent.length ? '<div class="row" style="gap:7px;margin-top:12px"><span class="tiny muted">最近练过：</span>' +
          recent.map(function (r) { return '<button class="cat-chip" data-act="sh-recent" data-key="' + esc(r.key) + '">🕘 ' + esc(String(r.label).slice(0, 26)) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="tiny muted" style="margin:16px 0 7px">或者粘贴任意英文（一行一句）：</div>' +
        '<textarea id="shCustom" class="input" style="min-height:82px;width:100%" placeholder="Good morning.&#10;How are you today?&#10;I am fine, thank you."></textarea>' +
        '<div class="row" style="margin-top:8px"><button class="btn btn-soft btn-sm" data-act="sh-custom">载入这段文字</button></div>' +
      '</div></details>';

    var control = '';
    if (SH.lines.length) {
      var rates = [0.6, 0.75, 0.85, 1, 1.15].map(function (r) {
        return '<option value="' + r + '" ' + (Number(state.settings.shadowRate || SH.rate) === r ? 'selected' : '') + '>' + r + '× ' + (r < 0.8 ? '（慢速）' : r === 1 ? '（原速）' : r > 1 ? '（快）' : '') + '</option>';
      }).join('');
      var gaps = [0.8, 1, 1.3, 1.6, 2].map(function (g) {
        return '<option value="' + g + '" ' + (Number(state.settings.shadowGap || SH.gap) === g ? 'selected' : '') + '>' + g + '× ' + (g >= 1.6 ? '（留白更长）' : '') + '</option>';
      }).join('');
      control = '<div class="card sh-panel">' +
          '<div class="sh-status idle" id="shStatus">点「▶ 开始跟读」开始，建议戴耳机</div>' +
          '<div class="sh-cur"><span class="sh-cur-num" id="shCurNum">1 / ' + SH.lines.length + '</span>' +
            '<div class="sh-cur-text en" id="shCurText">' + esc(SH.lines[SH.idx] || '') + '</div></div>' +
          '<div class="progress" style="margin-bottom:7px"><i id="shProgressBar" style="width:0%"></i></div>' +
          '<div class="sh-gapbar"><i id="shGapBar" style="width:0%"></i></div>' +
          '<div class="row sh-controls">' +
            '<button class="btn btn-primary btn-lg" id="shStartBtn" data-act="sh-toggle">▶ 开始跟读</button>' +
            '<button class="btn btn-ghost btn-sm" data-act="sh-prev">⏮ 上一句</button>' +
            '<button class="btn btn-ghost btn-sm" data-act="sh-next">⏭ 下一句</button>' +
            '<button class="btn btn-ghost btn-sm" data-act="sh-stop">⏹ 停止</button>' +
          '</div>' +
          '<details class="sh-fold"><summary>更多设置与录音</summary>' +
          '<div class="row sh-opts">' +
            '<label class="sh-opt"><span>模式</span><select id="shMode" class="input">' +
              '<option value="echo" ' + (SH.mode === 'echo' ? 'selected' : '') + '>逐句跟读（初学推荐）</option>' +
              '<option value="sync" ' + (SH.mode === 'sync' ? 'selected' : '') + '>同步影子（原声不停）</option></select></label>' +
            '<label class="sh-opt"><span>语速</span><select id="shRate" class="input">' + rates + '</select></label>' +
            '<label class="sh-opt"><span>跟读留白</span><select id="shGap" class="input">' + gaps + '</select></label>' +
            '<label class="sh-check"><input type="checkbox" id="shAutoRec" ' + (SH.autoRec ? 'checked' : '') + ' /> 自动录音</label>' +
            '<label class="sh-check"><input type="checkbox" id="shLoop" ' + (SH.loopOne ? 'checked' : '') + ' /> 单句循环</label>' +
          '</div>' +
          '<div class="row" style="margin-top:10px">' +
            '<button class="btn btn-soft btn-sm" data-act="sh-rec">🎙 录我的一遍</button>' +
            '<button class="btn btn-ghost btn-sm" id="shPlayMine" data-act="sh-play-mine" ' + (SH.audioUrl ? '' : 'disabled') + '>▶ 听我的发音</button>' +
            '<button class="btn btn-ghost btn-sm" data-act="sh-listen-cur">🔊 只听本句</button>' +
            '<button class="btn btn-ghost btn-sm" data-act="sh-repeat">🔁 重听本句</button>' +
          '</div>' +
          '<div class="tiny muted" style="margin-top:8px">录音只在本机临时播放，不上传云端；不授权麦克风也能正常跟读。</div>' +
          '</details></div>' +
        '<div class="sh-lines card" id="shLines">' + SH.lines.map(function (s, i) {
          return '<div class="sh-line ' + (i === SH.idx ? 'cur' : '') + '" data-act="sh-line" data-idx="' + i + '">' +
            '<span class="sh-ln">' + (i + 1) + '</span><span class="sh-en en">' + esc(s) + '</span>' +
            (SH.showTrans && SH.trans[i] ? '<span class="sh-tr">' + esc(SH.trans[i]) + '</span>' : '') + '</div>';
        }).join('') + '</div>' +
        '<div class="row" style="margin-top:10px"><button class="btn btn-ghost btn-sm" data-act="sh-toggle-trans">' +
          (SH.showTrans ? '隐藏' : '显示') + '中文译文</button>' +
          '<span class="tiny muted">点任意句子可从那一句开始</span></div>';
    } else {
      control = emptyHtml('🎧', '还没有可跟读的课文', '去「课文」页点任意一课的「🎧 跟读」，或在上面粘贴一段英文。');
    }

    var para = window.EW_PARA ? window.EW_PARA.render() : '';
    return para + hero + stats + source + control;
  }

  /* ---------------- 每日复习里的迷你跟读播放器 ---------------- */
  var MINI = {};
  function miniSpeak(i) {
    var q = state.todayReview && state.todayReview.items[i]; if (!q) return;
    var text = q.shadowText || q.answer || '';
    var st = $('#qzStatus_' + i);
    if (st) st.textContent = '🔊 正在播放原声…仔细听语速和语调';
    shCountDown(1800, 'qzBar_' + i);
    if (!('speechSynthesis' in window)) { toast('当前浏览器不支持朗读', 'err'); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      applyUkVoice(u, 0.8);
      u.onend = function () {
        if (st) st.textContent = '🗣 现在！立刻跟着念一遍，再点「🎙 录我的一遍」';
        shCountDown(3000, 'qzBar_' + i);
      };
      window.speechSynthesis.speak(u);
    } catch (e) { toast('朗读失败', 'err'); }
  }
  function miniRecord(i) {
    var st = $('#qzStatus_' + i);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      if (st) st.textContent = '这个浏览器不支持录音，直接开口跟读也有效';
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var mime = shRecMime(), chunks = [];
      var rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { }
        if (!chunks.length) return;
        if (MINI[i] && MINI[i].url) URL.revokeObjectURL(MINI[i].url);
        MINI[i] = { url: URL.createObjectURL(new Blob(chunks, { type: mime || 'audio/webm' })) };
        var b = $('#qzPlay_' + i); if (b) b.disabled = false;
        if (st) st.textContent = '✅ 录好了！点「▶ 听我的」对比，再点「✓ 我读过了」';
      };
      rec.start();
      if (st) st.textContent = '🎙 正在录 4 秒…请现在开口跟读';
      shCountDown(4000, 'qzBar_' + i);
      setTimeout(function () { try { if (rec.state !== 'inactive') rec.stop(); } catch (e) { } }, 4000);
    }).catch(function () {
      if (st) st.textContent = '麦克风没授权，直接开口跟读也有效（可在浏览器地址栏允许）';
      toast('没能打开麦克风，可直接跟读', 'err');
    });
  }
  function miniPlay(i) {
    if (!MINI[i] || !MINI[i].url) { toast('先点「录我的一遍」', 'err'); return; }
    try { new Audio(MINI[i].url).play(); } catch (e) { toast('回放失败', 'err'); }
  }

  /* ---------------- 16. 事件委托 ---------------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.dataset.act, id = el.dataset.id;
    e.stopPropagation();

    // 陪练台 / 我的知识库 / 段落跟读各自处理自己的动作，避免主逻辑继续膨胀
    if (/^(coach|drill)-/.test(act) && window.EW_COACH && window.EW_COACH.onClick(act, el)) return;
    if (window.EW_KB && window.EW_KB.onClick(act, el)) return;
    if (window.EW_PARA && window.EW_PARA.onClick(act, el)) return;

    switch (act) {
      case 'close-modal': closeModal(); break;
      case 'close-sidebar': closeSidebar(); break;
      case 'nav': {
        if (SH.running) shStop(true);
        navigate(el.dataset.page, undefined); break;
      }
      /* --- 词汇学习 --- */
      case 'word-open': {
        var wo = findWord(id); if (wo) wordOpen(wo); break;
      }
      case 'word-status': {
        var ws = findWord(id);
        if (ws) {
          setWordStatus(ws, el.dataset.v);
          closeModal(); render();
          toast(el.dataset.v === 'known' ? '已标记掌握，按艾宾浩斯计划进入复习 ✓' : '已标记待复习，明天再来 🔴', 'ok');
        }
        break;
      }
      case 'daily-count': dailyCountForm(); break;
      case 'read-all': readAllWords(dailyWordList()); break;
      case 'read-all-stop': stopReadAll(); break;
      case 'vocab-book': vocabBook = Number(el.dataset.v) || 0; render(); break;
      case 'vocab-scene': vocabScene = el.dataset.v || ''; render(); break;
      case 'vocab-view': vocabView = el.dataset.v || 'today'; render(); break;
      case 'cat-browse': {
        if (el.dataset.kind === 'scene') { vocabScene = el.dataset.v; vocabBook = 0; }
        else { vocabScene = ''; vocabBook = 0; }
        vocabView = 'today'; navigate('vocab'); break;
      }
      case 'cat-quiz': startCategoryQuiz(el.dataset.kind, el.dataset.v); break;
      /* --- 语法 / 句型 --- */
      case 'grammar-cat': grammarCat = el.dataset.v || ''; render(); break;
      /* --- 习题练习 --- */
      case 'quiz-type': quizType = el.dataset.v || 'all'; render(); break;
      case 'quiz-new': newQuizSession(); render(); toast('已生成 8 道练习，答完点「交卷并批改」', 'ok'); break;
      case 'quiz-grade': gradeQuiz(); break;
      case 'quiz-opt': {
        var qo = state.quizSession;
        if (qo && !qo.graded && qo.items[Number(el.dataset.i)]) {
          qo.items[Number(el.dataset.i)].userAnswer = Number(el.dataset.v);
          scheduleSave(); render();
        }
        break;
      }
      /* --- 全局搜索 --- */
      case 'search-kw': searchKw = el.dataset.v; render(); break;
      case 'search-jump': navigate(el.dataset.v); break;
      /* --- 144 课索引 --- */
      case 'cell': {
        var bc = currentBook(); if (!bc) break;
        var nCell = Number(el.dataset.no);
        var lc = lessonByNo(bc, nCell);
        if (lc) lessonDetail(lc);
        else lessonForm(null, nCell);
        break;
      }
      case 'jump-lesson': {
        var bj = currentBook(); if (!bj) break;
        var jv = ($('#lsJump') || {}).value || '';
        var jn = parseInt(String(jv).replace(/[^0-9]/g, ''), 10);
        if (!jn) { toast('先填一个课号，例如 72', 'err'); break; }
        var lj = lessonByNo(bj, jn);
        if (lj) lessonDetail(lj); else lessonForm(null, jn);
        break;
      }
      case 'bulk-lesson': bulkLessonForm(); break;
      case 'mark-learned': markLearnedForm(); break;
      case 'shadow-lesson': {
        var hit = findLessonAnywhere(id);
        if (!hit) { toast('没找到这篇课文', 'err'); break; }
        currentBookId = hit.book.id;
        closeModal();
        SH.pendingKey = hit.book.id + '::' + hit.lesson.id;
        SH.lines = []; shStop(true);
        navigate('shadow');
        break;
      }
      /* --- 影子跟读控制台 --- */
      case 'sh-load': {
        var key = ($('#shLesson') || {}).value || '';
        if (!key) { toast('先选一篇课文', 'err'); break; }
        shStop(true);
        if (shLoadLesson(key)) { scheduleSave(); render(); toast('已载入，点「▶ 开始跟读」', 'ok'); }
        else toast('这篇课文没有可跟读的英文原文', 'err');
        break;
      }
      case 'sh-recent': {
        var rk = el.dataset.key || '';
        shStop(true);
        if (shLoadLesson(rk)) { scheduleSave(); render(); }
        else toast('这篇课文已经不在了', 'err');
        break;
      }
      case 'sh-custom': {
        var txt = ($('#shCustom') || {}).value || '';
        if (!splitLines(txt).length) { toast('先粘贴几行英文', 'err'); break; }
        shStop(true); shLoadCustom(txt); render(); toast('已载入自定义文本', 'ok');
        break;
      }
      case 'sh-toggle': SH.running ? shPause() : shResume(); break;
      case 'sh-prev': shGoto(SH.idx - 1); break;
      case 'sh-next': shGoto(SH.idx + 1); break;
      case 'sh-repeat': shGoto(SH.idx); break;
      case 'sh-stop': shStop(false); break;
      case 'sh-rec': {
        if (SH.rec) {
          shStopRecord(); shSetStatus('录好了，点「▶ 听我的发音」和原声对比', 'done');
        } else {
          shStartRecord().then(function () {
            if (!SH.rec) return;
            setTimeout(function () {
              if (SH.rec) { shStopRecord(); shSetStatus('录好了，点「▶ 听我的发音」和原声对比', 'done'); }
            }, 4500);
          });
        }
        break;
      }
      case 'sh-play-mine': shPlayMine(); break;
      case 'sh-listen-cur': {
        if (!SH.lines.length) break;
        shCancel();
        try {
          var su = new SpeechSynthesisUtterance(SH.lines[SH.idx]);
          applyUkVoice(su, SH.rate); window.speechSynthesis.speak(su);
        } catch (e) { toast('朗读失败', 'err'); }
        break;
      }
      case 'sh-toggle-trans': SH.showTrans = !SH.showTrans; render(); break;
      case 'sh-line': shGoto(Number(el.dataset.idx)); break;
      /* --- 复习里的影子跟读题 --- */
      case 'qz-listen': miniSpeak(Number(el.dataset.i)); break;
      case 'qz-rec': miniRecord(Number(el.dataset.i)); break;
      case 'qz-play': miniPlay(Number(el.dataset.i)); break;
      case 'cat-nav': navigate('categories', el.dataset.cat || ''); break;
      case 'home-filter': homeFilter = el.dataset.v; render(); break;
      case 'note-cat': noteCat = el.dataset.v; render(); break;
      case 'speak': speak(el.dataset.text); break;
      case 'master': markMastered(id); render(); break;
      case 'read-group': readGroup(); break;
      case 'dictation': dictation(); break;
      case 'new-point': pointForm(); break;
      case 'new-book': bookForm(null); break;
      case 'edit-book': { var b0 = state.books.find(function (x) { return x.id === id; }); if (b0) bookForm(b0); break; }
      case 'del-book': {
        var b1 = state.books.find(function (x) { return x.id === id; }); if (!b1) break;
        confirmBox('删除书籍', '将删除《<b>' + esc(b1.title) + '</b>》及其全部 ' + (b1.lessons || []).length + ' 篇课文。<br/>此操作不可撤销，建议先导出备份。', '确认删除', function () {
          state.books = state.books.filter(function (x) { return x.id !== id; });
          if (currentBookId === id) currentBookId = '';
          scheduleSave(); render(); toast('已删除', 'ok');
        });
        break;
      }
      case 'open-book': {
        if (el.closest('[data-act="edit-book"]') || el.closest('[data-act="del-book"]')) break;
        currentBookId = id; render(); break;
      }
      case 'new-lesson': lessonForm(null); break;
      case 'edit-lesson': {
        var bk = state.books.find(function (x) { return x.id === currentBookId; });
        var ls = bk && (bk.lessons || []).find(function (x) { return x.id === id; });
        if (ls) { closeModal(); lessonForm(ls); }
        break;
      }
      case 'open-lesson': {
        var bk2 = state.books.find(function (x) { return x.id === currentBookId; });
        var ls2 = bk2 && (bk2.lessons || []).find(function (x) { return x.id === id; });
        if (ls2) lessonDetail(ls2);
        break;
      }
      case 'lesson-to-points': {
        var bk3 = state.books.find(function (x) { return x.id === currentBookId; });
        var ls3 = bk3 && (bk3.lessons || []).find(function (x) { return x.id === id; });
        if (!ls3) break;
        var added = 0;
        (ls3.words || []).forEach(function (w) {
          if (!w.en) return;
          if (state.points.some(function (p) { return strip(p.en) === strip(w.en); })) return;
          state.points.push(mkPoint('单词', w.en, w.phonetic, w.cn, w.example, bk3.title + ' L' + ls3.no, 0));
          added++;
        });
        scheduleSave(); closeModal(); render();
        toast(added ? '已加入 ' + added + ' 个生词到今日学习' : '这些生词已经在你的知识库里了', 'ok');
        break;
      }
      case 'seed-usa': {
        if (state.books.some(function (x) { return x.title.indexOf('走遍美国') >= 0; })) { toast('已经添加过《走遍美国》啦', 'err'); break; }
        var nb = {
          id: uid(), title: '走遍美国', subtitle: 'Family Album, U.S.A. · 按 Episode 学习',
          color: BOOK_COLORS[1], createdAt: today(),
          lessons: [{
            id: uid(), no: 'Ep.1', title: '46 Linden Street',
            content: 'Excuse me. Can you tell me the way to Linden Street?\nSure. Go straight ahead for two blocks, then turn left.\nThank you very much.\nYou\'re welcome.',
            translation: '打扰一下，请问林登街怎么走？\n当然，直走两个街区，然后左转。\n非常感谢。\n不客气。',
            note: '示例课文，仅演示「新增书籍」用法，请按实际教材替换。',
            words: [
              { en: 'excuse me', phonetic: '', cn: '打扰一下', example: 'Excuse me. Can you help me? 打扰一下，能帮我吗？' },
              { en: 'go straight', phonetic: '', cn: '直走', example: 'Go straight ahead. 一直往前走。' },
              { en: 'turn left', phonetic: '', cn: '左转', example: 'Then turn left. 然后左转。' }
            ], createdAt: today()
          }]
        };
        state.books.push(nb); currentBookId = nb.id;
        scheduleSave(); render(); toast('《走遍美国》已添加，可继续新增课文', 'ok');
        break;
      }
      case 'new-note': noteForm(null); break;
      case 'edit-note': { var n0 = state.notes.find(function (x) { return x.id === id; }); if (n0) { closeModal(); noteForm(n0); } break; }
      case 'open-note': { var n1 = state.notes.find(function (x) { return x.id === id; }); if (n1) noteDetail(n1); break; }
      case 'del-note': {
        confirmBox('删除笔记', '这条笔记会被永久删除，无法恢复。确定吗？', '确认删除', function () {
          state.notes = state.notes.filter(function (x) { return x.id !== id; });
          scheduleSave(); render(); toast('已删除', 'ok');
        });
        break;
      }
      case 'review-regen': {
        confirmBox('换一批题', '会重新从知识库抽取知识点并生成新题目，今天的作答进度会重置。', '换一批', function () {
          ensureDailyReview(true); render(); toast('已重新生成', 'ok');
        });
        break;
      }
      case 'ai-question': {
        if (!cloudReady) { toast('云端未连接，暂时无法使用 AI 出题', 'err'); break; }
        el.disabled = true; el.textContent = '✨ 正在出题…';
        aiGenerateQuestions().then(function (n) {
          render();
          toast(n ? 'AI 已生成 ' + n + ' 道笔头练习题（跟读题保留）' : '这批都是影子跟读题，AI 不改写口语练习', 'ok');
        }).catch(function (err) {
          console.warn('[ai] failed', err && err.message);
          var msg = (err && err.message) || '出题失败';
          if (/quota|rate/i.test(String(err && err.code))) msg = '今天的 AI 出题次数用完了，先用现有题目复习吧';
          else if (/auth_/i.test(String(err && err.code))) msg = 'AI 服务暂时不可用，先用现有题目复习吧';
          toast(msg + '（已保留原有题目）', 'err');
          render();
        });
        break;
      }
      case 'quiz-reveal': {
        var q0 = state.todayReview.items[+el.dataset.i];
        q0._reveal = true; render(); break;
      }
      case 'quiz-good': {
        var iGood = +el.dataset.i, qGood = state.todayReview.items[iGood];
        qGood.result = 'ok';
        gradePoint(qGood.pointId, true, '', qGood.question.replace(/<[^>]+>/g, ''));
        finishIfDone(); render(); toast(qGood.type === 'shadow' ? '读得不错 ✓' : '记住啦 ✓', 'ok');
        break;
      }
      case 'quiz-submit': {
        var i1 = +el.dataset.i, q1 = state.todayReview.items[i1];
        var inp = $('#quizInput_' + i1);
        var val = inp ? inp.value.trim() : '';
        if (!val) { toast('先写一个答案吧', 'err'); break; }
        var ok = strip(val) === strip(q1.answer);
        q1.userAnswer = val; q1.result = ok ? 'ok' : 'bad';
        gradePoint(q1.pointId, ok, val, q1.question.replace(/<[^>]+>/g, ''));
        finishIfDone(); render();
        toast(ok ? '答对啦 ✓' : '没关系，已放进错题本', ok ? 'ok' : 'err');
        break;
      }
      case 'quiz-bad': {
        var i2 = +el.dataset.i, q2 = state.todayReview.items[i2];
        q2.result = 'bad'; gradePoint(q2.pointId, false, '', q2.question.replace(/<[^>]+>/g, ''));
        finishIfDone(); render(); break;
      }
      case 'quiz-redo': {
        var q3 = state.todayReview.items[+el.dataset.i];
        q3.result = null; q3.userAnswer = ''; q3._reveal = false; render(); break;
      }
      case 'mistake-clear': {
        var m = state.mistakes.find(function (x) { return x.id === id; });
        if (m) { m.cleared = true; scheduleSave(); render(); toast('已移出错题本', 'ok'); }
        break;
      }
      case 'copy-space': copyText(spaceKey); break;
      case 'switch-space': {
        openModal({
          title: '切换学习空间',
          body: '<div class="tiny muted" style="margin-bottom:10px">在别的设备（手机 / 平板）上，输入同一个空间码就能看到同一份笔记。</div>' +
            '<label class="field"><span>空间码</span><input id="spInput" value="' + esc(spaceKey) + '" placeholder="粘贴空间码" /></label>' +
            '<div class="tiny muted">⚠️ 切换后会加载另一个空间的数据，当前空间内容仍保留在云端，不会被删除。</div>',
          foot: '<button class="btn btn-ghost" data-act="close-modal">取消</button><button class="btn btn-primary" id="spSave">切换</button>',
          onMount: function (root) {
            $('#spSave', root).addEventListener('click', function () {
              var k = $('#spInput', root).value.trim().toLowerCase();
              if (!/^[a-z0-9-]{6,64}$/.test(k)) { toast('空间码格式不对', 'err'); return; }
              closeModal(); switchSpace(k);
            });
          }
        });
        break;
      }
      case 'save-name': {
        var v = $('#setName') ? $('#setName').value.trim() : '';
        state.settings.name = v || '我的英语'; scheduleSave(); render(); toast('已保存', 'ok'); break;
      }
      case 'save-daily': {
        state.settings.dailyCount = Number($('#setDaily').value) || 5;
        scheduleSave(); ensureDailyReview(true); render(); toast('明天起按 ' + state.settings.dailyCount + ' 题复习', 'ok'); break;
      }
      case 'save-daily-words': {
        state.settings.dailyWordCount = Math.max(5, Math.min(100, Number($('#setDailyWords').value) || 30));
        scheduleSave(); render(); toast('每日背诵词量已设为 ' + state.settings.dailyWordCount + ' 词', 'ok'); break;
      }
      case 'save-speak-rate': {
        state.settings.speakRate = Number($('#setSpeakRate').value) || 0.85;
        ukVoice = null; ukVoiceChecked = false;
        scheduleSave(); render(); toast('英式发音语速已设为 ' + state.settings.speakRate + '×', 'ok'); break;
      }
      case 'toggle-ai': state.settings.aiEnabled = !state.settings.aiEnabled; scheduleSave(); render(); break;
      case 'export': exportData(); break;
      case 'import': importData(); break;
      case 'reseed': {
        confirmBox('恢复示例内容', '会用示例书籍和笔记<b>覆盖当前空间的全部内容</b>。确定吗？', '确认恢复', function () {
          state = normalize(seedState()); scheduleSave(); render(); toast('已恢复示例内容', 'ok');
        });
        break;
      }
      case 'reset': {
        confirmBox('⚠️ 清空我的数据',
          '这会清空<b>当前空间</b>的全部书籍、课文、笔记、知识点和复习记录，且<b>不可恢复</b>。<br/>请务必先「导出全部数据」留一份备份。',
          '我确定，清空', function () {
            // 保留代码生成的预置教材，只清空「我的」内容（笔记 / 进度 / 错题 / 自录课文）
            state = normalize(seedState());
            state.books.forEach(function (bk) {
              bk.lessons = (bk.lessons || []).filter(function (l) { return l.builtin; });
              bk.learnedNos = [];
            });
            state.points = []; state.notes = []; state.mistakes = []; state.reviewLog = [];
            state.wordProgress = {}; state.quizSession = null;
            state.todayReview = null; state.lastDailyDate = '';
            scheduleSave(); render(); toast('已清空我的数据（预置教材保留）', 'ok');
          });
        break;
      }
    }
  });

  function finishIfDone() {
    var r = state.todayReview;
    if (!r) return;
    if (r.items.length && r.items.every(function (q) { return q.result; })) {
      if (!state.reviewLog.some(function (x) { return x.date === r.date; })) {
        state.reviewLog.push({ date: r.date, total: r.items.length, ok: r.items.filter(function (q) { return q.result === 'ok'; }).length });
        state.streak = (state.streak || 1) + 1;
        scheduleSave();
        toast('🎉 今日复习全部完成，连续学习 ' + state.streak + ' 天', 'ok');
      }
    }
  }

  // 知识库搜索：用 document 级委托，页面重渲染后监听依然有效
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.id) return;
    var pos = t.selectionStart;
    var html = null;
    if (t.id === 'noteSearchInput') {
      if (window.EW_KB) html = window.EW_KB.onSearch(t.value);
      else { noteSearch = t.value; html = renderNotes(); }
    }
    else if (t.id === 'vocabKwInput') { vocabKw = t.value; html = renderVocab(); }
    else if (t.id === 'grammarKwInput') { grammarKw = t.value; html = renderGrammar(); }
    else if (t.id === 'patternKwInput') { patternKw = t.value; html = renderPatterns(); }
    else if (t.id === 'globalSearchInput') { searchKw = t.value; html = renderSearch(); }
    else if (/^qa_\d+$/.test(t.id)) {
      var qi = Number(t.id.slice(3));
      if (state.quizSession && state.quizSession.items[qi]) {
        state.quizSession.items[qi].userAnswer = t.value;
        scheduleSave();
      }
      return;   // 输入题不重渲染，避免光标跳动
    }
    else if (t.id === 'coachInput' || t.id === 'coachManual') {
      // 陪练输入只同步草稿，不重渲染，保证光标不跳
      if (window.EW_COACH) window.EW_COACH.onInput(t.id, t.value);
      return;
    }
    if (html === null) return;
    $('#content').innerHTML = html;
    var ni = $('#' + t.id);
    if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (err) { } }
  });

  // 影子跟读参数：改动即时生效并记住偏好
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.id) return;
    if (t.id === 'shMode') {
      SH.mode = t.value;
      toast(t.value === 'sync' ? '同步影子：原声不停，几乎同时跟着念' : '逐句跟读：听一句、复述一句', 'ok');
    } else if (t.id === 'shRate') {
      SH.rate = Number(t.value) || 0.85; state.settings.shadowRate = SH.rate; scheduleSave();
    } else if (t.id === 'shGap') {
      SH.gap = Number(t.value) || 1; state.settings.shadowGap = SH.gap; scheduleSave();
    } else if (t.id === 'shAutoRec') SH.autoRec = t.checked;
    else if (t.id === 'shLoop') SH.loopOne = t.checked;
  });

  /* ---------------- 17. 启动 ---------------- */
  async function boot() {
    var sub = $('#bootSub');
    spaceKey = resolveSpaceKey();
    cloudReady = initCloud();

    var loaded = null, fromCloud = false;
    if (cloudReady) {
      try {
        sub.textContent = '正在读取云端学习空间…';
        loaded = await loadFromCloud();
        fromCloud = true;
      } catch (e) {
        console.warn('[cloud] load failed', e && e.message);
        cloudReady = false;
      }
    }
    if (loaded) {
      var oldVersion = Number(loaded.version || 0);
      // 保存后 700ms 防抖窗口内刷新时，本机缓存可能比云端更新；取较新的一份并回写
      var cache = readCache(), cacheNewer = false;
      if (cache && Number(cache.savedAt || 0) > Number(loaded.savedAt || 0) + 500) {
        loaded = cache; cacheNewer = true;
      }
      state = normalize(loaded);
      setSync(cacheNewer ? 'saving' : 'ok');
      // 旧空间升级或本机更新版本后立即回写一次，避免云端一直停留在旧结构
      if (oldVersion < 6 || cacheNewer) scheduleSave();
    } else {
      var cache = readCache();
      // 全新空间也必须走 normalize，否则预置教材（240 课 + 第二册）不会注入
      state = normalize(cache || seedState());
      if (cache && !fromCloud) setSync('offline', '离线模式 · 使用本机暂存');
      else if (!cloudReady) setSync('offline');
      else {
        // 云端还没有这个空间 → 写入初始数据
        try { await saveToCloud(state); setSync('ok'); }
        catch (e) { console.warn('[cloud] seed failed', e && e.message); setSync('err'); }
      }
    }
    writeCache(state);
    ensureDailyReview(false);

    var hash = (location.hash || '').replace('#', '');
    if (PAGE_META[hash]) page = hash;
    SH.rate = Number(state.settings.shadowRate) || 0.85;
    SH.gap = Number(state.settings.shadowGap) || 1;

    // 把应用能力注入陪练模块（coach.js 不直接依赖 app.js 内部变量）
    if (window.EW_COACH) {
      window.EW_COACH.init({
        getState: function () { return state; },
        save: scheduleSave,
        render: render,
        speak: speak,
        // 连续语音对话：朗读结束后回调，用于自动开启下一轮收音
        speakWithDone: function (text, done) {
          var fired = false, guard = null;
          function fire() { if (fired) return; fired = true; if (guard) clearTimeout(guard); try { done(); } catch (e) { } }
          try {
            window.speechSynthesis.cancel();
            var u = new SpeechSynthesisUtterance(String(text || ''));
            applyUkVoice(u, state.settings.speakRate || 0.85);
            u.onend = fire; u.onerror = fire;
            guard = setTimeout(fire, Math.max(4000, String(text || '').length * 110));
            window.speechSynthesis.speak(u);
          } catch (e) { fire(); }
        },
        esc: esc,
        toast: toast,
        getCloud: function () { return cloud; },
        cloudReady: function () { return cloudReady; },
        uid: uid,
        lines: function () { return SH.lines; },
        lineIndex: function () { return SH.idx; },
        sourceLabel: function () { return SH.sourceLabel; },
        ask: function (sys, usr) { return window.EW_COACH ? window.EW_COACH.ask(sys, usr) : Promise.reject(new Error('云端未连接')); }
      });
    }

    // 注入「我的知识库」与「一段话→影子跟读」模块所需能力
    var kbHost = {
      getState: function () { return state; },
      save: scheduleSave, render: render, toast: toast, esc: esc, highlight: highlight,
      uid: uid, today: today, fmtDate: fmtDate, isDue: isDue,
      openModal: openModal, closeModal: closeModal, confirmBox: confirmBox,
      navigate: navigate, initHandPad: initHandPad, $$: $$, CATEGORIES: CATEGORIES,
      openParagraph: function (en, label) {
        if (window.EW_PARA) window.EW_PARA.setText(en, label);
      }
    };
    if (window.EW_KB) window.EW_KB.init(kbHost);
    if (window.EW_PARA) window.EW_PARA.init(Object.assign({}, kbHost, {
      ask: function (sys, usr) { return window.EW_COACH ? window.EW_COACH.ask(sys, usr) : Promise.reject(new Error('云端未连接')); },
      paragraphText: function () { return (state.shadowCustom && state.shadowCustom.text) || ''; },
      saveParagraphText: function (t) {
        state.shadowCustom = Object.assign({}, state.shadowCustom || {}, { text: t });
        scheduleSave();
      },
      shadowLines: function () { return SH.lines; },
      loadShadowLines: function (lines, trans, label, original) {
        shStop(true);
        SH.lines = lines.slice(); SH.trans = (trans || []).slice();
        SH.sourceLabel = label || '我的一段话'; SH.lessonKey = 'para'; SH.idx = 0;
        SH.showTrans = SH.trans.some(function (x) { return !!x; });
        state.shadowCustom = {
          lines: SH.lines.slice(0, 40), trans: SH.trans.slice(0, 40),
          label: SH.sourceLabel, text: String(original || '').slice(0, 3000), at: today()
        };
        scheduleSave(); render();
      }
    }));

    $('#menuBtn').addEventListener('click', openSidebar);
    $('#quickAddBtn').addEventListener('click', function () {
      if (window.EW_KB) window.EW_KB.noteForm(null); else noteForm(null);
    });
    var qsb = $('#quickShadowBtn');
    if (qsb) qsb.addEventListener('click', function () { if (SH.running) shStop(true); navigate('coach'); });
    var srchBtn = $('#quickSearchBtn');
    if (srchBtn) srchBtn.addEventListener('click', function () { navigate('search'); setTimeout(function () { var si = $('#globalSearchInput'); if (si) si.focus(); }, 60); });
    window.addEventListener('hashchange', function () {
      var h = (location.hash || '').replace('#', '');
      if (PAGE_META[h] && h !== page) {
        if (page === 'coach' && window.EW_COACH) window.EW_COACH.onLeave();
        page = h; currentCat = ''; render();
      }
    });
    render();
    setTimeout(function () { $('#boot').classList.add('hide'); }, 260);
    setTimeout(function () { var b = $('#boot'); if (b) b.remove(); }, 700);
  }

  async function switchSpace(key) {
    spaceKey = key;
    try { localStorage.setItem(LS_KEY, key); } catch (e) { }
    try {
      var u = new URL(location.href);
      u.searchParams.set('space', key);
      u.searchParams.delete('sharecode');   // 避免切空间后仍被分享链接拉回旧空间
      history.replaceState(null, '', u.toString());
    } catch (e) { }
    var sub = $('#bootSub'); if (sub) sub.textContent = '正在切换学习空间…';
    var b = $('#boot'); if (b) b.classList.remove('hide');
    var loaded = null;
    if (cloudReady) { try { loaded = await loadFromCloud(); } catch (e) { console.warn(e); } }
    state = normalize(loaded || seedState());
    if (!loaded && cloudReady) { try { await saveToCloud(state); } catch (e) { } }
    writeCache(state); ensureDailyReview(false); render();
    setTimeout(function () { var bb = $('#boot'); if (bb) bb.classList.add('hide'); }, 200);
    toast('已切换到新空间', 'ok');
  }

  boot().catch(function (e) {
    console.error('[boot]', e);
    var sub = $('#bootSub'); if (sub) sub.textContent = '打开失败，请刷新页面重试';
  });
})();
