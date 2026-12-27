/* ---- station-33-derived-table.js ----
   المحطة 33: جدول مشتق — صفوف فوق المتوسط.
   الدرس: نتيجة استعلام بتبقى جدولًا تقرأ منه. متوسط المتوسطات مش متوسط. */
LAB.define({
  num: 33,
  cat: 'query',
  title: { ar: 'جدول مشتق: مين فوق المتوسط؟', en: 'Derived table: who is above average?' },
  subtitle: { ar: 'متوسط المتوسطات', en: 'average of averages' },
  card: {
    ar: 'احسب إجمالي كل عميل، بعدين اعرض اللي فوق متوسط الإجماليات. طبقتان في استعلام واحد.',
    en: 'Compute each customer\'s total, then show those above the average total. Two layers in one query.'
  },
  fact: {
    ar: 'الجدول المشتق (subquery في `FROM`) نتيجة استعلام بتُستخدم كجدول. هنا محتاجينه لأن `WHERE` بيشتغل قبل التجميع: عشان تفلتر على مجموع، لازم تحسب المجموع أولًا في طبقة، وتفلتر في طبقة تانية.',
    en: 'A derived table (a subquery in `FROM`) is a query result used as a table. We need it here because `WHERE` runs before aggregation: to filter on a sum, compute the sum in one layer and filter in another.'
  },
  setup: `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, total REAL NOT NULL);
INSERT INTO customers (id,name) VALUES (1,'منى'),(2,'علي'),(3,'سارة'),(4,'هدى'),(5,'عمر');
INSERT INTO orders (id,customer_id,total) VALUES
  (1,1,500.0),(2,1,300.0),
  (3,2,200.0),
  (4,3,900.0),(5,3,100.0),(6,3,50.0),
  (7,4,60.0),
  (8,5,800.0);`,
  query: 'SELECT c.name, sum(o.total) AS total\nFROM customers c JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id\nORDER BY total DESC;',
  rows: 4,
  task: {
    ar: 'شغّل الاستعلام: إجمالي كل عميل. المطلوب: اعرض <b>العملاء اللي إجماليهم فوق متوسط الإجماليات</b>. متوسط الإجماليات هنا = (800+200+1050+60+800)/5 = 582. يعني المطلوب منى (800) وسارة (1050) وعمر (800) = 3 صفوف.',
    en: 'Run it: each customer\'s total. Now show the <b>customers whose total is above the average total</b>. The average of the five totals is (800+200+1050+60+800)/5 = 582, so the answer is منى (800), سارة (1050) and عمر (800): 3 rows.'
  },
  hint: {
    ar: 'طبقتان: `SELECT * FROM (SELECT customer_id, sum(total) AS t FROM orders GROUP BY customer_id) WHERE t > (SELECT avg(t) FROM (SELECT sum(total) AS t FROM orders GROUP BY customer_id))` — أو استخدم CTE (`WITH totals AS (...)`) للوضوح.',
    en: 'Two layers: `SELECT * FROM (SELECT customer_id, sum(total) AS t FROM orders GROUP BY customer_id) WHERE t > (SELECT avg(t) FROM (SELECT sum(total) AS t FROM orders GROUP BY customer_id))` — or a CTE (`WITH totals AS (...)`) for clarity.'
  },
  solution: 'WITH totals AS (\n  SELECT customer_id, sum(total) AS t\n  FROM orders GROUP BY customer_id\n)\nSELECT c.name, t.t AS total\nFROM totals t JOIN customers c ON c.id = t.customer_id\nWHERE t.t > (SELECT avg(t) FROM totals)\nORDER BY t.t DESC;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (c.set.values.length !== 3) return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 3 (فوق 582).', 'Returned ' + c.set.values.length + ' rows. Expected 3 (above 582).') };
    var names = c.set.values.map(function (r) { return r[0]; }).sort();
    if (names.join(',') === ['عمر', 'سارة', 'منى'].sort().join(',')) return { ok: true, msg: LAB.t('صح: منى وسارة وعمر فوق متوسط 582. لاحظ إن المتوسط محسوب على <b>الإجماليات</b> (5 قيم) مش على الطلبات (8 قيم) — والفرق ده بيفرق.', 'Correct: منى, سارة and عمر above 582. Note the average is over the <b>totals</b> (five values), not the orders (eight rows) — and that difference matters.') };
    return { ok: false, msg: LAB.t('الأسماء: ' + names.join(', ') + '. المطلوب منى وسارة وعمر.', 'Names: ' + names.join(', ') + '. Expected منى, سارة, عمر.') };
  },
  takeaway: {
    ar: 'سؤال «فوق المتوسط» بيحتاج طبقتين دايمًا: طبقة بتحسب، وطبقة بتفلتر. وانتبه لمستوى الحساب: متوسط الطلبات ≠ متوسط إجماليات العملاء. تحديد الوحدة (طلب ولا عميل) قبل الحساب هو نصف الإجابة.',
    en: '"Above average" always needs two layers: one that computes, one that filters. And watch the unit of the calculation: the average of orders is not the average of customer totals. Fixing the unit (order or customer) before computing is half the answer.'
  },
  sources: [
    { label: 'SQLite — subqueries in FROM', url: 'https://sqlite.org/lang_select.html#subqueries' },
    { label: 'SQLite — WITH (CTE)', url: 'https://sqlite.org/lang_with.html' }
  ]
});
