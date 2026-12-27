/* ---- station-27-auto-index.js ----
   المحطة 27: الفهرس التلقائي — المحرّك بيبني فهرسًا بنفسه.
   الدرس: في الخطة بيظهر AUTOMATIC INDEX، ووقته داخل التنفيذ. الفهرس الدائم أسرع لأنه مش بيتبني كل مرة. */
LAB.define({
  num: 27,
  cat: 'query',
  title: { ar: 'الفهرس التلقائي: المحرّك بيبني فهرسًا وقت التنفيذ', en: 'Automatic index: the engine builds one on the fly' },
  subtitle: { ar: 'AUTOMATIC COVERING INDEX', en: 'AUTOMATIC COVERING INDEX' },
  card: {
    ar: '٢٠,٠٠٠ حركة مخزون على عمود بلا فهرس. المحرّك بيبني فهرسًا مؤقتًا في الذاكرة، وتشوف تكلفته في الزمن.',
    en: '20,000 stock movements on an unindexed column. The engine builds a temporary index in memory, and you can see its cost in the time.'
  },
  fact: {
    ar: 'لما الجدول الداخلي في الربط مالوش فهرس، SQLite بيبني <b>فهرسًا تلقائيًا</b> في الذاكرة أثناء التنفيذ، والخطة بتقولها صريحة: `SEARCH ... USING AUTOMATIC COVERING INDEX`. الفهرسة التلقائية بتنقذ الاستعلام من مسح كامل، لكنها بتُبنى كل مرة — فالفهرس الدائم أسرع.',
    en: 'When the inner table of a join has no index, SQLite builds an <b>automatic index</b> in memory during execution, and the plan says so plainly: `SEARCH ... USING AUTOMATIC COVERING INDEX`. That saves the query from a full scan, but it is rebuilt every run — a permanent index is faster.'
  },
  setup: `CREATE TABLE products (
  id   INTEGER PRIMARY KEY,
  code TEXT NOT NULL,
  name TEXT NOT NULL
);
CREATE TABLE movements (
  id           INTEGER PRIMARY KEY,
  product_code TEXT NOT NULL,
  qty          INTEGER NOT NULL
);
INSERT INTO products (id,code,name)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 200)
  SELECT i, printf('P%03d', i), 'منتج ' || i FROM n;
INSERT INTO movements (id,product_code,qty)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 20000)
  SELECT i, printf('P%03d', (i % 200) + 1), (i % 9) + 1 FROM n;`,
  query: 'SELECT p.name, sum(m.qty) AS moved\nFROM products p\nJOIN movements m ON m.product_code = p.code\nGROUP BY p.id\nORDER BY moved DESC\nLIMIT 10;',
  rows: 6,
  task: {
    ar: 'شغّل الاستعلام: 10 صفوف، والخطة فيها <code>AUTOMATIC COVERING INDEX</code> على movements. بعدين اضغط زر <b>أنشئ فهرسًا دائمًا</b> وشغّل تاني: الخطة هتقول `USING INDEX idx_mov_code`، والزمن هينزل (الفهرس مش بيتبني من أول وجديد كل مرة).',
    en: 'Run it: 10 rows, with <code>AUTOMATIC COVERING INDEX</code> on movements in the plan. Then press <b>create a permanent index</b> and run again: the plan will say `USING INDEX idx_mov_code` and the time drops (no rebuild every run).'
  },
  hint: {
    ar: 'قارن الزمن قبل وبعد مش بس الخطة: بناء الفهرس التلقائي بيحصل جوه التنفيذ، فتكلفته محسوبة على الاستعلام. الفهرس الدائم بيتبني مرة واحدة.',
    en: 'Compare the time, not just the plan: the automatic index is built inside the execution, so its cost lands on the query. A permanent index is built once.'
  },
  solution: 'CREATE INDEX IF NOT EXISTS idx_mov_code ON movements(product_code);\nSELECT p.name, sum(m.qty) AS moved\nFROM products p\nJOIN movements m ON m.product_code = p.code\nGROUP BY p.id\nORDER BY moved DESC\nLIMIT 10;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || c.set.values.length !== 10) return { ok: false, msg: LAB.t('المطلوب 10 صفوف (أعلى 10 منتجات حركة).', 'Expected 10 rows (top ten by movement).') };
    var t = c.tags || {};
    if (t.index) return { ok: true, msg: LAB.t('الخطة بقت `USING INDEX ' + c.tags.index + '` — فهرس دائم بدل التلقائي. الزمن المعروض دلوقتي أقل، ومش بيتضمن بناء الفهرس.', 'The plan now says `USING INDEX ' + c.tags.index + '` — a permanent index instead of the automatic one. The shown time is lower and no longer includes building it.') };
    if (t.auto) return { ok: true, msg: LAB.t('دلوقتي المحرّك بيبني فهرسًا تلقائيًا (AUTOMATIC COVERING INDEX). اضغط زر الفهرس الدائم وقارن الزمن.', 'The engine is building an automatic index now. Press the permanent-index button and compare the time.') };
    return { ok: true, msg: LAB.t('تم التنفيذ. راجع الخطة: بتقول إيه عن movements؟', 'Done. Read the plan: what does it say about movements?') };
  },
  tools: function (ctx) {
    var api = ctx.api, h = LAB.h;
    var box = h.el('div', 'ctl');
    box.innerHTML = '<div class="ctl-head"><span class="ctl-label">' + LAB.t('أدوات المحطة', 'Station tools') + '</span></div>';
    var b1 = h.el('button', 'btn ghost small', LAB.t('أنشئ فهرسًا دائمًا', 'Create a permanent index'));
    var b2 = h.el('button', 'btn ghost small', LAB.t('امسحه (ورجّع التلقائي)', 'Drop it (back to automatic)'));
    b1.addEventListener('click', function () { ctx.session().run('CREATE INDEX IF NOT EXISTS idx_mov_code ON movements(product_code);'); ctx.run(ctx.editor.value); });
    b2.addEventListener('click', function () { ctx.session().run('DROP INDEX IF EXISTS idx_mov_code;'); ctx.run(ctx.editor.value); });
    var row = h.el('div', 'runbar'); row.appendChild(b1); row.appendChild(b2);
    box.appendChild(row);
    api.panel.appendChild(box);
  },
  takeaway: {
    ar: 'الخطة بتكشف قرارات المحرّك، وأحيانًا بتكشف إنه بيصلّح تصميمك على حسابه: فهرس مؤقت بيتبنى في كل تنفيذ. لما تشوف `AUTOMATIC` في الخطة، ده طلب صريح منك: اعمل الفهرس ده دائمًا. والزمن هو الفرق بين إصلاح متكرّر وإصلاح مرة واحدة.',
    en: 'The plan exposes the engine\'s decisions, and sometimes reveals it patching your design at its own cost: a temporary index rebuilt on every run. When you see `AUTOMATIC` in a plan, that is the engine asking you to make it permanent. The time is the difference between a repeated fix and a one-time one.'
  },
  sources: [
    { label: 'SQLite — automatic indexes', url: 'https://sqlite.org/optoverview.html#autoindex' },
    { label: 'SQLite — EXPLAIN QUERY PLAN output', url: 'https://sqlite.org/eqp.html' }
  ]
});
