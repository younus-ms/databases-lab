/* ---- station-22-full-outer.js ----
   المحطة 22: FULL OUTER JOIN — الطرفان مع بعض.
   الدرس: عميل بلا طلبات وطلب بلا عميل في نفس النتيجة. */
LAB.define({
  num: 22,
  cat: 'query',
  title: { ar: 'FULL OUTER JOIN: الاتجاهين مرة واحدة', en: 'FULL OUTER JOIN: both directions at once' },
  subtitle: { ar: 'بما فيهم اليتامى', en: 'orphans included' },
  card: {
    ar: 'عميل بلا طلبات وطلب بلا عميل. INNER بيخسر الاتنين، FULL بيجيبهم.',
    en: 'A customer with no orders and an order with no customer. INNER loses both; FULL brings both.'
  },
  fact: {
    ar: '`FULL OUTER JOIN` = `LEFT JOIN` + صفوف اليمين اللي مالهاش تطابق. SQLite بيدعمه من الإصدار 3.39، وقبله كان بيتعمل بـ`LEFT JOIN ... UNION ALL ... RIGHT JOIN` مع فلتر على الـNULL.',
    en: '`FULL OUTER JOIN` = `LEFT JOIN` plus the right rows with no match. SQLite supports it since 3.39; before that you wrote `LEFT JOIN ... UNION ALL ... RIGHT JOIN` with a NULL filter.'
  },
  setup: `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, total REAL NOT NULL);
INSERT INTO customers (id,name) VALUES (1,'منى'),(2,'علي'),(3,'سارة');
INSERT INTO orders (id,customer_id,total) VALUES
  (1,1,120.0),(2,1,80.0),(3,2,300.0),(4,99,50.0);`,
  query: 'SELECT c.name, o.id AS order_id, o.total\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nORDER BY c.name;',
  rows: 4,
  task: {
    ar: 'الاستعلام الحالي LEFT: بيجيب سارة بلا طلبات، لكنه <b>بيخسر الطلب رقم 4</b> لأن عميله (99) مش موجود. اكتب استعلامًا يرجّع <b>5 صفوف</b>: كل العملاء + الطلب اليتيم.',
    en: 'The current LEFT query brings سارة with no orders but <b>loses order 4</b>, whose customer (99) does not exist. Write a query returning <b>5 rows</b>: every customer plus the orphan order.'
  },
  hint: {
    ar: '`FROM customers c FULL OUTER JOIN orders o ON o.customer_id = c.id` — أو البديل القديم: `LEFT JOIN ... UNION ALL SELECT ... FROM orders LEFT JOIN customers ... WHERE c.id IS NULL`.',
    en: '`FROM customers c FULL OUTER JOIN orders o ON o.customer_id = c.id` — or the older form: `LEFT JOIN ... UNION ALL SELECT ... FROM orders LEFT JOIN customers ... WHERE c.id IS NULL`.'
  },
  solution: 'SELECT c.name, o.id AS order_id, o.total\nFROM customers c\nFULL OUTER JOIN orders o ON o.customer_id = c.id\nORDER BY c.name NULLS LAST, o.id;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (c.set.values.length !== 5) return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 5 (3 عملاء + طلبان لمنى وعلي + الطلب اليتيم).', 'Returned ' + c.set.values.length + ' rows. Expected 5.') };
    var orphan = c.set.values.some(function (r) { return r[0] === null && r[1] !== null; });
    var silent = c.set.values.some(function (r) { return r[0] === 'سارة' && r[1] === null; });
    if (orphan && silent) return { ok: true, msg: LAB.t('تمام: 5 صفوف — سارة بلا طلبات، والطلب اليتيم بلا عميل. ده اللي FULL بيقدر عليه.', 'Correct: 5 rows — سارة with no orders, and the orphan order with no customer. That is what FULL gives you.') };
    return { ok: false, msg: LAB.t('النتيجة ناقصة طرفًا: لازم يظهر عميل بلا طلب وطلب بلا عميل.', 'One side is missing: you need both a customer with no order and an order with no customer.') };
  },
  takeaway: {
    ar: 'الـFULL JOIN أداة تدقيق: بيوريك المشكلتين في نظرة واحدة (طرف بلا طرف). في الإنتاج بتستخدمه في تقارير المطابقة (طلبات↔فواتير) ومقارنة مصدرين. لكن لو شغّال على قاعدة سليمة بالمفاتيح الأجنبية، الطرف اليتيم مش المفروض يوجد — ووجوده معناه إن قيدًا مش مفعّل.',
    en: 'FULL JOIN is an audit tool: it shows both problems at once. In production it powers reconciliation reports (orders vs invoices) and source comparisons. But on a database with enforced foreign keys an orphan side should not exist — and its presence means some constraint was off.'
  },
  sources: [
    { label: 'SQLite 3.39 — RIGHT and FULL OUTER JOIN', url: 'https://sqlite.org/lang_select.html#from' },
    { label: 'SQLite — release notes 3.39.0', url: 'https://sqlite.org/releaselog/3_39_0.html' }
  ]
});
