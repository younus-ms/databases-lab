// ==========================================================================
// المحرّك الأساسي (core) — اللغة، التنقّل، الفهرس، وهيكل صفحة المحطة.
// كل محطة ملف مستقل يسجّل نفسه عبر LAB.define، ولا يعرف شيئًا عن غيرها.
// ==========================================================================
(function () {
  'use strict';
  var LAB = (window.LAB = window.LAB || { stations: [] });
  LAB.define = function (s) { LAB.stations.push(s); };

  /* ---------------- اللغة ---------------- */
  var LS_LANG = 'dblab.lang';       // اللغة الحالية على هذا الجهاز
  var LS_DEF = 'dblab.defaultLang'; // اللغة الافتراضية التي اختارها المستخدم
  // الافتراضي: العربية عند أول تشغيل، أو ما اختاره المستخدم كافتراضي.
  function readLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function writeLS(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  LAB.defaultLang = readLS(LS_DEF) === 'en' ? 'en' : 'ar';
  LAB.lang = (function () {
    try {
      var forced = new URLSearchParams(location.search).get('lang');
      if (forced === 'ar' || forced === 'en') return forced;
    } catch (e) {}
    var saved = readLS(LS_LANG);
    return (saved === 'ar' || saved === 'en') ? saved : LAB.defaultLang;
  })();

  LAB.t = function (ar, en) { return LAB.lang === 'ar' ? ar : en; };
  LAB.pick = function (o) {
    if (o == null) return '';
    if (typeof o === 'string') return o;
    return o[LAB.lang] != null ? o[LAB.lang] : o.en;
  };
  // نصوص المحطات بتستخدم `...` للكود داخل الجُمل: تُحوّل إلى <code> عند العرض.
  LAB.rich = function (o) {
    var s = LAB.pick(o);
    return String(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  };
  LAB.fmt = function (v, d) {
    if (v == null || isNaN(v)) return '—';
    var n = Number(v);
    var s = (d == null) ? String(Math.round(n)) : n.toFixed(d);
    var parts = s.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  };
  LAB.ms = function (v) {
    if (v == null) return '—';
    if (v < 1) return v.toFixed(2) + ' ms';
    if (v < 100) return v.toFixed(1) + ' ms';
    return LAB.fmt(v, 0) + ' ms';
  };

  var ICON = {
    db: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/><path d="M4.5 11.5v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/></svg>',
    table: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M9 9.5v10M15 9.5v10"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/></svg>'
  };
  LAB.ICON = ICON;

  /* ---------------- التصنيفات ---------------- */
  LAB.CATS = [
    { id: 'relational', ar: 'النموذج العلائقي والمفاتيح', en: 'Relational model & keys', color: '#3ddc97' },
    { id: 'design', ar: 'التطبيع ونمذجة ER', en: 'Normalization & ER', color: '#4cc9f0' },
    { id: 'query', ar: 'الاستعلامات', en: 'Queries', color: '#f2b544' },
    { id: 'engine', ar: 'الفهارس والمحرّك', en: 'Indexes & engine', color: '#a78bfa' },
    { id: 'txn', ar: 'المعاملات والتزامن', en: 'Transactions & concurrency', color: '#ef6461' },
    { id: 'program', ar: 'القيود والبرمجة', en: 'Constraints & programming', color: '#7dd3a0' },
    { id: 'ops', ar: 'التشغيل والتوزيع', en: 'Operations & distribution', color: '#e879a6' },
    { id: 'nosql', ar: 'SQL وNoSQL', en: 'SQL & NoSQL', color: '#f79d65' },
    { id: 'analytics', ar: 'التحليلات', en: 'Analytics', color: '#8ecae6' }
  ];
  LAB.cat = function (id) {
    for (var i = 0; i < LAB.CATS.length; i++) if (LAB.CATS[i].id === id) return LAB.CATS[i];
    return { id: id || '', ar: '', en: '', color: '#8fa3bd' };
  };

  var app = document.getElementById('app');
  var cleanups = [];

  function stopAll() {
    cleanups.forEach(function (f) { try { f(); } catch (e) {} });
    cleanups = [];
  }

  /* ---------------- الترويسة ---------------- */
  function headerHTML() {
    return '<header class="topbar"><div class="wrap topbar-in">' +
      '<a class="brand" href="#/" style="color:inherit"><span class="dot">' + ICON.db + '</span>' +
      '<span><span class="bt">' + LAB.t('مختبر قواعد البيانات', 'Databases Lab') + '</span>' +
      '<span class="bs">' + LAB.t('SQLITE حقيقي · 100 محطة', 'REAL SQLITE · 100 STATIONS') + '</span></span></a>' +
      '<span class="spacer"></span>' +
      '<span class="enginebadge" title="' + LAB.t('إصدار المحرّك', 'Engine version') + '">SQLite ' + (LAB.sqlVersion || '…') + '</span>' +
      '<button class="iconbtn" id="defLangBtn" title="' + LAB.t('اللغة الافتراضية', 'Default language') + '">' + ICON.gear + '</button>' +
      '<div class="langswitch">' +
      '<button data-lang="ar" class="' + (LAB.lang === 'ar' ? 'on' : '') + '">عربي</button>' +
      '<button data-lang="en" class="' + (LAB.lang === 'en' ? 'on' : '') + '">EN</button>' +
      '</div></div></header>';
  }

  /* ---------------- الصفحة الرئيسية ---------------- */
  var idx = { q: '', cat: '' };

  function cardHTML(s) {
    var c = LAB.cat(s.cat);
    var search = (LAB.pick(s.title) + ' ' + LAB.pick(s.card) + ' ' + (s.title.en || '') + ' ' + (s.card.en || '')).toLowerCase();
    return '<a class="scard" href="#/s' + s.num + '" data-cat="' + (s.cat || '') + '" data-search="' + search.replace(/"/g, '&quot;') + '">' +
      '<div class="sc-top"><span class="sc-num">' + (s.num < 10 ? '0' + s.num : s.num) + '</span>' +
      '<span class="sc-cat" style="color:' + c.color + '">' + LAB.pick(c) + '</span></div>' +
      '<h3>' + LAB.pick(s.title) + '</h3>' +
      '<p>' + LAB.rich(s.card) + '</p>' +
      '<span class="sc-go" style="color:' + c.color + '">' + LAB.t('افتح المحطة', 'Open station') + ' ' + ICON.next + '</span></a>';
  }

  function homeHTML() {
    var list = LAB.stations.slice().sort(function (a, b) { return a.num - b.num; });
    var chips = '<button class="chip' + (idx.cat ? '' : ' on') + '" data-cat="">' + LAB.t('الكل', 'All') + '</button>' +
      LAB.CATS.map(function (c) {
        return '<button class="chip' + (idx.cat === c.id ? ' on' : '') + '" data-cat="' + c.id + '" style="--c:' + c.color + '">' + LAB.pick(c) + '</button>';
      }).join('');
    return '<main class="wrap">' +
      '<section class="hero">' +
      '<span class="kicker">' + LAB.t('١٠٠ محطة · قاعدة بيانات حقيقية في المتصفح', '100 STATIONS · A REAL DATABASE IN THE BROWSER') + '</span>' +
      '<h1>' + LAB.t('قواعد البيانات… <em>تشغّلها بإيدك</em>', 'Databases… <em>you run them yourself</em>') + '</h1>' +
      '<p class="lead">' + LAB.t(
        'كل محطة قاعدة بيانات صغيرة حقيقية تعمل داخل الصفحة بمحرّك SQLite: تكتب الاستعلام، تشوف الصفوف، وتشوف اللي المحرّك عمله — الخطة، الفهرس المستخدم، الصفوف المقروءة، والقفل المأخوذ. بدون إنترنت وبدون تثبيت.',
        'Each station is a small real database running inside the page on the SQLite engine: you write the query, see the rows, and see what the engine did — the plan, the index it used, the rows it read, the lock it took. Offline, nothing to install.') + '</p>' +
      '<div class="hero-stats">' +
      '<div><b>' + LAB.stations.length + '</b><span>' + LAB.t('محطة', 'stations') + '</span></div>' +
      '<div><b>' + LAB.CATS.length + '</b><span>' + LAB.t('تصنيفات', 'categories') + '</span></div>' +
      '<div><b>SQLite ' + (LAB.sqlVersion || '') + '</b><span>' + LAB.t('محرّك حقيقي', 'real engine') + '</span></div>' +
      '</div></section>' +
      '<section class="idxbar">' +
      '<input id="idxSearch" class="search" type="search" placeholder="' + LAB.t('ابحث في المحطات…', 'Search stations…') + '" value="' + (idx.q || '').replace(/"/g, '&quot;') + '">' +
      '<div class="chips">' + chips + '</div>' +
      '<div class="idxcount" id="idxCount"></div></section>' +
      '<section class="grid">' + list.map(cardHTML).join('') + '</section>' +
      '<p class="idxempty" id="idxEmpty" style="display:none">' + LAB.t('مفيش محطة بالاسم ده.', 'No station matches that.') + '</p>' +
      '<footer class="footer"><div class="cols"><span><b>' + LAB.t('مختبر قواعد البيانات', 'Databases Lab') + '</b> — ' +
      LAB.t('أداة تدريس، مش بديل عن الكتاب.', 'a teaching tool, not a textbook.') + '</span>' +
      '<span>' + LAB.t('كل استعلام يُنفّذ على محرّك SQLite حقيقي داخل الصفحة', 'every query runs on a real SQLite engine inside the page') + '</span></div></footer>' +
      '</main>';
  }

  function applyFilter() {
    var q = (idx.q || '').trim().toLowerCase(), cat = idx.cat || '', shown = 0;
    var cards = app.querySelectorAll('.scard');
    for (var i = 0; i < cards.length; i++) {
      var e = cards[i];
      var vis = (!cat || e.getAttribute('data-cat') === cat) && (!q || e.getAttribute('data-search').indexOf(q) >= 0);
      e.style.display = vis ? '' : 'none';
      if (vis) shown++;
    }
    var c = document.getElementById('idxCount');
    if (c) c.textContent = shown + ' / ' + LAB.stations.length;
    var em = document.getElementById('idxEmpty');
    if (em) em.style.display = shown ? 'none' : '';
  }

  function bindIndex() {
    var input = document.getElementById('idxSearch');
    if (input) {
      input.addEventListener('input', function () { idx.q = input.value; applyFilter(); });
      input.addEventListener('keydown', function (e) { if (e.key === 'Escape') { input.value = ''; idx.q = ''; applyFilter(); } });
    }
    app.querySelectorAll('.chip').forEach(function (b) {
      b.addEventListener('click', function () {
        idx.cat = b.getAttribute('data-cat');
        app.querySelectorAll('.chip').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on'); applyFilter();
      });
    });
    applyFilter();
  }

  function byNum(n) { for (var i = 0; i < LAB.stations.length; i++) if (LAB.stations[i].num === n) return LAB.stations[i]; return null; }

  /* ---------------- صفحة المحطة ---------------- */
  function stationHTML(num) {
    var s = byNum(num);
    if (!s) return '<main class="wrap"><p class="lead">' + LAB.t('المحطة غير موجودة.', 'Station not found.') + '</p></main>';
    var total = LAB.stations.length;
    var rail = LAB.stations.slice().sort(function (a, b) { return a.num - b.num; }).map(function (x) {
      return '<a href="#/s' + x.num + '" class="' + (x.num === num ? 'on' : '') + '" title="' + LAB.pick(x.title) + '">' + x.num + '</a>';
    }).join('');
    var c = LAB.cat(s.cat);
    return '<div class="wrap"><nav class="rail">' + rail + '</nav></div>' +
      '<main class="wrap station">' +
      '<div class="eyebrow"><span>' + LAB.t('المحطة', 'STATION') + ' <span dir="ltr">' + num + ' / ' + total + '</span></span>' +
      '<span class="pill" style="background:' + c.color + '18;border-color:' + c.color + '55;color:' + c.color + '">' + LAB.pick(c) + '</span>' +
      '<span>' + LAB.pick(s.subtitle || { ar: '', en: '' }) + '</span></div>' +
      '<h1>' + LAB.pick(s.title) + '</h1>' +
      '<p class="fact">' + LAB.rich(s.fact) + '</p>' +
      '<div class="station-grid">' +
      '<section class="card stage-card"><div class="stage"></div>' +
      '<div class="stage-note"><span>' + LAB.t('ما فعله المحرّك فعلًا', 'What the engine actually did') + '</span>' +
      '<span class="badge">' + LAB.t('محرّك حقيقي', 'real engine') + '</span></div>' +
      '<div class="metrics"></div></section>' +
      '<aside class="card controls"><h2>' + LAB.t('المهمة', 'TASK') + '</h2><div class="taskbox">' + LAB.pick(s.task || { ar: '', en: '' }) + '</div>' +
      '<div class="panel"></div></aside>' +
      '</div>' +
      '<div class="takeaway"><div class="tk">' + ICON.spark + '</div><div class="tx"></div></div>' +
      '<div class="station-foot">' + (s.sources || []).map(function (src) {
        return '<span>' + LAB.t('المصدر', 'Source') + ': <a href="' + src.url + '" target="_blank" rel="noopener">' + LAB.esc(src.label) + '</a></span>';
      }).join('') + '</div>' +
      '<div class="navrow">' +
      '<button class="navbtn" id="prevBtn"' + (num <= 1 ? ' disabled' : '') + '>' + ICON.back + LAB.t('السابقة', 'Previous') + '</button>' +
      '<button class="navbtn" id="allBtn">' + ICON.grid + LAB.t('كل المحطات', 'All stations') + '</button>' +
      '<button class="navbtn" id="nextBtn"' + (num >= total ? ' disabled' : '') + '>' + LAB.t('التالية', 'Next') + ICON.next + '</button>' +
      '</div></main>';
  }

  /* ---------------- واجهة المحطة (api) ---------------- */
  function initStation(num) {
    var s = byNum(num);
    var stageEl = app.querySelector('.stage');
    var panelEl = app.querySelector('.panel');
    var metricsEl = app.querySelector('.metrics');
    var takeEl = app.querySelector('.takeaway .tx');
    var api = {
      t: LAB.t, pick: LAB.pick, fmt: LAB.fmt, ms: LAB.ms, lang: LAB.lang, num: num, station: s,
      h: LAB.h, panel: panelEl, stageEl: stageEl, metricsEl: metricsEl,
      metric: function (items) { LAB.h.metrics(metricsEl, items); },
      setTakeaway: function (html) { takeEl.innerHTML = html; },
      onCleanup: function (f) { cleanups.push(f); },
      // فتح جلسة جديدة على المحرّك الحقيقي بالسكربت التمهيدي للمحطة.
      session: function (seed) { return new LAB.Session(seed == null ? s.setup : seed); }
    };
    takeEl.innerHTML = LAB.rich(s.takeaway || { ar: '', en: '' });
    try {
      (s.mode === 'custom' && s.init) ? s.init(api) : workbench(api);
    } catch (err) {
      console.error('station init failed', err);
      stageEl.innerHTML = '<div class="errbox">' + LAB.t('المحطة لم تُحمّل: ', 'Station failed to load: ') + LAB.h.esc(err.message) + '</div>';
    }
  }

  /* ---------------- لوحة العمل الافتراضية ----------------
     أغلب المحطات تعمل بهذه اللوحة: محرّر SQL + تشغيل + نتيجة + خطة + أرقام.
     المحطة تكفيها بياناتها: setup, query, task, hint, solution, check. */
  function workbench(api) {
    var s = api.station;
    var h = LAB.h;
    var session = api.session();
    var last = null;

    // لوحة المخطّط (المسرح): الجداول الحقيقية وأعمدتها وعدد صفوفها.
    var stage = h.el('div', 'schemapanel');
    function drawSchema() {
      var sch = session.schema().filter(function (o) { return o.type === 'table' || o.type === 'view'; });
      stage.innerHTML = '';
      sch.forEach(function (t) {
        var d = h.el('div', 'tblcard');
        d.innerHTML = '<div class="tc-head"><span class="tc-ico">' + LAB.ICON.table + '</span>' +
          '<b dir="ltr">' + h.esc(t.name) + '</b>' +
          (t.rows != null ? '<span class="tc-rows">' + LAB.fmt(t.rows) + ' ' + LAB.t('صف', 'rows') + '</span>' : '') + '</div>' +
          '<ul class="tc-cols">' + t.cols.map(function (c) {
            return '<li dir="ltr"><span class="cn">' + h.esc(c.name) + '</span><span class="ct">' + h.esc(c.type) + '</span>' +
              (c.pk ? '<span class="cpk">PK</span>' : '') + (c.notnull ? '<span class="cnn">NN</span>' : '') + '</li>';
          }).join('') + '</ul>';
        d.addEventListener('click', function () {
          ed.set('SELECT * FROM ' + LAB.quoteIdent(t.name) + ' LIMIT 20;');
          ed.el.focus();
        });
        stage.appendChild(d);
      });
      if (!sch.length) stage.innerHTML = '<div class="gridempty">' + LAB.t('لا جداول بعد.', 'No tables yet.') + '</div>';
    }
    api.stageEl.appendChild(stage);

    // منطقة النتيجة والخطة
    var out = h.el('div', 'outputs');
    var resBox = h.el('div', 'outblock');
    var planBox = h.el('div', 'outblock');
    out.appendChild(resBox); out.appendChild(planBox);
    api.stageEl.appendChild(out);

    var ed = h.editor(api.panel, { value: s.query || 'SELECT 1;', rows: s.rows || 5, onrun: function (v) { run(v); } });
    var bar = h.runbar(api.panel, {
      onrun: function () { run(ed.value); },
      onhint: s.hint ? function () { feedback('hint', LAB.pick(s.hint)); } : null,
      onsolution: s.solution ? function () { ed.set(s.solution); run(s.solution); } : null,
      onreset: function () { session = api.session(); ed.set(s.query || ''); drawSchema(); clearOut(); feedback('info', LAB.t('تمت إعادة تعيين قاعدة البيانات.', 'Database reset.')); }
    });
    var fb = h.el('div', 'feedback');
    api.panel.appendChild(fb);

    function clearOut() { resBox.innerHTML = ''; planBox.innerHTML = ''; api.metric([]); }
    function feedback(kind, html) {
      fb.className = 'feedback ' + kind;
      fb.innerHTML = (kind === 'ok' ? '✓ ' : kind === 'bad' ? '✗ ' : kind === 'hint' ? '💡 ' : '') + html;
    }

    function run(sql) {
      if (!sql || !sql.trim()) { feedback('bad', LAB.t('اكتب استعلامًا أولًا.', 'Write a query first.')); return; }
      // محطات النصوص المتعددة (BEGIN/COMMIT) بتبدأ من قاعدة جديدة كل تشغيل،
      // عشان إعادة التشغيل ما تفشلش بسبب حالة سابقة.
      if (s.fresh) { session = api.session(); drawSchema(); }
      var res;
      if (s.runEach) {
        // بعض المحطات سكربتاتها فيها عبارة فاشلة مقصودة (درس الخطأ):
        // ننفّذ العبارات واحدة واحدة ونكمّل بعد الفشل.
        var stmts = LAB.splitStatements(sql), firstErr = null, lastOk = null;
        stmts.forEach(function (q) {
          var r = session.run(q);
          if (!r.ok && !firstErr) firstErr = r;
          if (r.ok) lastOk = r;
        });
        res = lastOk || firstErr || { ok: true, sets: [], changes: 0, ms: 0 };
        if (firstErr) res.error = firstErr.error;
        if (lastOk) res.ok = true;
      } else {
        res = session.run(sql);
      }
      last = res;
      if (!res.ok) {
        // الخطأ نفسه جزء من الدرس في محطات القيود: نعرضه ونمرّره لدالة الفحص.
        resBox.innerHTML = '';
        planBox.innerHTML = '';
        api.metric([{ value: LAB.t('خطأ', 'error'), label: LAB.t('المحرّك رفض', 'engine refused'), tone: 'bad' }]);
        var v = null;
        if (s.check) { try { v = s.check({ res: res, error: res.error, session: session, sql: sql, api: api }); } catch (e) {} }
        feedback(v && v.ok ? 'ok' : 'bad', (v && v.msg) || ('<b dir="ltr">' + h.esc(res.error) + '</b>'));
        return;
      }
      var set = res.sets.length ? res.sets[res.sets.length - 1] : null;
      var plan = session.plan(sql);
      var tags = LAB.planTags(plan);
      var rows = set ? set.values.length : 0;

      resBox.innerHTML = '<div class="ob-head">' + LAB.t('النتيجة', 'Result') + '</div>';
      resBox.appendChild(h.grid(set, { max: s.maxRows || 200 }));

      planBox.innerHTML = '<div class="ob-head">' + LAB.t('خطة التنفيذ من المحرّك', 'Plan from the engine') + '</div>';
      if (plan.length) planBox.appendChild(h.plan(plan));
      else planBox.appendChild(h.el('div', 'gridempty', LAB.t('لا خطة تنفيذ معروضة لهذه العبارة (تعديل بيانات، أو EXPLAIN نفسه).', 'No plan shown for this statement (a data change, or EXPLAIN itself).')));

      // الأرقام: صفوف، زمن، نوع العملية، الفهرس
      var scanType = tags.search ? LAB.t('بحث بالفهرس', 'index seek') : tags.scan ? LAB.t('مسح كامل', 'full scan') : '—';
      // عدد الصفوف المتغيّرة يُعرض فقط لعبارة تعديل بيانات: SELECT لا يغيّر شيئًا.
      var stmts = LAB.splitStatements(sql);
      var isWrite = /^\s*(insert|update|delete|replace|create|drop|alter|vacuum|reindex)/i.test(stmts[stmts.length - 1] || '');
      api.metric([
        { value: LAB.fmt(rows), label: LAB.t('صفوف راجعة', 'rows returned') },
        { value: LAB.ms(res.ms), label: LAB.t('زمن التنفيذ', 'elapsed'), sub: LAB.t('قياس حقيقي', 'measured') },
        { value: scanType, label: LAB.t('طريقة القراءة', 'access path'), tone: tags.search ? 'ok' : tags.scan ? 'warn' : null },
        { value: tags.index ? h.esc(tags.index) : (tags.auto ? LAB.t('فهرس تلقائي', 'auto index') : '—'), label: LAB.t('الفهرس المستخدم', 'index used') },
        isWrite ? { value: LAB.fmt(res.changes), label: LAB.t('صفوف تغيّرت', 'rows changed') } : null
      ]);

      // المخطّط بيتغيّر مع أي DDL في النص، مش مع آخر عبارة بس.
      var ddl = stmts.some(function (x) { return /^\s*(create|drop|alter|vacuum|reindex)/i.test(x); });
      if (isWrite || ddl) drawSchema();
      if (s.check) {
        var verdict;
        try { verdict = s.check({ res: res, set: set, plan: plan, tags: tags, session: session, sql: sql, api: api }); }
        catch (e) { verdict = { ok: false, msg: e.message }; }
        if (verdict) feedback(verdict.ok ? 'ok' : 'bad', verdict.msg || (verdict.ok ? LAB.t('تمام.', 'Correct.') : LAB.t('جرّب تاني.', 'Try again.')));
      } else {
        feedback('info', LAB.t('تم التنفيذ على المحرّك.', 'Executed on the engine.'));
      }
    }

    drawSchema();
    feedback('info', LAB.t('عدّل الاستعلام وشغّله بـ Ctrl+Enter.', 'Edit the query and run it with Ctrl+Enter.'));
    if (s.autorun !== false && s.query) run(s.query);

    // أدوات إضافية خاصة بالمحطة (زر إنشاء فهرس، تبديل قيد…)
    if (s.tools) s.tools({ api: api, session: function () { return session; }, run: run, setQuery: function (q) { ed.set(q); }, redrawSchema: drawSchema, editor: ed });
  }

  /* ---------------- التوجيه ---------------- */
  function render() {
    stopAll();
    var m = /^#\/s(\d+)$/.exec(location.hash || '');
    var num = m ? Number(m[1]) : 0;
    document.documentElement.lang = LAB.lang;
    document.documentElement.dir = LAB.lang === 'ar' ? 'rtl' : 'ltr';
    app.innerHTML = headerHTML() + (num ? stationHTML(num) : homeHTML());

    app.querySelectorAll('.langswitch button').forEach(function (b) {
      b.addEventListener('click', function () {
        var l = b.getAttribute('data-lang');
        if (l === LAB.lang) return;
        LAB.lang = l; writeLS(LS_LANG, l); render();
      });
    });
    var dl = document.getElementById('defLangBtn');
    if (dl) dl.addEventListener('click', function () {
      // تبديل اللغة الافتراضية: هي اللغة التي يفتح بها المختبر في كل مرة.
      var next = LAB.defaultLang === 'ar' ? 'en' : 'ar';
      LAB.defaultLang = next; writeLS(LS_DEF, next); writeLS(LS_LANG, next);
      LAB.lang = next; render();
    });

    if (num) {
      var s = byNum(num);
      document.title = (s ? LAB.pick(s.title) : '') + ' · ' + LAB.t('مختبر قواعد البيانات', 'Databases Lab');
      initStation(num);
      var railEl = app.querySelector('.rail'), onEl = app.querySelector('.rail a.on');
      if (railEl && onEl) { try { onEl.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {} }
      var prev = document.getElementById('prevBtn'), next = document.getElementById('nextBtn'), all = document.getElementById('allBtn');
      if (prev) prev.addEventListener('click', function () { location.hash = '#/s' + (num - 1); });
      if (next) next.addEventListener('click', function () { location.hash = '#/s' + (num + 1); });
      if (all) all.addEventListener('click', function () { location.hash = '#/'; });
    } else {
      document.title = LAB.t('مختبر قواعد البيانات', 'Databases Lab');
      bindIndex();
    }
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', render);
  window.addEventListener('keydown', function (e) {
    var m = /^#\/s(\d+)$/.exec(location.hash || '');
    if (!m) return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    var n = Number(m[1]);
    if (e.key === 'ArrowRight' && n < LAB.stations.length) location.hash = '#/s' + (n + 1);
    if (e.key === 'ArrowLeft' && n > 1) location.hash = '#/s' + (n - 1);
  });

  /* ---------------- الإقلاع: المحرّك أولًا ثم الرسم ---------------- */
  function boot() {
    app.innerHTML = '<div class="boot"><div class="bootin"><span class="spin"></span>' +
      LAB.t('بنجهّز محرّك SQLite…', 'Starting the SQLite engine…') + '</div></div>';
    LAB.sqlInit().then(function () {
      render();
    }).catch(function (e) {
      app.innerHTML = '<div class="boot"><div class="bootin">' + LAB.t('المحرّك لم يبدأ: ', 'Engine failed to start: ') + LAB.h.esc(e.message) + '</div></div>';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
