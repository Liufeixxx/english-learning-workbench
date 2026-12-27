/* ============================================================
   我的知识库 · 手写笔记上传 / 整理 / 索引搜索
   依赖：app.js 通过 window.EW_KB.init(host) 注入能力
   手写图片在浏览器内压缩后随 payload 同步云端；详见工作台档案边界说明
   ============================================================ */
(function () {
  'use strict';

  var H = null;
  var ui = { search: '', cat: '', tag: '', view: 'all', showIndex: false };
  var MAX_IMAGES = 6;                       // 单条笔记最多 6 张手写图
  var MAX_TOTAL_CHARS = 3600000;            // 全库图片 dataURL 总量上限（约 2.7 MB 二进制）
  var MAX_ONE_CHARS = 210000;               // 单张压缩后 dataURL 上限

  /* ---------------- 工具 ---------------- */
  function state() { return H.getState(); }
  function allNotes() { return (state().notes || []); }
  function liveNotes() { return allNotes().filter(function (n) { return !n.archived; }); }
  function esc(s) { return H.esc(s); }
  function hi(s, kw) { return H.highlight(s, kw); }

  function noteImages(n) {
    var imgs = Array.isArray(n && n.images) ? n.images.slice() : [];
    if (n && n.sketch) imgs.unshift(n.sketch);
    return imgs;
  }
  function hasImage(n) { return noteImages(n).length > 0; }

  // 自动生成索引词：标题 / 标签 / 手写转录 / 正文里的英文词与中文短语
  function autoKeys(n) {
    var src = [n.title || '', (n.tags || []).join(' '), n.transcript || '', n.content || ''].join(' ');
    var en = (src.match(/[a-z][a-z'-]{2,}/gi) || []).map(function (x) { return x.toLowerCase(); });
    var cn = (src.match(/[\u4e00-\u9fff]{2,6}/g) || []);
    var seen = {}, out = [];
    en.concat(cn).forEach(function (w) {
      if (!w || seen[w]) return;
      seen[w] = 1; out.push(w);
      if (out.length >= 80) return;
    });
    return out.slice(0, 80);
  }
  function indexText(n) {
    return [
      n.title || '', n.category || '', (n.tags || []).join(' '),
      (n.indexKeys || []).join(' '), n.transcript || '', n.content || '',
      (n.pinned ? '置顶' : ''),
      (hasImage(n) ? '手写图片 手写笔记 上传照片' : '')
    ].join(' ').toLowerCase();
  }
  // 供全局搜索与知识库索引共用；多个关键词按「全部命中」匹配
  function match(n, kw) {
    var k = String(kw || '').trim().toLowerCase();
    if (!k) return true;
    var hay = indexText(n);
    var parts = k.split(/\s+/).filter(Boolean);
    return parts.every(function (p) { return hay.indexOf(p) >= 0; });
  }
  function matchReason(n, kw) {
    var k = String(kw || '').trim().toLowerCase();
    if (!k) return '';
    var first = k.split(/\s+/).filter(Boolean)[0] || '';
    if (!first) return '';
    if (String(n.title || '').toLowerCase().indexOf(first) >= 0) return '命中标题';
    if ((n.tags || []).join(' ').toLowerCase().indexOf(first) >= 0) return '命中标签';
    if (String(n.category || '').toLowerCase().indexOf(first) >= 0) return '命中分类';
    if (String(n.transcript || '').toLowerCase().indexOf(first) >= 0) return '命中手写转录';
    if ((n.indexKeys || []).join(' ').toLowerCase().indexOf(first) >= 0) return '命中索引词';
    if (String(n.content || '').toLowerCase().indexOf(first) >= 0) return '命中正文';
    if (hasImage(n) && /手写|图片|照片/.test(first)) return '含手写图';
    return '索引命中';
  }
  function totalImageChars() {
    return allNotes().reduce(function (sum, n) {
      return sum + noteImages(n).reduce(function (s, d) { return s + String(d || '').length; }, 0);
    }, 0);
  }
  function allTags() {
    var seen = {}, out = [];
    allNotes().forEach(function (n) {
      (n.tags || []).concat(n.indexKeys || []).forEach(function (t) {
        t = String(t || '').trim();
        if (!t || t.length > 24 || seen[t]) return;
        seen[t] = 1; out.push(t);
      });
    });
    return out.sort(function (a, b) { return a.localeCompare(b, 'zh'); });
  }
  function allCats() {
    var base = H.CATEGORIES || ['单词', '句型', '语法', '文章', '口语', '其他'];
    var seen = {}, out = base.slice();
    allNotes().forEach(function (n) {
      var c = String(n.category || '').trim();
      if (!c || seen[c]) return;
      seen[c] = 1;
      if (out.indexOf(c) < 0) out.push(c);
    });
    return out;
  }
  function filtered(viewOverride) {
    var v = viewOverride || ui.view;
    return allNotes().filter(function (n) {
      if (v === 'archived') { if (!n.archived) return false; }
      else if (n.archived) return false;
      if (ui.cat && n.category !== ui.cat) return false;
      if (ui.tag) {
        var hay = (n.tags || []).concat(n.indexKeys || []);
        if (hay.indexOf(ui.tag) < 0) return false;
      }
      return match(n, ui.search);
    }).sort(function (a, b) {
      if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });
  }
  function englishOf(n) {
    var t = [n.transcript || '', n.content || ''].join(' ');
    var en = (t.match(/[A-Za-z][A-Za-z',.!?\- ]{8,}/g) || []);
    var best = (en.sort(function (a, b) { return b.length - a.length; })[0] || '').trim();
    return best.length >= 12 ? best.slice(0, 220) : '';
  }

  /* ---------------- 图片压缩 ---------------- */
  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () { resolve(img); };
        img.onerror = function () { reject(new Error('图片读取失败')); };
        img.src = fr.result;
      };
      fr.onerror = function () { reject(new Error('文件读取失败')); };
      fr.readAsDataURL(file);
    });
  }
  function encode(img, maxW, q) {
    var scale = Math.min(1, maxW / Math.max(1, img.width || maxW));
    var w = Math.max(1, Math.round((img.width || maxW) * scale));
    var h = Math.max(1, Math.round((img.height || maxW) * scale));
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/jpeg', q);
  }
  function compressFile(file) {
    return loadImage(file).then(function (img) {
      var out = encode(img, 1080, 0.65);
      var q = 0.65;
      while (out.length > MAX_ONE_CHARS && q > 0.42) { q -= 0.07; out = encode(img, 1080, q); }
      if (out.length > MAX_ONE_CHARS) out = encode(img, 820, 0.5);
      if (out.length > MAX_ONE_CHARS) throw new Error('图片太大，请拍清楚但缩小一点再试');
      return out;
    });
  }

  /* ---------------- 渲染：我的知识库 ---------------- */
  function heroHtml() {
    var live = liveNotes();
    var imgCount = live.filter(hasImage).length;
    var tagCount = allTags().length;
    return '<div class="kb-hero card">' +
      '<div class="kb-hero-main"><h2>📚 我的知识库</h2>' +
      '<p>上传手写笔记照片、直接手写或录入文字；系统自动生成索引，之后按标题 / 标签 / 索引词 / 转录全文都能搜出来。</p>' +
      '<div class="kb-stats"><span><b>' + live.length + '</b> 条笔记</span>' +
      '<span><b>' + imgCount + '</b> 条含手写图</span>' +
      '<span><b>' + allCats().length + '</b> 个分类</span>' +
      '<span><b>' + tagCount + '</b> 个索引标签</span></div></div>' +
      '<div class="kb-hero-actions">' +
        '<button class="btn btn-primary" data-act="kb-upload">📤 上传手写笔记</button>' +
        '<button class="btn btn-soft" data-act="new-note">✍️ 新建笔记</button>' +
      '</div>' +
      '<input type="file" id="kbFileInput" accept="image/*" multiple style="display:none" />' +
      '</div>';
  }
  function indexDirectoryHtml(list) {
    var groups = {}, order = [];
    list.forEach(function (n) {
      var c = n.category || '其他';
      if (!groups[c]) { groups[c] = []; order.push(c); }
      groups[c].push(n);
    });
    if (!order.length) return '<div class="tiny muted" style="padding:10px 2px">当前筛选下没有索引条目。</div>';
    return order.map(function (c) {
      return '<div class="kb-idx-group"><div class="kb-idx-cat">' + esc(c) +
        ' <span class="tiny muted">' + groups[c].length + '</span></div>' +
        groups[c].map(function (n) {
          return '<button class="kb-idx-item" data-act="kb-open" data-id="' + esc(n.id) + '">' +
            '<span>' + (n.pinned ? '📌 ' : (hasImage(n) ? '✍️ ' : '📄 ')) + hi(n.title, ui.search) + '</span>' +
            '<span class="tiny muted">' + fmtShort(n.updatedAt) + '</span></button>';
        }).join('') + '</div>';
    }).join('');
  }
  function fmtShort(s) { return s ? String(s).slice(5).replace('-', '/') : '—'; }

  function cardHtml(n, kw) {
    var imgs = noteImages(n);
    var reason = matchReason(n, kw);
    var en = englishOf(n);
    var tags = (n.tags || []).slice(0, 6);
    var keys = (n.indexKeys || []).filter(function (k) {
      return kw && String(k).toLowerCase().indexOf(String(kw).trim().toLowerCase()) >= 0;
    }).slice(0, 8);
    var excerpt = n.transcript || n.content || '';
    return '<div class="kb-card ' + (n.pinned ? 'pinned' : '') + '">' +
      (imgs.length ? '<div class="kb-imgs" data-act="kb-open" data-id="' + esc(n.id) + '">' +
        imgs.slice(0, 3).map(function (d) { return '<img class="kb-img" src="' + esc(d) + '" alt="手写笔记" />'; }).join('') +
        (imgs.length > 3 ? '<span class="kb-more-img">+' + (imgs.length - 3) + '</span>' : '') + '</div>' : '') +
      '<div class="kb-card-body">' +
        '<div class="row" style="gap:6px;margin-bottom:7px;flex-wrap:wrap">' +
          (n.pinned ? '<span class="pill pill-orange">📌 置顶</span>' : '') +
          '<span class="pill pill-soft">' + esc(n.category || '其他') + '</span>' +
          (imgs.length ? '<span class="pill pill-orange">✍️ ' + imgs.length + ' 张手写</span>' : '') +
          (reason ? '<span class="pill pill-green">' + esc(reason) + '</span>' : '') +
          '<span class="tiny muted">' + fmtShort(n.updatedAt) + '</span>' +
        '</div>' +
        '<h3 class="kb-title" data-act="kb-open" data-id="' + esc(n.id) + '">' + hi(n.title, kw) + '</h3>' +
        (excerpt ? '<div class="kb-excerpt">' + hi(String(excerpt).slice(0, 170), kw) + '</div>' : '') +
        (tags.length || keys.length ? '<div class="kb-tags">' +
          tags.map(function (t) { return '<button class="tag-chip" data-act="kb-tag" data-v="' + esc(t) + '">#' + hi(t, kw) + '</button>'; }).join('') +
          keys.map(function (t) { return '<button class="tag-chip tag-idx" data-act="kb-tag" data-v="' + esc(t) + '">索引 · ' + hi(t, kw) + '</button>'; }).join('') +
          '</div>' : '') +
        '<div class="kb-card-foot">' +
          '<button class="btn btn-ghost btn-sm" data-act="kb-open" data-id="' + esc(n.id) + '">查看</button>' +
          '<button class="btn btn-ghost btn-sm" data-act="edit-note" data-id="' + esc(n.id) + '">✎ 整理</button>' +
          (en ? '<button class="btn btn-soft btn-sm" data-act="kb-to-shadow" data-id="' + esc(n.id) + '">🎧 用这段练跟读</button>' : '') +
          '<div class="spacer"></div>' +
          '<button class="icon-btn kb-mini" title="置顶" data-act="kb-pin" data-id="' + esc(n.id) + '">' + (n.pinned ? '📌' : '📍') + '</button>' +
          '<button class="icon-btn kb-mini" title="' + (n.archived ? '恢复' : '归档') + '" data-act="' + (n.archived ? 'kb-unarchive' : 'kb-archive') + '" data-id="' + esc(n.id) + '">' + (n.archived ? '↩' : '🗄') + '</button>' +
        '</div>' +
      '</div></div>';
  }
  function render() {
    var kw = ui.search.trim();
    var list = filtered();
    var cats = allCats();
    var catChips = ['', '全部'].concat(cats.slice()).map(function (c, i) {
      var v = i === 0 ? '' : c, label = i === 0 ? '全部分类' : c;
      return '<button class="cat-chip ' + (ui.cat === v ? 'active' : '') + '" data-act="kb-cat" data-v="' + esc(v) + '">' + esc(label) + '</button>';
    }).join('');
    var tags = allTags().slice(0, 22);
    var tagChips = tags.map(function (t) {
      return '<button class="cat-chip ' + (ui.tag === t ? 'active' : '') + '" data-act="kb-tag" data-v="' + esc(t) + '">#' + esc(t) + '</button>';
    }).join('');
    var viewChips = [['all', '笔记'], ['archived', '归档 ' + allNotes().filter(function (n) { return n.archived; }).length]]
      .map(function (v) {
        return '<button class="cat-chip ' + (ui.view === v[0] ? 'active' : '') + '" data-act="kb-view" data-v="' + v[0] + '">' + v[1] + '</button>';
      }).join('');

    return heroHtml() +
      '<div class="section">' +
        '<div class="search-line big">' +
          '<input id="noteSearchInput" class="search-input" type="search" placeholder="按索引搜索：标题 / 标签 / 索引词 / 手写转录 / 正文全文…" value="' + esc(ui.search) + '" />' +
          (kw ? '<button class="btn btn-ghost btn-sm" data-act="kb-clear">清除</button>' : '') +
        '</div>' +
        '<div class="row" style="gap:7px;margin:12px 0;flex-wrap:wrap">' + catChips + '</div>' +
        (tagChips ? '<div class="row kb-tag-row" style="gap:6px;margin-bottom:12px"><span class="tiny muted">索引标签：</span>' + tagChips + '</div>' : '') +
        '<div class="row" style="gap:7px;margin-bottom:14px">' + viewChips +
          '<div class="spacer"></div>' +
          '<button class="btn btn-ghost btn-sm" data-act="kb-index-toggle">' + (ui.showIndex ? '收起索引目录' : '📑 打开索引目录') + '</button>' +
        '</div>' +
        (ui.showIndex ? '<div class="card kb-index"><div class="section-head"><h2>📑 笔记索引目录</h2><span class="hint">按分类排列 · 点标题直接调出</span></div>' +
          indexDirectoryHtml(list) + '</div>' : '') +
        '<div class="section-head"><h2>' + (ui.view === 'archived' ? '归档笔记' : '笔记列表') + '（' + list.length + '）</h2><span class="hint">' +
          (kw ? '按索引与全文搜索「' + esc(kw) + '」' : '按置顶与更新时间排列 · 点开查看手写原图与索引') + '</span></div>' +
        (list.length ? '<div class="grid grid-2 kb-list">' + list.map(function (n) { return cardHtml(n, kw); }).join('') + '</div>' :
          emptyHtml(kw ? '🔍' : '📝', kw ? '索引里没找到相关笔记' : (ui.view === 'archived' ? '还没有归档笔记' : '知识库还没有笔记'),
            kw ? '试试更短的关键词，或清除筛选条件。' : '点右上「📤 上传手写笔记」把照片传上来，填好索引词以后就能直接搜到。')) +
      '</div>';
  }
  function emptyHtml(ico, title, sub) {
    return '<div class="empty"><div class="empty-ico">' + ico + '</div><h3>' + esc(title) + '</h3><p>' + esc(sub) + '</p></div>';
  }

  /* ---------------- 表单：新建 / 整理 ---------------- */
  function noteForm(note, preImages) {
    var n = note || {};
    var imgs = preImages ? preImages.slice() : noteImages(n).slice();
    var body =
      '<label class="field"><span>标题 *（索引第一入口）</span><input id="kbTitle" value="' + esc(n.title || '') + '" placeholder="例如：Lesson 7 手写笔记 / 一般现在时" /></label>' +
      '<div class="grid grid-2" style="gap:0 12px">' +
        '<label class="field"><span>分类</span><select id="kbCat">' + allCats().map(function (c) {
          return '<option ' + ((n.category || '其他') === c ? 'selected' : '') + '>' + esc(c) + '</option>';
        }).join('') + '</select></label>' +
        '<label class="field"><span>标签（逗号分隔）</span><input id="kbTags" value="' + esc((n.tags || []).join(', ')) + '" placeholder="be动词, 第一册" /></label>' +
      '</div>' +
      '<label class="field"><span>索引关键词（逗号分隔，留空自动从标题 / 转录 / 正文提取）</span>' +
        '<input id="kbKeys" value="' + esc((n.indexKeys || []).join(', ')) + '" placeholder="手写字看不清的词、老师强调的重点、页码…" /></label>' +
      '<label class="field"><span>手写内容文字转录 / 索引说明（重要：照片本身不能被全文检索，把关键词或内容写在这里就能搜出来）</span>' +
        '<textarea id="kbTranscript" style="min-height:85px" placeholder="例如：手写的是 Lesson 12 的句型 Is this your ...? 和 excuse / handbag 两个词">' + esc(n.transcript || '') + '</textarea></label>' +
      '<label class="field"><span>笔记正文（可选，可粘贴英文句子，之后能一键拿去影子跟读）</span>' +
        '<textarea id="kbContent" style="min-height:120px" placeholder="今天学到的、容易忘的、老师强调的……">' + esc(n.content || '') + '</textarea></label>' +
      '<div class="field"><span>✍️ 手写笔记照片（最多 ' + MAX_IMAGES + ' 张，自动压缩）</span>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap">' +
          '<button class="btn btn-soft btn-sm" id="kbPickImg" type="button">📷 选择 / 拍摄手写照片</button>' +
          '<span class="tiny muted">支持手机直接拍照；原图在本机压缩后上传云端</span>' +
        '</div>' +
        '<input type="file" id="kbFormFile" accept="image/*" multiple style="display:none" />' +
        '<div class="kb-form-imgs" id="kbFormImgs"></div></div>' +
      '<div class="field"><span>✍️ 在线手写板（可选，鼠标或手指直接写）</span>' +
        '<div class="pad-wrap"><canvas id="handPad"></canvas></div>' +
        '<div class="pad-tools"><button type="button" class="btn btn-ghost btn-sm" id="padClear">清空画板</button>' +
        '<span class="tiny muted">手写板内容与上传照片一起保存</span></div></div>';

    H.openModal({
      title: note ? '整理这条笔记' : '新建知识库笔记', wide: true, body: body,
      foot: '<button class="btn btn-ghost" data-act="close-modal">取消</button>' +
            '<button class="btn btn-primary" id="kbSave">保存到我的知识库</button>',
      onMount: function (root) {
        var pad = H.initHandPad ? H.initHandPad(root.querySelector('#handPad'), n.sketch || '') : null;
        var padClear = root.querySelector('#padClear');
        if (pad && padClear) padClear.addEventListener('click', pad.clear);
        var fileInput = root.querySelector('#kbFormFile');
        var pickBtn = root.querySelector('#kbPickImg');
        if (pickBtn) pickBtn.addEventListener('click', function () { fileInput.click(); });
        function paintImgs() {
          var box = root.querySelector('#kbFormImgs');
          if (!box) return;
          box.innerHTML = imgs.map(function (d, i) {
            return '<div class="kb-form-img"><img src="' + esc(d) + '" alt="手写照片 ' + (i + 1) + '" />' +
              '<button type="button" class="kb-img-del" data-i="' + i + '">✕</button></div>';
          }).join('');
          H.$$('.kb-img-del', box).forEach(function (b) {
            b.addEventListener('click', function () { imgs.splice(Number(b.dataset.i), 1); paintImgs(); });
          });
        }
        paintImgs();
        if (fileInput) fileInput.addEventListener('change', function () {
          var files = Array.prototype.slice.call(fileInput.files || []);
          fileInput.value = '';
          if (!files.length) return;
          if (imgs.length + files.length > MAX_IMAGES) {
            H.toast('一条笔记最多 ' + MAX_IMAGES + ' 张手写照片', 'err');
            files = files.slice(0, Math.max(0, MAX_IMAGES - imgs.length));
          }
          Promise.all(files.map(compressFile)).then(function (out) {
            imgs = imgs.concat(out);
            paintImgs();
            H.toast('已加入 ' + out.length + ' 张手写图，记得填索引关键词', 'ok');
          }).catch(function (e) {
            H.toast(e && e.message ? e.message : '图片处理失败，换一张试试', 'err');
          });
        });

        root.querySelector('#kbSave').addEventListener('click', function () {
          var title = root.querySelector('#kbTitle').value.trim();
          if (!title) { H.toast('请填写笔记标题', 'err'); return; }
          var splitList = function (v) {
            return String(v || '').split(/[,，、;；]/).map(function (x) { return x.trim(); }).filter(Boolean);
          };
          var transcript = root.querySelector('#kbTranscript').value.trim();
          var content = root.querySelector('#kbContent').value.trim();
          var keys = splitList(root.querySelector('#kbKeys').value);
          if (pad && pad.touched()) {
            try {
              var d = pad.cleared() ? '' : pad.data();
              if (d) imgs.push(d);
            } catch (e) { }
          }
          var obj = {
            id: n.id || H.uid(), title: title,
            category: root.querySelector('#kbCat').value,
            tags: splitList(root.querySelector('#kbTags').value),
            indexKeys: keys.length ? keys : [],
            transcript: transcript, content: content,
            images: imgs, sketch: '',
            pinned: !!n.pinned, archived: !!n.archived,
            createdAt: n.createdAt || H.today(), updatedAt: H.today(),
            mastery: n.mastery || 'learning', level: n.level || 0,
            nextReviewAt: n.nextReviewAt || H.today(), lastReviewedAt: n.lastReviewedAt || ''
          };
          obj.indexKeys = (obj.indexKeys.length ? obj.indexKeys.concat(autoKeys(obj)) : autoKeys(obj))
            .filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(0, 100);
          var cur = allNotes();
          var bytes = cur.reduce(function (s, x) {
            return s + (x.id === obj.id ? 0 : noteImages(x).reduce(function (a, d) { return a + String(d || '').length; }, 0));
          }, 0) + noteImages(obj).reduce(function (a, d) { return a + String(d || '').length; }, 0);
          if (bytes > MAX_TOTAL_CHARS) {
            H.toast('知识库图片总量接近上限，请先删掉部分手写照片或导出备份', 'err');
            return;
          }
          var idx = cur.findIndex(function (x) { return x.id === obj.id; });
          if (idx >= 0) cur[idx] = obj; else cur.unshift(obj);
          state().notes = cur;
          H.save(); H.closeModal(); H.render();
          H.toast(note ? '笔记已整理并重建索引 ✓' : '已存入我的知识库并建立索引 ✓', 'ok');
        });
      }
    });
  }
  function noteDetail(note) {
    var imgs = noteImages(note);
    var body =
      '<div class="row" style="gap:6px;margin-bottom:12px;flex-wrap:wrap">' +
        '<span class="pill pill-soft">' + esc(note.category || '其他') + '</span>' +
        (note.pinned ? '<span class="pill pill-orange">📌 置顶</span>' : '') +
        (imgs.length ? '<span class="pill pill-orange">✍️ ' + imgs.length + ' 张手写</span>' : '') +
        (H.isDue(note) ? '<span class="pill pill-red">🔴 今天待复习</span>' : '') +
        '<span class="tiny muted">更新于 ' + H.fmtDate(note.updatedAt) + '</span></div>' +
      (note.tags && note.tags.length ? '<div class="row" style="gap:6px;margin-bottom:10px;flex-wrap:wrap">' +
        note.tags.map(function (t) { return '<span class="tag-chip">#' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
      (note.indexKeys && note.indexKeys.length ? '<div class="kb-detail-keys"><b>索引词：</b>' +
        note.indexKeys.slice(0, 24).map(function (t) { return '<span class="tag-chip tag-idx">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
      (imgs.length ? '<div class="kb-detail-imgs">' + imgs.map(function (d, i) {
        return '<img src="' + esc(d) + '" alt="手写笔记原图 ' + (i + 1) + '" />';
      }).join('') + '</div>' : '') +
      (note.transcript ? '<div class="kb-detail-sec"><h4>手写转录 / 索引说明</h4><div class="note-detail-body">' + esc(note.transcript) + '</div></div>' : '') +
      (note.content ? '<div class="kb-detail-sec"><h4>笔记正文</h4><div class="note-detail-body">' + esc(note.content) + '</div></div>' : '') +
      (!imgs.length && !note.content && !note.transcript ? '<div class="tiny muted">这条笔记还没有内容，点「✎ 整理」补上照片或文字。</div>' : '');
    var en = englishOf(note);
    H.openModal({
      title: note.title, wide: true, body: body,
      foot: '<button class="btn btn-danger" data-act="del-note" data-id="' + esc(note.id) + '">删除</button>' +
            '<div class="spacer"></div>' +
            (en ? '<button class="btn btn-soft" data-act="kb-to-shadow" data-id="' + esc(note.id) + '">🎧 用这段练跟读</button>' : '') +
            '<button class="btn btn-ghost" data-act="master" data-id="' + esc(note.id) + '">标记掌握</button>' +
            '<button class="btn btn-ghost" data-act="edit-note" data-id="' + esc(note.id) + '">✎ 整理</button>' +
            '<button class="btn btn-primary" data-act="close-modal">完成</button>'
    });
  }

  /* ---------------- 上传入口 ---------------- */
  function uploadStart() {
    var inp = document.getElementById('kbFileInput');
    if (inp) inp.click();
  }
  function handleUpload(files) {
    var arr = Array.prototype.slice.call(files || []).filter(function (f) {
      var t = String(f.type || '').toLowerCase();
      var name = String(f.name || '').toLowerCase();
      return t.indexOf('image/') === 0 || /\.(jpe?g|png|gif|webp|bmp|heic|heif)$/.test(name);
    });
    if (!arr.length) { H.toast('请选择图片文件（JPG / PNG / HEIC 等）', 'err'); return; }
    if (arr.length > MAX_IMAGES) {
      H.toast('一次最多上传 ' + MAX_IMAGES + ' 张，已取前 ' + MAX_IMAGES + ' 张', 'err');
      arr = arr.slice(0, MAX_IMAGES);
    }
    H.toast('正在压缩 ' + arr.length + ' 张手写照片…', 'ok');
    Promise.all(arr.map(compressFile)).then(function (imgs) {
      var d = new Date();
      var stamp = (d.getMonth() + 1) + '月' + d.getDate() + '日';
      noteForm(null, imgs);
      var ti = document.getElementById('kbTitle');
      if (ti && !ti.value) ti.value = '手写笔记 · ' + stamp;
    }).catch(function (e) {
      H.toast(e && e.message ? e.message : '图片处理失败，换一张试试', 'err');
    });
  }

  /* ---------------- 事件 ---------------- */
  function onClick(act, el) {
    var id = el.dataset.id || '';
    var n = allNotes().find(function (x) { return x.id === id; });
    switch (act) {
      case 'kb-upload': uploadStart(); return true;
      case 'new-note': noteForm(null); return true;
      case 'edit-note':
        if (n) { H.closeModal(); noteForm(n); }
        return true;
      case 'open-note': case 'kb-open':
        if (n) noteDetail(n);
        return true;
      case 'del-note':
        if (n) H.confirmBox('删除笔记', '「' + esc(n.title) + '」及其手写图片会被永久删除，无法恢复。确定吗？', '确认删除', function () {
          state().notes = allNotes().filter(function (x) { return x.id !== id; });
          H.save(); H.closeModal(); H.render(); H.toast('已删除', 'ok');
        });
        return true;
      case 'kb-cat': ui.cat = el.dataset.v || ''; ui.tag = ''; ui.view = 'all'; H.render(); return true;
      case 'kb-tag': ui.tag = el.dataset.v || ''; ui.view = 'all'; H.render(); return true;
      case 'kb-view': ui.view = el.dataset.v || 'all'; H.render(); return true;
      case 'kb-clear': ui.search = ''; ui.tag = ''; ui.cat = ''; H.render(); return true;
      case 'kb-index-toggle': ui.showIndex = !ui.showIndex; H.render(); return true;
      case 'kb-pin':
        if (n) { n.pinned = !n.pinned; n.updatedAt = H.today(); H.save(); H.render(); H.toast(n.pinned ? '已置顶' : '已取消置顶', 'ok'); }
        return true;
      case 'kb-archive':
        if (n) { H.confirmBox('归档笔记', '「' + esc(n.title) + '」会移到「归档」里，随时可以恢复。', '确认归档', function () {
          n.archived = true; n.updatedAt = H.today(); H.save(); H.closeModal(); H.render(); H.toast('已归档', 'ok');
        }); }
        return true;
      case 'kb-unarchive':
        if (n) { n.archived = false; n.updatedAt = H.today(); H.save(); H.render(); H.toast('已恢复到笔记列表', 'ok'); }
        return true;
      case 'kb-to-shadow':
        if (n) {
          var en = englishOf(n);
          if (en && H.openParagraph) H.openParagraph(en, '知识库 · ' + n.title);
          else H.toast('这条笔记里还没有可跟读的英文句子', 'err');
        }
        return true;
      case 'note-cat': ui.cat = el.dataset.v || ''; H.render(); return true;
    }
    return false;
  }
  function onSearch(val) {
    ui.search = String(val || '');
    return render();
  }

  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'kbFileInput') {
      var files = Array.prototype.slice.call(e.target.files || []);
      e.target.value = '';
      if (H) handleUpload(files);
    }
  });

  window.EW_KB = {
    init: function (host) { H = host; },
    render: render,
    onClick: onClick,
    onSearch: onSearch,
    match: match,
    noteForm: noteForm,
    noteDetail: noteDetail
  };
})();
