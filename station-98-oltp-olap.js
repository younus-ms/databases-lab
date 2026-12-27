/* ---- station-98-oltp-olap.js ----
   المحطة 98: OLTP مقابل OLAP.
   الدرس: نفس الجدول، وسؤالان مختلفان: صف واحد بسرعة، أو ملخّص لكل البيانات. */
LAB.define({
  num: 98,
  cat: 'analytics',
  title: { ar: 'OLTP مقابل OLAP: سؤالان على نفس البيانات', en: 'OLTP versus OLAP: two questions, one table' },
  subtitle: { ar: 'صف واحد مقابل ملخّص', en: 'one row versus a summary' },
  card: {
    ar: 'سؤال تشغيلي: طلب رقم 7,777. سؤال تحليلي: إيراد كل مدينة. الاتنين على نفس الجدول.',
    en: 'Operational: order 7,777. Analytical: revenue per city. Both on the same table.'
  },
  fact: {
    ar: 'OLTP بيقرأ ويكتب صفوفًا قليلة بمفاتيح (سريع جدًا بفهرس). OLAP بيقرأ أعمدة كاملة ويجمّع ملايين الصفوف (الفهرس مش بيساعد، والقراءة التسلسلية أفضل). نظام واحد بيخدم الاتنين، لكن التصميم الأمثل لكل واحد مختلف: صفوف للـOLTP، أعمدة للـOLAP.',
    en: 'OLTP reads and writes a few rows by key (very fast with an index). OLAP reads whole columns and aggregates millions of rows (the index does not help; sequential reads win). One system can serve both, but the optimal design differs: rows for OLTP, columns for OLAP.'
  },
  setup: `CREATE TABLE sales (
  id INTEGER PRIMARY KEY, city TEXT NOT NULL, product TEXT NOT NULL,
  at TEXT NOT NULL, qty INTEGER NOT NULL, price REAL NOT NULL
);
INSERT INTO sales (id,city,product,at,qty,price)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 80000)
  SELECT i,
         CASE i % 5 WHEN 0 THEN 'القاهرة' WHEN 1 THEN 'الجيزة' WHEN 2 THEN 'إسكندرية' WHEN 3 THEN 'أسوان' ELSE 'طنطا' END,
         'منتج ' || (i % 200), printf('2026-%02d-%02d', (i % 12) + 1, (i % 28) + 1),
         (i % 9) + 1, (i % 400) + 20.0 FROM n;
CREATE INDEX idx_sales_city ON sales(city);`,
  query: 'SELECT id, city, product, at, qty, price FROM sales WHERE id = 7777;',
  rows: 4,
  task: {
    ar: 'شغّل: قراءة صف واحد بمفتاح (OLTP) — بحث بمفتاح الصف. بعدين استبدل الاستعلام بالملخّص التحليلي: <code>SELECT city, count(*) , sum(qty*price) FROM sales GROUP BY city;</code> وشوف الخطة: مسح كامل وقراءة كل الأعمدة. سؤالان، طريقتان.',
    en: 'Run it: a single row by key (OLTP) — a row-key seek. Then replace it with the analytical summary: <code>SELECT city, count(*), sum(qty*price) FROM sales GROUP BY city;</code> and read the plan: a full scan reading every column. Two questions, two paths.'
  },
  hint: {
    ar: 'لاحظ إن `idx_sales_city` مش بيستخدم في الملخّص لأنه محتاج `qty` و`price` كمان. لو الاستعلام التحليلي متكرّر، فهرس مغطّي على (city, qty, price) بيساعد — أو جدول مُلخّص.',
    en: 'Note `idx_sales_city` is not used for the summary because it also needs `qty` and `price`. If the analytical query repeats, a covering index on (city, qty, price) helps — or a pre-aggregated table.'
  },
  solution: 'SELECT city, count(*) AS orders, sum(qty * price) AS revenue\nFROM sales\nGROUP BY city\nORDER BY revenue DESC;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || c.set.values.length !== 5) return { ok: false, msg: LAB.t('المطلوب 5 مدن.', 'Expected five cities.') };
    var t = c.tags || {};
    return { ok: true, msg: LAB.t('الملخّص: 5 مدن، والخطة ' + (t.scan ? 'مسح كامل' : 'قراءة أخرى') + ' في ' + LAB.ms(c.res.ms) + '. ده OLAP: قراءة تسلسلية لكل البيانات مقابل بحث بمفتاح للـOLTP.', 'Summary: five cities, plan ' + (t.scan ? 'full scan' : 'another access path') + ' in ' + LAB.ms(c.res.ms) + '. That is OLAP: a sequential read of everything versus a key seek for OLTP.') };
  },
  takeaway: {
    ar: 'قبل ما تحسّن، اسأل: ده استعلام تشغيلي ولا تحليلي؟ التشغيلي بيتحسّن بالفهارس والمعاملات. التحليلي بيتحسّن بتقليل الأعمدة المقروءة، والتجميع المسبق، والتخزين العمودي. خلط الاتنين على نفس الجدول بيخلي كل تحسين يضرّ التاني.',
    en: 'Before optimising, ask: is this operational or analytical? Operational improves with indexes and transactions. Analytical improves by reading fewer columns, pre-aggregating, and columnar storage. Mixing both on one table makes each optimisation hurt the other.'
  },
  sources: [
    { label: 'SQLite — aggregate functions', url: 'https://sqlite.org/lang_aggfunc.html' },
    { label: 'SQLite — query planner (covering indexes)', url: 'https://sqlite.org/queryplanner.html#covidx' }
  ]
});
