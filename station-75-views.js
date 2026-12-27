/* ---- station-75-views.js ----
   المحطة 75: VIEW — استعلام باسم.
   الدرس: العرض مش جدولًا: هو استعلام بيتوسّع جوه الاستعلام اللي بيستخدمه. */
LAB.define({
  num: 75,
  cat: 'program',
  title: { ar: 'VIEW: استعلام له اسم', en: 'VIEW: a query with a name' },
  subtitle: { ar: 'الخطة بتفضح الحقيقة', en: 'the plan reveals the truth' },
  card: {
    ar: 'عرض بيجمع الطلبات مع العميل. الاستعلام عليه بيقرأ الجداول الأصلية — شوف الخطة.',
    en: 'A view joining orders with customers. Querying it reads the base tables — check the plan.'
  },
  fact: {
    ar: '`VIEW` مجرّد استعلام مخزّن باسم: لما تستعلم منه، المحرّك بيفكّه ويخطّط الاستعلام الناتج. فمفيش بيانات مخزّنة ولا فهرس خاص بالعرض — الخطة هتكلّمك عن الجداول الأصلية.',
    en: 'A `VIEW` is just a stored query under a name: querying it expands the definition and plans the resulting query. So there is no stored data and no view-specific index — the plan talks about the base tables.'
  },
  setup: `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id), total REAL NOT NULL, status TEXT NOT NULL);
INSERT INTO customers (id,name,city) VALUES (1,'منى','القاهرة'),(2,'علي','الجيزة'),(3,'سارة','القاهرة');
INSERT INTO orders (id,customer_id,total,status) VALUES
  (1,1,120.0,'paid'),(2,1,80.0,'open'),(3,2,300.0,'paid'),(4,3,45.0,'open'),(5,3,60.0,'paid');
CREATE VIEW v_paid_orders AS
SELECT o.id AS order_id, c.name AS customer, c.city, o.total
FROM orders o JOIN customers c ON c.id = o.customer_id
WHERE o.status = 'paid';
CREATE INDEX idx_orders_status ON orders(status);`,
  query: 'SELECT city, count(*) AS paid_orders, sum(total) AS revenue\nFROM v_paid_orders\nGROUP BY city;',
  rows: 4,
  task: {
    ar: 'شغّل: تقرير من العرض. بعدين شغّل <code>SELECT * FROM v_paid_orders WHERE customer = \'منى\';</code> وشوف الخطة: المحرّك بيتعامل مع الجداول الأصلية ويستخدم فهرس `idx_orders_status`. وأخيرًا اعرض تعريف العرض: <code>SELECT sql FROM sqlite_master WHERE name = \'v_paid_orders\';</code>',
    en: 'Run it: a report from the view. Then run <code>SELECT * FROM v_paid_orders WHERE customer = \'منى\';</code> and read the plan: the engine works on the base tables and uses `idx_orders_status`. Finally show the definition: <code>SELECT sql FROM sqlite_master WHERE name = \'v_paid_orders\';</code>'
  },
  hint: {
    ar: 'الفايدة الحقيقية للعرض: مكان واحد لتعريف «الطلب المدفوع». لو الشرط اتغيّر، بيتغيّر في العرض وكل التقارير معاه.',
    en: 'The real value of a view: one place defining "a paid order". Change the condition once and every report follows.'
  },
  solution: "SELECT * FROM v_paid_orders WHERE customer = 'منى';",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    return { ok: true, msg: LAB.t('العرض رجّع ' + c.set.values.length + ' صفًا. راجع الخطة: هتلاقيها بتتكلم عن orders وcustomers مش عن العرض.', 'The view returned ' + c.set.values.length + ' row(s). Check the plan: it speaks about orders and customers, not about the view.') };
  },
  takeaway: {
    ar: 'العرض أداة تبسيط وتوحيد، مش أداة أداء: كل استعلام عليه بيتحوّل لاستعلام على الجداول. عشان كده فهرسة الجداول الأصلية هي اللي بتفرق. والعرض مفيد جدًا للأمان (تعرّض أعمدة محدّدة) وللتوثيق (تعريف واحد للقاعدة).',
    en: 'A view is a simplification and standardisation tool, not a performance tool: every query against it becomes a query on the base tables, so indexing the base tables is what matters. Views are still valuable for security (expose selected columns) and documentation (one definition of a rule).'
  },
  sources: [
    { label: 'SQLite — CREATE VIEW', url: 'https://sqlite.org/lang_createview.html' },
    { label: 'SQLite — views and query planning', url: 'https://sqlite.org/optoverview.html' }
  ]
});
