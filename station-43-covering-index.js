/* ---- station-43-covering-index.js ----
   المحطة 43: الفهرس المغطّي — القراءة من الفهرس وحده.
   الدرس: لو كل الأعمدة المطلوبة في الفهرس، المحرّك مش بيفتح الجدول أصلًا. */
LAB.define({
  num: 43,
  cat: 'engine',
  title: { ar: 'الفهرس المغطّي: من غير ما يفتح الجدول', en: 'Covering index: never opening the table' },
  subtitle: { ar: 'USING COVERING INDEX', en: 'USING COVERING INDEX' },
  card: {
    ar: 'نفس العمود في الشرط وفي النتيجة: الفهرس كفى. ضيف عمودًا آخر ويرجع للجدول.',
    en: 'Same column in the filter and the output: the index suffices. Add another column and it goes back to the table.'
  },
  fact: {
    ar: 'الفهرس بيخزّن قيم الأعمدة المفهرسة + مفتاح الصف. فلو الاستعلام محتاج الأعمدة دي بس، المحرّك بيقرأ من الفهرس ومش محتاج «قفزة» للجدول لكل صف. الخطة بتقول `USING COVERING INDEX`، وده أسرع لأن صفحات الفهرس أصغر.',
    en: 'An index stores the indexed values plus the row key. If the query needs only those, the engine reads the index and skips the per-row jump into the table. The plan says `USING COVERING INDEX`, which is faster because index pages are smaller.'
  },
  setup: `CREATE TABLE orders (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  total       REAL NOT NULL,
  note        TEXT NOT NULL
);
INSERT INTO orders (id,customer_id,total,note)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 40000)
  SELECT i, (i % 5000) + 1, (i % 900) + 10.0, 'ملاحظة طويلة رقم ' || i || ' تخص الطلب ده ومش محتاجينها في التقرير'
  FROM n;
CREATE INDEX idx_orders_cust ON orders(customer_id);`,
  query: 'SELECT customer_id, count(*) AS orders\nFROM orders\nWHERE customer_id BETWEEN 100 AND 120\nGROUP BY customer_id;',
  rows: 4,
  task: {
    ar: 'شغّل الاستعلام: الخطاب بيقول `USING COVERING INDEX idx_orders_cust` لأن العمود المطلوب هو نفسه المفهرس. بعدين ضيف <code>sum(total)</code> للنتيجة: العمود ده مش في الفهرس، فالمحرّك لازم يرجع للجدول لكل صف، والخطة هتتغيّر (COVERING هتختفي).',
    en: 'Run it: the plan says `USING COVERING INDEX idx_orders_cust` because the requested column is the indexed one. Then add <code>sum(total)</code>: that column is not in the index, so the engine must go back to the table per row and the COVERING marker disappears.'
  },
  hint: {
    ar: 'الفهرس المغطّي مش سحر: هو نتيجة إن الأعمدة المطلوبة كلها موجودة في الفهرس. لو التقرير محتاج مجموع total، اعمل فهرسًا على (customer_id, total) وشوف المغطّي بيرجع.',
    en: 'A covering index is not magic: it follows from all needed columns being in the index. If the report needs sum(total), index (customer_id, total) and watch COVERING return.'
  },
  solution: 'SELECT customer_id, count(*) AS orders\nFROM orders\nWHERE customer_id BETWEEN 100 AND 120\nGROUP BY customer_id;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var t = c.tags || {};
    if (t.covering) return { ok: true, msg: LAB.t('دلوقتي الخطة `COVERING INDEX`: كل الأعمدة المطلوبة موجودة في الفهرس، فمفيش قراءة للجدول. جرّب تضيف عمودًا غير مفهرس وشوف العلامة بتختفي.', 'The plan says `COVERING INDEX`: every needed column lives in the index, so the table is never read. Add an unindexed column and watch the marker vanish.') };
    if (t.search) return { ok: true, msg: LAB.t('بحث بالفهرس لكن مش مغطّي: المحرّك بيروح للجدول لكل صف لأن عمودًا مطلوبًا مش في الفهرس.', 'Index seek but not covering: the engine visits the table per row because a needed column is missing from the index.') };
    return { ok: true, msg: LAB.t('راجع الخطة: هل ظهرت كلمة COVERING؟', 'Read the plan: did COVERING appear?') };
  },
  takeaway: {
    ar: 'أسرع استعلام هو اللي مش بيفتح الجدول أصلًا. عشان تحصل على ده: اجعل الأعمدة اللي في `SELECT` والشرط جزءًا من الفهرس. التكلفة: فهرس أكبر وتحديثات أثقل — فالحساب دايمًا مقايضة، والقرار بيتاخد على الاستعلامات اللي فعلاً بتتكرّر.',
    en: 'The fastest query is the one that never opens the table. To get there, include the `SELECT` and filter columns in the index. The cost: a bigger index and heavier writes — always a trade, decided on the queries that actually repeat.'
  },
  sources: [
    { label: 'SQLite — covering indexes', url: 'https://sqlite.org/queryplanner.html#covidx' },
    { label: 'SQLite — EXPLAIN QUERY PLAN output', url: 'https://sqlite.org/eqp.html' }
  ]
});
