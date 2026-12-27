// ==========================================================================
// محرّك قواعد البيانات — غلاف حول SQLite المترجم إلى WebAssembly (sql.js)
// مسؤول عن أربعة أشياء:
//   1) تحميل محرّك SQLite الحقيقي من داخل الملف نفسه (بدون شبكة).
//   2) فتح جلسة (اتصال) على قاعدة بيانات جديدة، وتشغيل السكربت التمهيدي.
//   3) تشغيل استعلام وإرجاع: الأعمدة، الصفوف، الزمن الحقيقي، الخطأ الحقيقي.
//   4) قراءة ما فعله المحرّك فعلًا: خطة التنفيذ (EXPLAIN QUERY PLAN)،
//      كود الآلة الافتراضية (EXPLAIN)، الفهارس، الإحصاءات، والمخطّط.
// كل الأرقام المعروضة في المحطات تأتي من هنا، ما عدا ما يُوسم صراحة «نموذج».
// ==========================================================================
(function () {
  'use strict';
  var LAB = (window.LAB = window.LAB || { stations: [] });

  /* ---------------- تحميل المحرّك ---------------- */
  var WASM = null;
  function wasmBinary() {
    if (WASM) return WASM;
    var el = document.getElementById('sql-wasm-b64');
    var s = (el ? el.textContent : '').replace(/\s+/g, '');
    var bin = atob(s), n = bin.length, u8 = new Uint8Array(n);
    for (var i = 0; i < n; i++) u8[i] = bin.charCodeAt(i);
    WASM = u8;
    return u8;
  }

  var readyPromise = null;
  LAB.sqlInit = function () {
    if (readyPromise) return readyPromise;
    readyPromise = initSqlJs({ wasmBinary: wasmBinary() }).then(function (SQL) {
      LAB.SQL = SQL;
      LAB.sqlVersion = (function () {
        var d = new SQL.Database();
        var v = d.exec('select sqlite_version()')[0].values[0][0];
        d.close();
        return v;
      })();
      return SQL;
    });
    return readyPromise;
  };

  /* ---------------- تقسيم نص SQL إلى عبارات ----------------
     المحرّك يقبل عدة عبارات في نص واحد، لكن خطة التنفيذ تحتاج عبارة واحدة.
     الفصل هنا يحترم علامات التنصيص والتعليقات حتى لا يُقطع نص داخلها. */
  LAB.splitStatements = function (sql) {
    var out = [], cur = '', i = 0, n = sql.length;
    var q = null, inTrigger = false;
    while (i < n) {
      var c = sql[i], d = sql[i + 1];
      if (q) {
        cur += c;
        if (c === q) {
          if (d === q) { cur += d; i += 2; continue; }
          q = null;
        }
        i++; continue;
      }
      if (c === '-' && d === '-') { var e = sql.indexOf('\n', i); if (e < 0) e = n; cur += sql.slice(i, e); i = e; continue; }
      if (c === '/' && d === '*') { var f = sql.indexOf('*/', i + 2); if (f < 0) f = n; cur += sql.slice(i, f + 2); i = f + 2; continue; }
      if (!cur.trim() && /^create\s+trigger/i.test(sql.slice(i, i + 15))) inTrigger = true;
      if (c === "'" || c === '"' || c === '`') { q = c; cur += c; i++; continue; }
      if (c === ';') {
        // جسم الـtrigger فيه فواصل منقوطة داخل BEGIN…END: العبارة ما تخلصش غير بعد END.
        if (inTrigger && !/\bEND\s*$/i.test(cur.trim())) { cur += c; i++; continue; }
        if (cur.trim()) { out.push(cur.trim()); if (/^\s*create\s+trigger/i.test(cur.trim())) inTrigger = false; }
        cur = ''; i++; continue;
      }
      cur += c; i++;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  };

  /* ---------------- جلسة = اتصال واحد على قاعدة بيانات ---------------- */
  function Session(seed) {
    this.db = new LAB.SQL.Database();
    this.seed = seed || '';
    this.log = [];            // سجل كل ما نُفّذ على هذه الجلسة
    try { this.db.run('PRAGMA foreign_keys = ON'); } catch (e) {}
    if (this.seed) {
      try { this.db.run(this.seed); }
      catch (e) { console.error('seed failed', e); this.seedError = e.message; }
    }
  }
  LAB.Session = Session;

  // تشغيل نص SQL: يُرجع مجموعة نتائج لكل عبارة أرجعت صفوفًا،
  // والزمن بالمللي ثانية مقاسًا بساعة المتصفح، والخطأ كما قاله المحرّك.
  Session.prototype.run = function (sql, params) {
    var t0 = performance.now(), out = { ok: true, sets: [], changes: 0, error: null, sql: sql };
    try {
      if (params) { var st = this.db.prepare(sql); st.bind(params); var sets = []; var cols = st.getColumnNames(); var rows = []; while (st.step()) rows.push(st.get()); sets.push({ columns: cols, values: rows }); st.free(); out.sets = sets; }
      else out.sets = this.db.exec(sql);
      out.changes = this.db.getRowsModified();
    } catch (e) {
      out.ok = false;
      out.error = e && e.message ? e.message : String(e);
    }
    out.ms = performance.now() - t0;
    this.log.push({ sql: sql, ok: out.ok, ms: out.ms, error: out.error });
    return out;
  };

  // متوسط زمن عدة تشغيلات (للاستعلامات القرائية فقط). القيمة المعروضة
  // هي الوسيط الحقيقي لخمس محاولات، لأن أول محاولة تحتاج تسخين.
  Session.prototype.time = function (sql, reps) {
    reps = reps || 5;
    var times = [];
    for (var i = 0; i < reps; i++) {
      var t0 = performance.now();
      try { this.db.exec(sql); } catch (e) { return null; }
      times.push(performance.now() - t0);
    }
    times.sort(function (a, b) { return a - b; });
    return times[Math.floor(times.length / 2)];
  };

  // خطة التنفيذ كما يطبعها المحرّك نفسه.
  Session.prototype.plan = function (sql) {
    // لو النص فيه عدة عبارات، نخطّط آخر عبارة ترجّع صفوف (أو أول عبارة لو مفيش).
    var all = LAB.splitStatements(sql);
    var st = null;
    for (var i = all.length - 1; i >= 0; i--) {
      if (/^\s*(select|with)/i.test(all[i])) { st = all[i]; break; }
    }
    if (!st) st = all[0];
    if (!st || !/^\s*(select|with|insert|update|delete|replace)/i.test(st)) return [];
    try {
      var r = this.db.exec('EXPLAIN QUERY PLAN ' + st);
      if (!r.length) return [];
      return r[0].values.map(function (v) {
        return { id: v[0], parent: v[1], detail: String(v[3] !== undefined ? v[3] : v[2]) };
      });
    } catch (e) { return []; }
  };

  // كود الآلة الافتراضية (VDBE) — البرنامج الفعلي الذي ينفّذه المحرّك.
  Session.prototype.vdbe = function (sql) {
    var st = LAB.splitStatements(sql)[0];
    if (!st) return [];
    try {
      var r = this.db.exec('EXPLAIN ' + st);
      if (!r.length) return [];
      return r[0].values.map(function (v) {
        return { addr: v[0], opcode: v[1], p1: v[2], p2: v[3], p3: v[4], p4: v[5], p5: v[6], comment: v[7] };
      });
    } catch (e) { return []; }
  };

  // المخطّط الحقيقي: الجداول والأعمدة وعدد الصفوف، والفهارس، والقيود.
  Session.prototype.schema = function () {
    var self = this, out = [];
    var r = this.db.exec("SELECT type,name,sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'view' THEN 1 WHEN 'index' THEN 2 ELSE 3 END, name");
    if (!r.length) return out;
    r[0].values.forEach(function (v) {
      var type = v[0], name = v[1], sql = v[2] || '';
      var o = { type: type, name: name, sql: sql, cols: [], rows: null, indexed: false };
      if (type === 'table') {
        try {
          var c = self.db.exec('PRAGMA table_info(' + JSON.stringify(name) + ')');
          o.cols = (c[0] ? c[0].values : []).map(function (x) {
            return { name: x[1], type: x[2] || '', notnull: !!x[3], pk: !!x[5] };
          });
          var cnt = self.db.exec('SELECT count(*) FROM ' + quoteIdent(name));
          o.rows = cnt[0].values[0][0];
        } catch (e) {}
      }
      if (type === 'index') {
        try {
          var ii = self.db.exec('PRAGMA index_info(' + JSON.stringify(name) + ')');
          o.cols = (ii[0] ? ii[0].values : []).map(function (x) { return { name: x[2] }; });
        } catch (e) {}
      }
      out.push(o);
    });
    return out;
  };

  Session.prototype.indexes = function (table) {
    try {
      var l = this.db.exec('PRAGMA index_list(' + JSON.stringify(table) + ')');
      if (!l.length) return [];
      var self = this;
      return l[0].values.map(function (v) {
        var info = self.db.exec('PRAGMA index_info(' + JSON.stringify(v[1]) + ')');
        return {
          name: v[1], unique: !!v[2], origin: v[3],
          cols: (info[0] ? info[0].values : []).map(function (x) { return x[2]; })
        };
      });
    } catch (e) { return []; }
  };

  // إحصاءات المحرّك عن توزيع القيم (بعد ANALYZE) — أساس قرار المُحسِّن.
  Session.prototype.stats = function () {
    try {
      this.db.run('ANALYZE');
      var r = this.db.exec("SELECT tbl,idx,stat FROM sqlite_stat1");
      if (!r.length) return [];
      return r[0].values.map(function (v) { return { table: v[0], index: v[1], stat: v[2] }; });
    } catch (e) { return []; }
  };

  // نسخة بايتية كاملة من قاعدة البيانات — تُستخدم في محطات النسخ الاحتياطي.
  Session.prototype.snapshot = function () { return this.db.export(); };
  LAB.restore = function (bytes) {
    var s = Object.create(Session.prototype);
    s.db = new LAB.SQL.Database(bytes);
    s.log = [];
    return s;
  };

  // ترجمة شرح الخطة إلى وسم مفهوم: مسح كامل، بحث بالفهرس، فرز، إلخ.
  LAB.planTags = function (plan) {
    var tags = { scan: null, search: null, index: null, sort: false, covering: false, temp: false, auto: false, subquery: false, multi: false, bloom: false };
    (plan || []).forEach(function (p) {
      var d = p.detail || '';
      if (/^SCAN /.test(d)) tags.scan = (tags.scan || []).concat([d.replace(/^SCAN /, '')]);
      if (/^SEARCH /.test(d)) {
        tags.search = (tags.search || []).concat([d.replace(/^SEARCH /, '')]);
        if (/AUTOMATIC (?:COVERING )?INDEX/.test(d)) { tags.auto = true; }
        else {
          var m = /USING (?:COVERING )?INDEX (\S+)/.exec(d);
          if (m) tags.index = m[1];
          else if (/USING INTEGER PRIMARY KEY/.test(d)) tags.index = LAB.t('مفتاح الصف (rowid)', 'rowid (PK)');
        }
        if (/COVERING INDEX/.test(d)) tags.covering = true;
      }
      if (/USE TEMP B-TREE/.test(d)) { tags.sort = true; tags.temp = true; }
      if (/SUBQUERY/.test(d)) tags.subquery = true;
      if (/MULTI-INDEX OR/.test(d)) tags.multi = true;
      if (/BLOOM FILTER/.test(d)) tags.bloom = true;
    });
    return tags;
  };

  function quoteIdent(n) { return '"' + String(n).replace(/"/g, '""') + '"'; }
  LAB.quoteIdent = quoteIdent;

  /* ---------------- مكوّنات مشتركة تُستخدم داخل المحطات ---------------- */
  var h = (LAB.h = {});

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  h.el = el;

  // شبكة نتائج: رأس + صفوف، مع تمرير أفقي وعدّاد صفوف.
  // القيم NULL تظهر بوسم خاص لأنها ليست نصًا فارغًا في SQL.
  h.grid = function (set, opts) {
    opts = opts || {};
    var wrap = el('div', 'gridwrap');
    if (!set || !set.columns) { wrap.appendChild(el('div', 'gridempty', LAB.t('لا صفوف', 'No rows'))); return wrap; }
    var max = opts.max || 200;
    var t = el('table', 'rgrid');
    var thead = el('thead');
    var tr = el('tr');
    set.columns.forEach(function (c) { tr.appendChild(el('th', null, esc(c))); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = el('tbody');
    set.values.slice(0, max).forEach(function (row) {
      var r = el('tr');
      row.forEach(function (v) {
        var td = el('td');
        if (v === null) { td.className = 'null'; td.textContent = 'NULL'; }
        else if (typeof v === 'number') { td.className = 'num'; td.textContent = LAB.fmt(v, Number.isInteger(v) ? 0 : 3); }
        else { td.textContent = String(v); }
        r.appendChild(td);
      });
      tb.appendChild(r);
    });
    t.appendChild(tb); wrap.appendChild(t);
    var more = set.values.length - max;
    wrap.appendChild(el('div', 'gridfoot', LAB.t(
      'عدد الصفوف: ' + LAB.fmt(set.values.length) + (more > 0 ? ' · يظهر أول ' + LAB.fmt(max) : ''),
      'Rows: ' + LAB.fmt(set.values.length) + (more > 0 ? ' · showing first ' + LAB.fmt(max) : ''))));
    return wrap;
  };

  // شجرة خطة التنفيذ: كل سطر من EXPLAIN QUERY PLAN بمسافة حسب مستواه،
  // مع وسم يوضّح نوع العملية (مسح / بحث بالفهرس / فرز).
  h.plan = function (plan, opts) {
    opts = opts || {};
    var box = el('div', 'planbox');
    if (!plan || !plan.length) { box.appendChild(el('div', 'gridempty', LAB.t('لا خطة لهذه العبارة', 'No plan for this statement'))); return box; }
    var byId = {};
    plan.forEach(function (p) { byId[p.id] = p; });
    plan.forEach(function (p) {
      var depth = 0, cur = p;
      while (cur && cur.parent) { depth++; cur = byId[cur.parent]; if (depth > 8) break; }
      var d = p.detail;
      var kind = /^SCAN/.test(d) ? 'scan' : /^SEARCH/.test(d) ? 'search' : /TEMP B-TREE/.test(d) ? 'sort' : 'other';
      var row = el('div', 'planrow ' + kind);
      row.style.paddingInlineStart = (depth * 16 + 8) + 'px';
      row.innerHTML = '<span class="pk">' + esc(kindLabel(kind)) + '</span><span class="pd" dir="ltr">' + esc(d) + '</span>';
      box.appendChild(row);
    });
    return box;
  };
  function kindLabel(k) {
    if (k === 'scan') return LAB.t('مسح', 'scan');
    if (k === 'search') return LAB.t('بحث', 'seek');
    if (k === 'sort') return LAB.t('فرز', 'sort');
    return LAB.t('خطوة', 'step');
  }

  // شريط بطاقات الأرقام: قيمة + عنوان + وحدة.
  h.metrics = function (host, items) {
    host.innerHTML = '';
    items.forEach(function (m) {
      if (!m) return;
      var d = el('div', 'metric' + (m.tone ? ' ' + m.tone : ''));
      d.innerHTML = '<span class="mv" dir="ltr">' + m.value + '</span><span class="ml">' + m.label + '</span>' +
        (m.sub ? '<span class="ms">' + m.sub + '</span>' : '');
      host.appendChild(d);
    });
  };

  h.esc = esc;
  LAB.esc = esc;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  // محرّر SQL: textarea بسيط باتجاه LTR دائمًا، مع Ctrl+Enter للتشغيل.
  // لا محرّر أكواد خارجي: الملف لازم يشتغل offline بدون مكتبات.
  h.editor = function (host, opts) {
    var box = el('div', 'sqlbox');
    var ta = document.createElement('textarea');
    ta.className = 'sql';
    ta.dir = 'ltr';
    ta.spellcheck = false;
    ta.value = opts.value || '';
    ta.rows = opts.rows || 5;
    box.appendChild(ta);
    host.appendChild(box);
    ta.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); if (opts.onrun) opts.onrun(ta.value); }
    });
    return { el: ta, get value() { return ta.value; }, set: function (v) { ta.value = v; } };
  };

  // زرّان: تشغيل، وإظهار الحل. الحل ظاهر دائمًا في التدريب لا في الاختبار.
  h.runbar = function (host, o) {
    var bar = el('div', 'runbar');
    var b = el('button', 'btn primary', LAB.t('▶ شغّل', '▶ Run'));
    bar.appendChild(b);
    var extra = [];
    if (o.onhint) {
      var hb = el('button', 'btn ghost', LAB.t('تلميح', 'Hint'));
      hb.addEventListener('click', function () { o.onhint(); });
      bar.appendChild(hb);
    }
    if (o.onsolution) {
      var sb = el('button', 'btn ghost', LAB.t('الحل', 'Solution'));
      sb.addEventListener('click', function () { o.onsolution(); });
      bar.appendChild(sb);
    }
    if (o.onreset) {
      var rb = el('button', 'btn ghost', LAB.t('إعادة', 'Reset'));
      rb.addEventListener('click', function () { o.onreset(); });
      bar.appendChild(rb);
    }
    host.appendChild(bar);
    b.addEventListener('click', function () { if (o.onrun) o.onrun(); });
    return { btn: b, add: function (x) { bar.appendChild(x); extra.push(x); } };
  };
})();
