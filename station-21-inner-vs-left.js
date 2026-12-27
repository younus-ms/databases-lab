/* ---- station-21-inner-vs-left.js ----
   المحطة 21: INNER JOIN بيخفي صفوف.
   الدرس: العميل اللي ماعندوش طلبات مش موجود في INNER JOIN — مش لأنه غلط، لأنه مش متطابق. */
LAB.define({
  num: 21,
  cat: 'query',
  title: { ar: 'INNER JOIN: العميل اللي اختفى', en: 'INNER JOIN: the customer who vanished' },
  subtitle: { ar: 'INNER مقابل LEFT', en: 'inner vs left' },
  card: {
    ar: 'ثلاثة عملاء، واحد منهم ماعندوش طلبات. INNER بيرجّع 4 صفوف، وLEFT بيرجّعه بصفر.',
    en: 'Three customers, one with no orders. INNER returns 4 rows; LEFT returns him with a zero.'
  },
  fact: {
    ar: '`INNER JOIN` بيرجّع الصفوف المتطابقة بس. `LEFT JOIN` بيرجّع كل صفوف الجدول الشمال (الأول) ويحط NULL في الأعمدة اللي مالهاش تطابق. الفرق مش شكلي: تقرير «كل العملاء» بـINNER بيخسر العملاء الساكتين.',
    en: '`INNER JOIN` returns only matching rows. `LEFT JOIN` returns every row of the left table and fills NULL for the unmatched side. The difference is not cosmetic: a "all customers" report built with INNER silently loses the quiet ones.'
  },
  setup: `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, total REAL NOT NULL);
INSERT INTO customers (id,name) VALUES (1,'منى'),(2,'علي'),(3,'سارة');
INSERT INTO orders (id,customer_id,total) VALUES
  (1,1,120.0),(2,1,80.0),(3,1,45.0),(4,2,300.0);`,
  query: 'SELECT c.name, o.id AS order_id, o.total\nFROM customers c\nINNER JOIN orders o ON o.customer_id = c.id\nORDER BY c.name, o.id;',
  rows: 5,
  task: {
    ar: 'الاستعلام الحالي بـINNER: 4 صفوف، وسارة مش موجودة. عدّله لـ<code>LEFT JOIN</code> واجمعه بحيث يرجّع <b>3 صفوف</b>: اسم كل عميل وعدد طلباته (وسارة بعدد 0). استخدم <code>count(o.id)</code> مش <code>count(*)</code>.',
    en: 'The current INNER query returns 4 rows and سارة is missing. Change it to <code>LEFT JOIN</code> and group so it returns <b>3 rows</b>: each customer and their order count (سارة with 0). Use <code>count(o.id)</code>, not <code>count(*)</code>.'
  },
  hint: {
    ar: '`count(*)` بيعدّ الصفوف، وصف سارة موجود (بـNULL) فبيتحسب 1. `count(o.id)` بيعدّ القيم غير الـNULL فقط، فبيرجّع 0.',
    en: '`count(*)` counts rows, and سارة\'s row exists (with NULLs) so it counts 1. `count(o.id)` counts non-NULL values only, so it gives 0.'
  },
  solution: 'SELECT c.name, count(o.id) AS orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id\nORDER BY c.name;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (c.set.values.length !== 3) return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 3 عملاء.', 'Returned ' + c.set.values.length + ' rows. Expected 3 customers.') };
    var counts = c.set.values.map(function (r) { return Number(r[1]); }).sort(function (a, b) { return a - b; });
    if (counts.join(',') === '0,1,3') return { ok: true, msg: LAB.t('تمام: 3 / 1 / 0. سارة ظهرت بصفر لأن count(o.id) بيعدّ القيم الموجودة بس.', 'Correct: 3 / 1 / 0. سارة shows zero because count(o.id) counts only real values.') };
    return { ok: false, msg: LAB.t('العدّادات: ' + counts.join(' / ') + '. المطلوب 0 / 1 / 3.', 'Counts: ' + counts.join(' / ') + '. Expected 0 / 1 / 3.') };
  },
  takeaway: {
    ar: 'قبل ما تكتب JOIN، اسأل: عايز الصفوف المتطابقة بس، ولا كل صفوف الطرف الأول؟ التقارير الإدارية (كل العملاء، كل المنتجات، كل الموظفين) محتاجة LEFT غالبًا. والعدّ بـ`count(col)` بيفرّق بين «صفر» و«مش موجود».',
    en: 'Before writing a JOIN, ask: do I want only matches, or every row of the first side? Management reports (all customers, all products, all staff) usually need LEFT. And counting with `count(col)` is what distinguishes "zero" from "absent".'
  },
  sources: [
    { label: 'SQLite — joined tables (INNER/LEFT/FULL)', url: 'https://sqlite.org/lang_select.html#from' },
    { label: 'SQLite — count() and NULL', url: 'https://sqlite.org/lang_aggfunc.html#count' }
  ]
});
