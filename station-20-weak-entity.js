/* ---- station-20-weak-entity.js ----
   المحطة 20: الكيان الضعيف.
   الدرس: بند الطلب مش ليه هوية لوحده: رقمه 1 في كل طلب. الهوية من الأب + الرقم. */
LAB.define({
  num: 20,
  cat: 'design',
  title: { ar: 'الكيان الضعيف: رقم البند بيبدأ من 1 كل طلب', en: 'Weak entity: line numbers restart per order' },
  subtitle: { ar: 'مفتاح مركّب مع الأب + CASCADE', en: 'key with the parent + CASCADE' },
  card: {
    ar: 'بند رقم 1 موجود في كل طلب. لو المفتاح رقم البند وحده، هيحصل تصادم. الهوية (طلب، بند).',
    en: 'Line 1 exists in every order. If the key is the line number alone, they collide. Identity is (order, line).'
  },
  fact: {
    ar: 'الكيان الضعيف (weak entity) مش ليه مفتاح كامل لوحده، فبياخد مفتاحه من الكيان القوي اللي بيحتويه: `PRIMARY KEY (order_id, line_no)`. ولما الأب يتمسح، الأبناء يتمسحوا معاه بـ`ON DELETE CASCADE`.',
    en: 'A weak entity has no complete key of its own, so it borrows one from the strong entity that owns it: `PRIMARY KEY (order_id, line_no)`. And when the parent is deleted, the children go with it via `ON DELETE CASCADE`.'
  },
  setup: `CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer TEXT NOT NULL,
  placed_at TEXT NOT NULL
);
INSERT INTO orders (id,customer,placed_at) VALUES
  (1,'منى','2026-12-01'),
  (2,'علي','2026-12-02');`,
  query: 'SELECT * FROM orders;',
  rows: 4,
  task: {
    ar: 'أنشئ جدول <code>order_lines</code> بمفتاح مركّب <code>(order_id, line_no)</code> ومفتاح أجنبي لـorders بـCASCADE. أضف بندين لكل طلب (بند 1 وبند 2)، واعرض البنود مع اسم العميل. لاحظ إن بند رقم 1 مكرّر مرتين — وده مسموح لأن الأب مختلف.',
    en: 'Create <code>order_lines</code> keyed by <code>(order_id, line_no)</code> with a CASCADE foreign key to orders. Add two lines per order (line 1 and 2), and list the lines with the customer name. Note line 1 appears twice — allowed because the parent differs.'
  },
  hint: {
    ar: '`CREATE TABLE order_lines (order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, line_no INTEGER NOT NULL, item TEXT NOT NULL, PRIMARY KEY (order_id, line_no));` — ثم 4 صفوف INSERT.',
    en: '`CREATE TABLE order_lines (order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, line_no INTEGER NOT NULL, item TEXT NOT NULL, PRIMARY KEY (order_id, line_no));` then 4 inserts.'
  },
  solution: "CREATE TABLE order_lines (\n  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,\n  line_no  INTEGER NOT NULL,\n  item     TEXT NOT NULL,\n  PRIMARY KEY (order_id, line_no)\n);\nINSERT INTO order_lines (order_id,line_no,item) VALUES\n  (1,1,'كيبورد'),(1,2,'ماوس'),\n  (2,1,'شاشة'),(2,2,'كابل');\nSELECT o.id AS order_id, o.customer, l.line_no, l.item\nFROM order_lines l JOIN orders o ON o.id = l.order_id\nORDER BY o.id, l.line_no;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var sch = c.session.schema();
    var t = sch.filter(function (o) { return o.name === 'order_lines'; })[0];
    if (!t) return { ok: false, msg: LAB.t('لسه مفيش جدول order_lines.', 'No order_lines table yet.') };
    var pk = t.cols.filter(function (x) { return x.pk; }).map(function (x) { return x.name; });
    if (pk.length !== 2) return { ok: false, msg: LAB.t('المفتاح لازم يكون (order_id, line_no) مع بعض.', 'The key must be (order_id, line_no) together.') };
    if (t.rows === 4) return { ok: true, msg: LAB.t('تمام: 4 بنود، ورقم البند مكرّر بين الطلبات (وده الصح). جرّب <code>DELETE FROM orders WHERE id=1;</code> وشوف البنود بتتمسح معاه.', 'Correct: 4 lines, and line numbers repeat across orders (as they should). Try <code>DELETE FROM orders WHERE id=1;</code> and watch its lines go with it.') };
    return { ok: false, msg: LAB.t('order_lines فيه ' + t.rows + ' صف. المطلوب 4.', 'order_lines has ' + t.rows + ' rows. Expected 4.') };
  },
  takeaway: {
    ar: 'لو رقم الكيان مش مميّز لوحده، يبقى مالهوش هوية مستقلة، وده علامة إنه جزء من كيان أكبر. المفتاح المركّب مع الأب + CASCADE بيحفظوا القاعدة: مفيش بند بلا طلب، ومفيش طلب متمسوح وباقي بنوده.',
    en: 'If an entity\'s number is not unique on its own, it has no independent identity — a sign it is part of a larger entity. The composite key with the parent plus CASCADE keeps the rule: no line without an order, and no deleted order leaving lines behind.'
  },
  sources: [
    { label: 'Chen — weak entity sets', url: 'https://dl.acm.org/doi/10.1145/320434.320440' },
    { label: 'SQLite — ON DELETE CASCADE', url: 'https://sqlite.org/foreignkeys.html#fk_actions' }
  ]
});
