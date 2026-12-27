/* ---- station-24-not-in-null.js ----
   المحطة 24: NOT IN مع NULL — الفخ اللي بيرجّع صفر صفوف.
   الدرس: NULL واحد في القائمة بيخلّي الشرط UNKNOWN لكل الصفوف. */
LAB.define({
  num: 24,
  cat: 'query',
  title: { ar: 'NOT IN مع NULL: صفر صفوف من غير سبب', en: 'NOT IN with NULL: zero rows for no reason' },
  subtitle: { ar: 'الفرق بين NOT IN وNOT EXISTS', en: 'NOT IN vs NOT EXISTS' },
  card: {
    ar: 'عميل واحد بلا طلبات، بس النتيجة فاضية. NULL في القائمة هو السبب.',
    en: 'One customer with no orders, yet the result is empty. A NULL in the list is why.'
  },
  fact: {
    ar: '`x NOT IN (1, 2, NULL)` معناها `x <> 1 AND x <> 2 AND x <> NULL`. والجزء الأخير دايمًا UNKNOWN، والـAND مع UNKNOWN مش TRUE. فالنتيجة فاضية مهما كانت البيانات.',
    en: '`x NOT IN (1, 2, NULL)` means `x <> 1 AND x <> 2 AND x <> NULL`. The last part is always UNKNOWN, and UNKNOWN AND anything is never TRUE. So the result is empty whatever the data.'
  },
  setup: `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER);
INSERT INTO customers (id,name) VALUES (1,'منى'),(2,'علي'),(3,'سارة');
INSERT INTO orders (id,customer_id) VALUES (1,1),(2,1),(3,2),(4,NULL);`,
  query: 'SELECT name FROM customers\nWHERE id NOT IN (SELECT customer_id FROM orders);',
  rows: 4,
  task: {
    ar: 'المطلوب: العملاء اللي <b>ماعندهمش طلبات</b> (سارة). الاستعلام الحالي بيرجّع صفر صفوف. اكتشف السبب (في orders صف بـcustomer_id = NULL)، وبعدها اكتب النسخة الصح — بشرطين: <code>NOT IN</code> مع استبعاد الـNULL، أو <code>NOT EXISTS</code>.',
    en: 'Target: customers with <b>no orders</b> (سارة). The current query returns zero rows. Find out why (one orders row has customer_id = NULL), then write the correct version — either `NOT IN` with the NULLs excluded, or `NOT EXISTS`.'
  },
  hint: {
    ar: 'الحل الأقوى: `WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`. ولو مصمّم على NOT IN: `NOT IN (SELECT customer_id FROM orders WHERE customer_id IS NOT NULL)`.',
    en: 'The strongest fix: `WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`. If you insist on NOT IN: `NOT IN (SELECT customer_id FROM orders WHERE customer_id IS NOT NULL)`.'
  },
  solution: 'SELECT c.name\nFROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('النتيجة فاضية — ده بالظبط الفخ. شوف الـNULL في orders.customer_id.', 'Empty result — that is exactly the trap. Look at the NULL in orders.customer_id.') };
    if (c.set.values.length === 1 && c.set.values[0][0] === 'سارة') return { ok: true, msg: LAB.t('صح: سارة بس. NOT EXISTS مش بيتأثر بـNULL لأنه بيقارن صف بصف مش قيمة بقائمة.', 'Correct: سارة only. NOT EXISTS is immune to NULL because it compares row by row, not a value against a list.') };
    return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب سارة بس.', 'Returned ' + c.set.values.length + ' rows. Expected سارة only.') };
  },
  takeaway: {
    ar: '`NOT IN` بتفترض إن القائمة مفيهاش NULL. في الواقع ده مش مضمون (عمود nullable، أو subquery بيرجّع NULL). القاعدة: استخدم `NOT EXISTS` للاستبعاد، واستخدم `NOT IN` فقط على قائمة قيم ثابتة أو عمود `NOT NULL`.',
    en: '`NOT IN` assumes the list has no NULL. In practice that is not guaranteed (a nullable column, or a subquery returning NULL). The rule: use `NOT EXISTS` for exclusion, and reserve `NOT IN` for literal lists or `NOT NULL` columns.'
  },
  sources: [
    { label: 'SQLite — NULL handling (NOT IN)', url: 'https://sqlite.org/nulls.html' },
    { label: 'SQLite — EXISTS operator', url: 'https://sqlite.org/lang_expr.html#exists' }
  ]
});
