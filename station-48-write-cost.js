/* ---- station-48-write-cost.js ----
   المحطة 48: تكلفة الفهرس على الكتابة.
   الدرس: كل فهرس بيتحدّث مع كل إدراج. القياس الحقيقي جوه الصفحة. */
LAB.define({
  num: 48,
  cat: 'engine',
  title: { ar: 'الفهرس مش مجاني: تكلفة الكتابة', en: 'Indexes are not free: the write cost' },
  subtitle: { ar: '٥,٠٠٠ إدراج، بفهرس وبدونه', en: '5,000 inserts, with and without' },
  card: {
    ar: 'زر واحد يقيس: إدراج 5,000 صف في جدول بلا فهارس، ثم في جدول بثلاثة فهارس. الأرقام من الساعة.',
    en: 'One button measures: 5,000 inserts into a table with no index, then with three. The numbers come from the clock.'
  },
  fact: {
    ar: 'الفهرس بنية إضافية لازم تتحدّث في كل إدراج/تحديث/حذف. فالفهارس بتسرّع القراءة وتبطّئ الكتابة وتكبّر الملف. القرار الصحيح: فهارس للاستعلامات اللي بتتكرّر فعلًا، مش لكل عمود.',
    en: 'An index is an extra structure that must be updated on every insert, update and delete. So indexes speed reads and slow writes while growing the file. The right call: indexes for queries that actually repeat, not for every column.'
  },
  setup: `CREATE TABLE plain (
  id    INTEGER PRIMARY KEY,
  a     TEXT NOT NULL,
  b     INTEGER NOT NULL,
  c     TEXT NOT NULL
);
CREATE TABLE indexed (
  id    INTEGER PRIMARY KEY,
  a     TEXT NOT NULL,
  b     INTEGER NOT NULL,
  c     TEXT NOT NULL
);
CREATE INDEX idx_i_a ON indexed(a);
CREATE INDEX idx_i_b ON indexed(b);
CREATE INDEX idx_i_c ON indexed(c);`,
  query: 'SELECT (SELECT count(*) FROM plain) AS plain_rows, (SELECT count(*) FROM indexed) AS indexed_rows;',
  rows: 3,
  task: {
    ar: 'اضغط زر <b>قِس الإدراج</b>: هيدخل 5,000 صف في كل جدول ويقيس الزمن. الفرق هو تكلفة ثلاثة فهارس. بعدين اضغط <b>قِس البحث</b> عشان تشوف إن نفس الفهارس بتسرّع القراءة. الاتنين حقيقيان ومقاسان.',
    en: 'Press <b>measure inserts</b>: it inserts 5,000 rows into each table and times it. The gap is the cost of three indexes. Then press <b>measure lookups</b> to see the same indexes speed reads. Both are real and measured.'
  },
  hint: {
    ar: 'الفرق في الإدراج بيبان أكتر مع البيانات الكبيرة والفهارس النصية. لو الفرق ضئيل عندك، جرّب تكرار القياس: التباين طبيعي في بيئة المتصفح.',
    en: 'The insert gap widens with larger data and text indexes. If the difference looks small, repeat the measurement: variance is normal in a browser environment.'
  },
  solution: 'SELECT count(*) FROM plain;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    return { ok: true, msg: LAB.t('استخدم زري القياس فوق: هما اللي بيقيسوا التكلفة على المحرّك الحقيقي.', 'Use the two measurement buttons above: they measure the cost on the real engine.') };
  },
  tools: function (ctx) {
    var api = ctx.api, h = LAB.h;
    var box = h.el('div', 'ctl');
    box.innerHTML = '<div class="ctl-head"><span class="ctl-label">' + LAB.t('قياس حقيقي', 'Real measurement') + '</span><span class="ctl-val" id="wcOut">—</span></div>';
    var row = h.el('div', 'runbar');
    var b1 = h.el('button', 'btn ghost small', LAB.t('قِس الإدراج (5,000 صف)', 'Measure inserts (5,000 rows)'));
    var b2 = h.el('button', 'btn ghost small', LAB.t('قِس البحث', 'Measure lookups'));
    function out(txt) { var e = document.getElementById('wcOut'); if (e) e.textContent = txt; }
    b1.addEventListener('click', function () {
      var s = ctx.session();
      var ins = function (table) {
        var t0 = performance.now();
        s.run('INSERT INTO ' + table + ' (id,a,b,c) WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 5000) SELECT i, \'code-\' || i, i, \'note \' || i FROM n;');
        return performance.now() - t0;
      };
      var tPlain = ins('plain');
      var tIdx = ins('indexed');
      out(LAB.t('بلا فهارس ' + LAB.ms(tPlain) + ' · بثلاثة فهارس ' + LAB.ms(tIdx), 'no index ' + LAB.ms(tPlain) + ' · three indexes ' + LAB.ms(tIdx)));
      api.metric([
        { value: LAB.ms(tPlain), label: LAB.t('إدراج بلا فهارس', 'insert, no index'), tone: 'ok' },
        { value: LAB.ms(tIdx), label: LAB.t('إدراج بثلاثة فهارس', 'insert, 3 indexes'), tone: 'bad' },
        { value: (tPlain ? (tIdx / tPlain).toFixed(2) + '×' : '—'), label: LAB.t('نسبة البطء', 'slowdown') }
      ]);
    });
    b2.addEventListener('click', function () {
      var s = ctx.session();
      var q1 = 'SELECT count(*) FROM plain WHERE a = \'code-4242\';';
      var q2 = 'SELECT count(*) FROM indexed WHERE a = \'code-4242\';';
      var t1 = s.time(q1, 7), t2 = s.time(q2, 7);
      out(LAB.t('بحث بلا فهرس ' + LAB.ms(t1) + ' · بفهرس ' + LAB.ms(t2), 'lookup no index ' + LAB.ms(t1) + ' · with index ' + LAB.ms(t2)));
      api.metric([
        { value: LAB.ms(t1), label: LAB.t('بحث بلا فهرس', 'lookup, no index'), tone: 'bad' },
        { value: LAB.ms(t2), label: LAB.t('بحث بفهرس', 'lookup, with index'), tone: 'ok' },
        { value: (t2 ? (t1 / t2).toFixed(0) + '×' : '—'), label: LAB.t('نسبة السرعة', 'speedup') }
      ]);
    });
    row.appendChild(b1); row.appendChild(b2);
    box.appendChild(row);
    api.panel.appendChild(box);
  },
  takeaway: {
    ar: 'الفهرس قرار مقايضة: بتدفع في الكتابة والمساحة، وبتكسب في القراءة. جدول بيتقرأ كتير ويتكتب قليل → فهارس أكتر. جدول بيتكتب كتير (لوجات، أحداث) → أقل ما يمكن. وكل فهرس مش مستخدم هو ضريبة خالصة.',
    en: 'An index is a trade: you pay in writes and space, you gain in reads. A read-heavy, write-light table → more indexes. A write-heavy table (logs, events) → as few as possible. And every unused index is pure tax.'
  },
  sources: [
    { label: 'SQLite — index overhead on writes', url: 'https://sqlite.org/optoverview.html' },
    { label: 'SQLite — PRAGMA page_count (file size)', url: 'https://sqlite.org/pragma.html#pragma_page_count' }
  ]
});
