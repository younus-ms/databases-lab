/* ---- station-50-order-by-index.js ----
   المحطة 50: ORDER BY من غير فرز.
   الدرس: الفهرس مرتب أصلًا. لو الترتيب المطلوب يطابق ترتيبه، مفيش TEMP B-TREE. */
LAB.define({
  num: 50,
  cat: 'engine',
  title: { ar: 'ORDER BY من غير فرز', en: 'ORDER BY without sorting' },
  subtitle: { ar: 'TEMP B-TREE تظهر وتختفي', en: 'TEMP B-TREE appears and disappears' },
  card: {
    ar: 'ترتيب بـcity: بلا فهرس بيفرز 40,000 صف. مع فهرس على city، بيقرأ بالترتيب الجاهز.',
    en: 'Ordering by city: without an index it sorts 40,000 rows. With an index on city it reads them in order.'
  },
  fact: {
    ar: 'الفهرس مخزّن مرتبًا. فلو `ORDER BY` بيطلب نفس ترتيب الفهرس (أو بادئته)، المحرّك بيقرأ بالترتيب ومش محتاج يفرز. الخطة بتقول `USE TEMP B-TREE FOR ORDER BY` لما يكون محتاج فرزًا فعليًا.',
    en: 'An index is stored in order. If `ORDER BY` asks for that same order (or its prefix), the engine reads in order and never sorts. The plan says `USE TEMP B-TREE FOR ORDER BY` when it really has to sort.'
  },
  setup: `CREATE TABLE events (
  id   INTEGER PRIMARY KEY,
  city TEXT NOT NULL,
  at   TEXT NOT NULL,
  kind TEXT NOT NULL
);
INSERT INTO events (id,city,at,kind)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 40000)
  SELECT i,
         CASE i % 4 WHEN 0 THEN 'القاهرة' WHEN 1 THEN 'الجيزة' WHEN 2 THEN 'إسكندرية' ELSE 'أسوان' END,
         '2026-12-' || printf('%02d', (i % 28) + 1),
         CASE i % 3 WHEN 0 THEN 'login' WHEN 1 THEN 'view' ELSE 'export' END
  FROM n;`,
  query: 'SELECT id, city, at FROM events ORDER BY city, at LIMIT 20;',
  rows: 4,
  task: {
    ar: 'شغّل: الخطة فيها <code>USE TEMP B-TREE FOR ORDER BY</code> (فرز 40,000 صف). أنشئ فهرسًا على <code>(city, at)</code> وشغّل تاني: العلامة هتختفي لأن الترتيب المطلوب هو ترتيب الفهرس بالحرف. بعدين جرّب <code>ORDER BY city DESC, at</code> وشوف هل الفهرس لسه بيفيد.',
    en: 'Run it: the plan shows <code>USE TEMP B-TREE FOR ORDER BY</code> (sorting 40,000 rows). Create an index on <code>(city, at)</code> and run again: the marker disappears because the requested order is exactly the index order. Then try <code>ORDER BY city DESC, at</code> and see whether the index still helps.'
  },
  hint: {
    ar: 'الفهرس بيخدم الترتيب لو الأعمدة بنفس ترتيبه وبنفس اتجاهه (أو الكل معكوس). خلط اتجاهين (city DESC ثم at ASC) بيمنع استخدامه للترتيب.',
    en: 'An index serves an order when the columns match its order and direction (or all reversed). Mixing directions (city DESC then at ASC) prevents it from serving the sort.'
  },
  solution: 'CREATE INDEX IF NOT EXISTS idx_events_city_at ON events(city, at);\nSELECT id, city, at FROM events ORDER BY city, at LIMIT 20;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var t = c.tags || {};
    if (!t.sort && t.search) return { ok: true, msg: LAB.t('مفيش فرز: المحرّك بيقرأ من الفهرس بالترتيب المطلوب وياخد أول 20 صف بس (LIMIT بقى رخيص).', 'No sort: the engine reads the index in the requested order and takes only the first 20 rows, so LIMIT is cheap.') };
    if (t.sort) return { ok: true, msg: LAB.t('لسه فيه فرز (TEMP B-TREE). راجع ترتيب الأعمدة واتجاهه مقابل تعريف الفهرس.', 'There is still a sort (TEMP B-TREE). Check the column order and direction against the index definition.') };
    return { ok: true, msg: LAB.t('راجع الخطة: هل ظهر USE TEMP B-TREE FOR ORDER BY؟', 'Read the plan: did USE TEMP B-TREE FOR ORDER BY appear?') };
  },
  takeaway: {
    ar: 'الترتيب جزء من السؤال، والفهرس مرتب أصلًا. فهرس مطابق للترتيب بيلغي الفرز وبيخلي `LIMIT` يقرأ صفوفًا قليلة بدل ما يفرز الجدول كله. وده أحد أسباب إن نفس الاستعلام يكون سريع في بيئة وبطيء في تانية: الفهارس مختلفة.',
    en: 'Ordering is part of the question, and an index is already ordered. A matching index removes the sort and lets `LIMIT` read a few rows instead of sorting everything. It is one reason the same query is fast in one environment and slow in another: the indexes differ.'
  },
  sources: [
    { label: 'SQLite — ORDER BY optimisation', url: 'https://sqlite.org/optoverview.html#orderby' },
    { label: 'SQLite — EXPLAIN QUERY PLAN', url: 'https://sqlite.org/eqp.html' }
  ]
});
