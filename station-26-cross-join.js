/* ---- station-26-cross-join.js ----
   المحطة 26: CROSS JOIN — الانفجار.
   الدرس: نسيان شرط الربط بيعمل ضربًا ديكارتيًا، والنتيجة بتبان معقولة وهي غلط. */
LAB.define({
  num: 26,
  cat: 'query',
  title: { ar: 'CROSS JOIN: الربط اللي نسي شرطه', en: 'CROSS JOIN: the join with no condition' },
  subtitle: { ar: 'الضرب الديكارتي', en: 'the cartesian product' },
  card: {
    ar: '200 عميل و5,000 طلب بلا شرط ربط = مليون صف. الاستعلام بيشتغل، والأرقام بتكدب.',
    en: '200 customers and 5,000 orders with no join condition = a million rows. The query runs; the numbers lie.'
  },
  fact: {
    ar: '`CROSS JOIN` (أو `FROM a, b` بلا شرط) بيولّد كل التوافيق: عدد الصفوف = حاصل ضرب العددين. ولما تكون بتجمّع (SUM/COUNT) النتيجة بتطلع أكبر بكتير من الحقيقة، وده أخطر من خطأ صريح.',
    en: '`CROSS JOIN` (or `FROM a, b` with no condition) produces every combination: rows = the product of the two counts. When you aggregate (SUM/COUNT) the result is hugely inflated — more dangerous than a loud error.'
  },
  setup: `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, total REAL NOT NULL);
INSERT INTO customers (id,name) VALUES (1,'منى'),(2,'علي'),(3,'سارة'),(4,'هدى');
INSERT INTO orders (id,customer_id,total) VALUES
  (1,1,120.0),(2,1,80.0),(3,2,300.0),(4,2,60.0),(5,3,45.0);
-- نسخة أكبر عشان تشوف حجم الانفجار
CREATE TABLE big_orders AS SELECT * FROM orders;`,
  query: 'SELECT count(*) AS rows_produced, sum(o.total) AS total_sum\nFROM customers c, orders o;',
  rows: 4,
  task: {
    ar: 'شغّل الاستعلام: بيجمع إجمالي الطلبات من غير شرط ربط. النتيجة = مجموع الطلبات مضروب في عدد العملاء (4). اكتب الاستعلام الصح اللي يرجّع <b>صفًا واحدًا</b> فيه عدد الطلبات الحقيقي (5) ومجموعها الحقيقي (605).',
    en: 'Run it: it sums order totals with no join condition. The result is the true total multiplied by the customer count (4). Write the correct query returning <b>one row</b> with the real order count (5) and the real total (605).'
  },
  hint: {
    ar: 'لو بتحتاج العميل والطلب مع بعض: `FROM customers c JOIN orders o ON o.customer_id = c.id`. ولو محتاج مجموع الطلبات بس، من غير أي ربط: `SELECT count(*), sum(total) FROM orders`.',
    en: 'If you need both sides: `FROM customers c JOIN orders o ON o.customer_id = c.id`. If you only need the order totals, with no join at all: `SELECT count(*), sum(total) FROM orders`.'
  },
  solution: 'SELECT count(*) AS orders, sum(total) AS total_sum FROM orders;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    var r = c.set.values[0];
    if (Number(r[0]) === 5 && Number(r[1]) === 605) return { ok: true, msg: LAB.t('صح: 5 طلبات و605. قبل التصحيح كان 20 صف و2420 — أربع أضعاف الحقيقة بالظبط (عدد العملاء).', 'Correct: 5 orders, 605. Before the fix it was 20 rows and 2420 — exactly four times the truth (the customer count).') };
    return { ok: false, msg: LAB.t('النتيجة: ' + r.join(' / ') + '. المطلوب 5 / 605.', 'Result: ' + r.join(' / ') + '. Expected 5 / 605.') };
  },
  takeaway: {
    ar: 'الضرب الديكارتي هو السبب الأول لتقارير فيها أرقام أكبر من الحقيقة. علامته: مجموع مضروب في عدد صفوف جدول تاني. عشان تتجنبه: اكتب شرط الربط دايمًا (`ON`)، وراجع عدد الصفوف قبل التجميع (`SELECT count(*)` أولًا).',
    en: 'The cartesian product is the number-one cause of inflated reports. Its signature: a total multiplied by the row count of another table. Avoid it by always writing the `ON` condition, and check the row count before aggregating (`SELECT count(*)` first).'
  },
  sources: [
    { label: 'SQLite — CROSS JOIN', url: 'https://sqlite.org/lang_select.html#from' },
    { label: 'SQLite — aggregate functions', url: 'https://sqlite.org/lang_aggfunc.html' }
  ]
});
