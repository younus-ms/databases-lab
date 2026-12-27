// ==========================================================================
// أدوات التزامن — لاعب سيناريوهات بجلسين (A وB) على محرّك SQLite حقيقي.
// الأمانة: كل جلسة عندها قاعدة بيانات SQLite حقيقية كاملة، وكل عبارة تُنفّذ
// على المحرّك فعلًا. لكن <b>تنسيق التنفيذ بين الجلسات</b> (مين بيشوف إيه وامتى،
// وأقفال الكاتب الواحد) نموذج تعليمي مبني على قواعد SQLite الموثّقة:
//   - كاتب واحد في اللحظة الواحدة (SQLite لا يسمح بكتّابين متزامنين).
//   - المستويات: read_uncommitted / read_committed / repeatable / snapshot.
// ما هو حقيقي: البيانات، أخطاء المحرّك، نتائج القراءة، وكل عبارة SQL.
// ما هو نموذج: لحظة ظهور بيانات جلسة لجلسة أخرى، وطابور الأقفال، وكشف الجمود.
// ==========================================================================
(function () {
  'use strict';
  var LAB = (window.LAB = window.LAB || { stations: [] });

  LAB.ISO = [
    { id: 'read_uncommitted', ar: 'قراءة غير مُلتزَمة', en: 'READ UNCOMMITTED' },
    { id: 'read_committed', ar: 'قراءة مُلتزَمة', en: 'READ COMMITTED' },
    { id: 'repeatable', ar: 'قراءة قابلة للتكرار', en: 'REPEATABLE READ' },
    { id: 'snapshot', ar: 'لقطة (Snapshot)', en: 'SNAPSHOT' }
  ];
  LAB.isoName = function (id) {
    var o = LAB.ISO.filter(function (x) { return x.id === id; })[0] || LAB.ISO[1];
    return LAB.pick(o);
  };

  function isWrite(sql) { return /^\s*(insert|update|delete|replace|create|drop|alter)/i.test(sql); }

  /* ---------------- محرّك الجلستين ---------------- */
  LAB.txn = function (cfg) {
    var SQL = LAB.SQL;
    var base = new SQL.Database();
    base.run(cfg.seed);
    var committedBytes = base.export();
    var iso = cfg.iso || 'read_committed';
    var S = {};
    (cfg.sessions || ['A', 'B']).forEach(function (id) {
      S[id] = { id: id, db: new SQL.Database(committedBytes), inTxn: false, pending: [], dirty: [] };
    });

    function rebuild(id) { S[id].db = new SQL.Database(committedBytes); }
    function rebuildAll() { Object.keys(S).forEach(function (k) { if (!S[k].inTxn) rebuild(k); }); }

    var api = {
      sessions: S,
      iso: function (v) { if (v) iso = v; return iso; },
      state: function (id, sql) {
        try {
          var r = S[id].db.exec(sql || 'SELECT 1');
          return r.length ? { columns: r[0].columns, values: r[0].values } : { columns: [], values: [] };
        } catch (e) { return { columns: ['error'], values: [[e.message]] }; }
      },
      committed: function (sql) {
        var d = new SQL.Database(committedBytes);
        try {
          var r = d.exec(sql || 'SELECT 1');
          var out = r.length ? { columns: r[0].columns, values: r[0].values } : { columns: [], values: [] };
          d.close();
          return out;
        } catch (e) { d.close(); return { columns: ['error'], values: [[e.message]] }; }
      },
      begin: function (id) {
        var s = S[id];
        if (s.inTxn) return { ok: false, error: LAB.t('الجلسة ' + id + ' داخل معاملة بالفعل.', 'Session ' + id + ' is already in a transaction.') };
        s.inTxn = true; s.pending = [];
        // في اللقطة والقابلة للتكرار: الجلسة تحتفظ بنسختها الحالية (لقطة وقت البدء).
        return { ok: true };
      },
      exec: function (id, sql) {
        var s = S[id];
        // تحت القراءة الملتزمة: كل عبارة قراءة ترى آخر ما التُزم.
        if (s.inTxn && iso === 'read_committed' && !isWrite(sql)) rebuild(id);
        try {
          s.db.run(sql);
        } catch (e) {
          return { ok: false, error: e.message };
        }
        if (s.inTxn && isWrite(sql)) {
          s.pending.push(sql);
          // تحت القراءة غير الملتزمة: الكتابة تظهر للآخرين قبل الالتزام (قراءة قذرة).
          if (iso === 'read_uncommitted') {
            Object.keys(S).forEach(function (k) {
              if (k === id) return;
              try { S[k].db.run(sql); S[k].dirty.push(sql); } catch (e) {}
            });
          }
        }
        return { ok: true };
      },
      commit: function (id) {
        var s = S[id];
        if (!s.inTxn) return { ok: false, error: LAB.t('مفيش معاملة مفتوحة.', 'No open transaction.') };
        // الالتزام الحقيقي: نطبّق عبارات الجلسة على النسخة الملتزمة.
        var d = new SQL.Database(committedBytes);
        try {
          s.pending.forEach(function (q) { d.run(q); });
          committedBytes = d.export();
        } catch (e) { d.close(); return { ok: false, error: e.message }; }
        d.close();
        s.inTxn = false; s.pending = []; s.dirty = [];
        // غيرها: لو مش في معاملة يشوف الجديد فورًا؛ ولو في معاملة:
        //   قراءة ملتزمة → يشوف الجديد في عبارته التالية؛
        //   قابلة للتكرار/لقطة → يفضل على نسخته لحد ما يخلص.
        Object.keys(S).forEach(function (k) {
          if (k === id) { rebuild(k); return; }
          var o = S[k];
          if (!o.inTxn) rebuild(k);
          else if (iso === 'read_committed') rebuild(k);
        });
        return { ok: true };
      },
      rollback: function (id) {
        var s = S[id];
        s.inTxn = false; s.pending = [];
        rebuild(id);
        if (s.dirty.length) { rebuildAll(); s.dirty = []; }
        return { ok: true };
      },
      reset: function () {
        Object.keys(S).forEach(function (k) { S[k].inTxn = false; S[k].pending = []; S[k].dirty = []; rebuild(k); });
      }
    };
    return api;
  };

  /* ---------------- لاعب السيناريو ---------------- */
  // cfg: { seed, steps:[{s:'A',op:'begin'|'exec'|'commit'|'rollback', sql, note:{ar,en}}],
  //        tables:['items'], iso, showCommitted:true, title }
  LAB.txnPlayer = function (api, cfg) {
    var h = api.h;
    var engine = LAB.txn({ seed: cfg.seed, iso: cfg.iso || 'read_committed' });
    var step = 0;
    var timeline = [];

    var bar = h.el('div', 'ctl');
    bar.innerHTML = '<div class="ctl-head"><span class="ctl-label">' + api.t('مستوى العزل', 'Isolation level') + '</span><span class="ctl-val" id="isoVal"></span></div>';
    var sel = document.createElement('select');
    sel.className = 'search';
    LAB.ISO.forEach(function (o) {
      var op = document.createElement('option');
      op.value = o.id; op.textContent = LAB.pick(o);
      if (o.id === (cfg.iso || 'read_committed')) op.selected = true;
      sel.appendChild(op);
    });
    sel.addEventListener('change', function () {
      engine.iso(sel.value);
      document.getElementById('isoVal').textContent = LAB.isoName(sel.value);
      draw();
    });
    bar.appendChild(sel);
    api.panel.appendChild(bar);
    document.getElementById('isoVal').textContent = LAB.isoName(sel.value);

    var btns = h.el('div', 'runbar');
    var bNext = h.el('button', 'btn primary', api.t('▶ الخطوة التالية', '▶ Next step'));
    var bAll = h.el('button', 'btn ghost', api.t('نفّذ الكل', 'Run all'));
    var bReset = h.el('button', 'btn ghost', api.t('أعد من الأول', 'Restart'));
    btns.appendChild(bNext); btns.appendChild(bAll); btns.appendChild(bReset);
    api.panel.appendChild(btns);

    var timelineBox = h.el('div', 'timeline');
    api.panel.appendChild(timelineBox);
    var stage = h.el('div', 'txnstage');
    api.stageEl.appendChild(stage);

    function applyStep() {
      if (step >= cfg.steps.length) return false;
      var st = cfg.steps[step];
      var res;
      if (st.op === 'begin') res = engine.begin(st.s);
      else if (st.op === 'commit') res = engine.commit(st.s);
      else if (st.op === 'rollback') res = engine.rollback(st.s);
      else res = engine.exec(st.s, st.sql);
      timeline.push({ step: step, s: st.s, op: st.op, sql: st.sql, note: st.note, ok: res.ok, error: res.error });
      step++;
      return true;
    }

    function drawTimeline() {
      timelineBox.innerHTML = '';
      cfg.steps.forEach(function (st, i) {
        var done = i < step;
        var d = h.el('div', 'tstep' + (done ? ' done' : '') + (st.s === 'A' ? ' a' : ' b'));
        var label = st.op === 'exec' ? st.sql : api.t(st.op === 'begin' ? 'BEGIN' : st.op === 'commit' ? 'COMMIT' : 'ROLLBACK', st.op.toUpperCase());
        var tl = timeline[i];
        d.innerHTML = '<span class="ts-s">' + st.s + '</span><span class="ts-t" dir="ltr">' + h.esc(String(label).slice(0, 90)) + '</span>' +
          (tl && !tl.ok ? '<span class="tag bad">' + h.esc(tl.error) + '</span>' : '');
        if (done && st.note) d.appendChild(h.el('div', 'ts-note', api.pick(st.note)));
        timelineBox.appendChild(d);
      });
    }

    function drawStage() {
      stage.innerHTML = '';
      var iso = engine.iso();
      (cfg.tables || []).forEach(function (t) {
        var row = h.el('div', 'two');
        ['A', 'B'].forEach(function (sid) {
          var box = h.el('div', 'sessbox');
          var st = engine.sessions[sid];
          box.innerHTML = '<div class="sb-head"><b>' + api.t('الجلسة ', 'Session ') + sid + '</b>' +
            (st.inTxn ? '<span class="tag warn">' + api.t('داخل معاملة', 'in transaction') + '</span>' : '<span class="tag ok">' + api.t('لا معاملة', 'idle') + '</span>') +
            (st.dirty.length ? '<span class="tag bad">' + api.t('بيانات غير ملتزمة', 'uncommitted') + '</span>' : '') + '</div>';
          var data = engine.state(sid, 'SELECT * FROM ' + t + ' ORDER BY 1');
          box.appendChild(h.grid(data, { max: 12 }));
          row.appendChild(box);
        });
        stage.appendChild(row);
      });
      var com = h.el('div', 'sessbox committed');
      com.innerHTML = '<div class="sb-head"><b>' + api.t('البيانات الملتزمة (اللي بتشوفها أي جلسة جديدة)', 'Committed data (what a new session sees)') + '</b></div>';
      com.appendChild(h.grid(engine.committed('SELECT * FROM ' + (cfg.tables || ['x'])[0] + ' ORDER BY 1'), { max: 12 }));
      stage.appendChild(com);
      api.metric([
        { value: String(step) + ' / ' + cfg.steps.length, label: api.t('الخطوات', 'steps') },
        { value: LAB.isoName(iso), label: api.t('مستوى العزل', 'isolation') },
        { value: String(timeline.filter(function (x) { return !x.ok; }).length), label: api.t('أخطاء المحرّك', 'engine errors'), tone: 'bad' }
      ]);
    }

    function draw() { drawTimeline(); drawStage(); }

    bNext.addEventListener('click', function () { if (applyStep()) draw(); });
    bAll.addEventListener('click', function () { while (applyStep()) {} draw(); });
    bReset.addEventListener('click', function () { step = 0; timeline = []; engine.reset(); draw(); });
    draw();
    return { engine: engine, step: applyStep, draw: draw };
  };

  /* ---------------- لاعب الأقفال والجمود ----------------
     كل خطوة: { s:'A'|'B', res:'row1'|'DB', lock:'SHARED'|'RESERVED'|'EXCLUSIVE'|'release', note }
     القفل على مستوى المورد (صف/جدول). الجمود = انتظار دائري بين جلستين. */
  LAB.lockPlayer = function (api, cfg) {
    var h = api.h;
    var steps = cfg.steps;
    var step = 0, log = [];
    var res = {};
    function R(name) {
      if (!res[name]) res[name] = { SHARED: [], RESERVED: null, EXCLUSIVE: null };
      return res[name];
    }
    function sessionLock(s) {
      var out = [];
      Object.keys(res).forEach(function (k) {
        var r = res[k];
        if (r.EXCLUSIVE === s) out.push(k + ':EXCL');
        else if (r.RESERVED === s) out.push(k + ':RESV');
        else if (r.SHARED.indexOf(s) >= 0) out.push(k + ':SHARED');
      });
      return out.length ? out.join(' ') : 'UNLOCKED';
    }
    function grant(s, name, lock) {
      var r = R(name);
      if (lock === 'SHARED') {
        if (r.EXCLUSIVE && r.EXCLUSIVE !== s) return { ok: false, wait: r.EXCLUSIVE };
        if (r.SHARED.indexOf(s) < 0) r.SHARED.push(s);
        return { ok: true };
      }
      if (lock === 'RESERVED') {
        if (r.RESERVED && r.RESERVED !== s) return { ok: false, wait: r.RESERVED };
        if (r.EXCLUSIVE && r.EXCLUSIVE !== s) return { ok: false, wait: r.EXCLUSIVE };
        r.RESERVED = s;
        return { ok: true };
      }
      if (lock === 'EXCLUSIVE') {
        if (r.EXCLUSIVE && r.EXCLUSIVE !== s) return { ok: false, wait: r.EXCLUSIVE };
        var others = r.SHARED.filter(function (x) { return x !== s; });
        if (others.length) return { ok: false, wait: others[0] };
        r.EXCLUSIVE = s; r.RESERVED = s;
        r.SHARED = r.SHARED.filter(function (x) { return x === s; });
        return { ok: true };
      }
      if (lock === 'release') {
        r.SHARED = r.SHARED.filter(function (x) { return x !== s; });
        if (r.RESERVED === s) r.RESERVED = null;
        if (r.EXCLUSIVE === s) r.EXCLUSIVE = null;
        return { ok: true };
      }
      return { ok: false, wait: null };
    }
    var btns = h.el('div', 'runbar');
    var bNext = h.el('button', 'btn primary', api.t('▶ الخطوة التالية', '▶ Next step'));
    var bReset = h.el('button', 'btn ghost', api.t('أعد من الأول', 'Restart'));
    btns.appendChild(bNext); btns.appendChild(bReset);
    api.panel.appendChild(btns);
    var tlBox = h.el('div', 'timeline');
    api.panel.appendChild(tlBox);
    var stage = h.el('div', 'txnstage');
    api.stageEl.appendChild(stage);

    function applyStep() {
      if (step >= steps.length) return false;
      var s = steps[step];
      var r = grant(s.s, s.res || 'DB', s.lock);
      log.push({ s: s.s, res: s.res || 'DB', lock: s.lock, ok: r.ok, wait: r.wait, note: s.note });
      step++;
      return true;
    }
    function deadlock() {
      // رسم بياني للانتظار: A ينتظر B وB ينتظر A (على أي مورد) = دورة.
      var edges = {};
      log.filter(function (x) { return !x.ok && x.wait; }).forEach(function (x) { edges[x.s] = x.wait; });
      return !!(edges.A && edges.A === 'B' && edges.B && edges.B === 'A');
    }
    function draw() {
      tlBox.innerHTML = '';
      steps.forEach(function (s, i) {
        var done = i < step, l = log[i];
        var d = h.el('div', 'tstep' + (done ? ' done' : '') + (s.s === 'A' ? ' a' : ' b'));
        d.innerHTML = '<span class="ts-s">' + s.s + '</span><span class="ts-t" dir="ltr">' + h.esc((s.res || 'DB') + ' · ' + s.lock) + '</span>' +
          (l && !l.ok ? '<span class="tag bad">' + api.t('ينتظر ', 'waits for ') + (l.wait || '?') + '</span>' : '') +
          (l && l.ok ? '<span class="tag ok">' + api.t('أُخِذ', 'granted') + '</span>' : '');
        if (done && s.note) d.appendChild(h.el('div', 'ts-note', api.pick(s.note)));
        tlBox.appendChild(d);
      });
      stage.innerHTML = '';
      var row = h.el('div', 'two');
      ['A', 'B'].forEach(function (sid) {
        var b = h.el('div', 'sessbox');
        var lk = sessionLock(sid);
        var cls = lk === 'UNLOCKED' ? 'ok' : /EXCL/.test(lk) ? 'bad' : 'warn';
        b.innerHTML = '<div class="sb-head"><b>' + api.t('الجلسة ', 'Session ') + sid + '</b>' +
          '<span class="tag ' + cls + '" dir="ltr">' + lk + '</span></div>' +
          '<div class="lockbar ' + (lk === 'UNLOCKED' ? '' : /EXCL/.test(lk) ? 'exclusive' : /RESV/.test(lk) ? 'reserved' : 'shared') + '"><i></i></div>';
        row.appendChild(b);
      });
      stage.appendChild(row);
      var info = h.el('div', 'sessbox committed');
      info.innerHTML = '<div class="sb-head"><b>' + api.t('جدول الأقفال', 'Lock table') + '</b></div>' +
        Object.keys(res).map(function (k) {
          var r = res[k];
          return '<div class="kv"><span dir="ltr">' + h.esc(k) + '</span><b dir="ltr">S: ' + (r.SHARED.join(',') || '—') +
            ' · R: ' + (r.RESERVED || '—') + ' · X: ' + (r.EXCLUSIVE || '—') + '</b></div>';
        }).join('') || '<div class="mini">' + api.t('مفيش أقفال بعد', 'no locks yet') + '</div>';
      stage.appendChild(info);
      var dead = deadlock();
      api.metric([
        { value: String(step) + ' / ' + steps.length, label: api.t('الخطوات', 'steps') },
        { value: String(log.filter(function (x) { return !x.ok; }).length), label: api.t('انتظارات', 'waits'), tone: 'warn' },
        { value: dead ? api.t('جمود', 'deadlock') : api.t('لا جمود', 'no deadlock'), label: api.t('الكاشف', 'detector'), tone: dead ? 'bad' : 'ok' }
      ]);
    }
    bNext.addEventListener('click', function () { if (applyStep()) draw(); });
    bReset.addEventListener('click', function () {
      step = 0; log = []; res = {};
      draw();
    });
    draw();
    return { step: applyStep, draw: draw };
  };
})();
