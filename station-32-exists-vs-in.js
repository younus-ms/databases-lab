/* ---- station-32-exists-vs-in.js ----
   المحطة 32: EXISTS مقابل IN.
   الدرس: EXISTS بيقف عند أول تطابق، IN بيبني قائمة. شوف الخطتين. */
LAB.define({
  num: 32,
  cat: 'query',
  title: { ar: 'EXISTS مقابل IN: خطتان مختلفتان', en: 'EXISTS vs IN: two different plans' },
  subtitle: { ar: 'قف عند أول تطابق مقابل ابنِ قائمة', en: 'stop at first match vs build a list' },
  card: {
    ar: 'سؤال واحد: مين عنده طلبات؟ EXISTS بيسأل صف بصف، IN بيجمع القائمة الأول.',
    en: 'One question: who has orders? EXISTS asks row by row; IN collects the list first.'
  },
  fact: {
    ar: '`EXISTS` بيسأل «فيه صف؟» وبيقف عند أول تطابق — مش محتاج يعرف العدد. `IN` بيبني قائمة القيم (LIST SUBQUERY) ثم يقارن بها، وده بيحتاج ذاكرة إضافية وشجرة مؤقتة. وفي SQLite المحرّك بيضيف Bloom filter لتسريع المطابقة.',
    en: '`EXISTS` asks "is there a row?" and stops at the first match — it never needs the count. `IN` builds the value list (LIST SUBQUERY) and compares against it, which needs extra memory and a temporary structure. SQLite adds a Bloom filter to speed the matching.'
  },
  setup: `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, total REAL NOT NULL);
INSERT INTO customers (id,name)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 200)
  SELECT i, 'عميل ' || i FROM n;
INSERT INTO orders (id,customer_id,total)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 20000)
  SELECT i, (i % 200) + 1, (i % 500) + 10.0 FROM n;`,
  query: 'SELECT count(*) AS customers_with_orders\nFROM customers c\nWHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);',
  rows: 4,
  task: {
    ar: 'الاستعلام بيعدّ العملاء اللي عندهم طلبات (200). شغّله، وبعدين اكتب نفس السؤال بـ<code>IN</code>: <code>WHERE c.id IN (SELECT customer_id FROM orders)</code>. قارن الخطتين: EXISTS بيعمل استعلامًا فرعيًا مترابطًا، وIN بيعمل LIST SUBQUERY + Bloom filter.',
    en: 'The query counts customers with orders (200). Run it, then write the same question with <code>IN</code>: <code>WHERE c.id IN (SELECT customer_id FROM orders)</code>. Compare plans: EXISTS gives a correlated subquery, IN gives LIST SUBQUERY + Bloom filter.'
  },
  hint: {
    ar: 'الاثنان صحيحان هنا. الفرق الحقيقي بيظهر مع NULL (محطة 24) ومع الجداول الكبيرة: IN بيبني القائمة كاملة حتى لو أول صف كفى.',
    en: 'Both are correct here. The real difference shows with NULL (station 24) and with big tables: IN builds the whole list even when the first row would do.'
  },
  solution: 'SELECT count(*) AS customers_with_orders\nFROM customers c\nWHERE c.id IN (SELECT customer_id FROM orders);',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    var v = Number(c.set.values[0][0]);
    if (v === 200) return { ok: true, msg: LAB.t('نفس الإجابة (200) بخطة مختلفة: ' + (c.tags && c.tags.bloom ? 'فيها Bloom filter ' : '') + 'و' + (c.tags && c.tags.subquery ? 'استعلام فرعي' : 'قائمة قيم') + '. الإجابة واحدة، والتكلفة مش واحدة.', 'Same answer (200) with a different plan: ' + (c.tags && c.tags.bloom ? 'Bloom filter, ' : '') + (c.tags && c.tags.subquery ? 'correlated subquery' : 'value list') + '. Same answer, different cost.') };
    return { ok: false, msg: LAB.t('النتيجة ' + v + '. المطلوب 200.', 'Result ' + v + '. Expected 200.') };
  },
  takeaway: {
    ar: 'اختار على حسب السؤال: «فيه ولا لأ؟» → `EXISTS` (بيقف بدري). «ضمن قائمة قيم؟» → `IN` (واضح للقوائم الصغيرة والثابتة). وللاستبعاد استخدم `NOT EXISTS` مش `NOT IN` (بسبب NULL). والأهم: الخطتين بيتغيّروا مع البيانات، فقيس مش تخمّن.',
    en: 'Choose by question: "does one exist?" → `EXISTS` (stops early). "In a list of values?" → `IN` (clear for small or literal lists). For exclusion use `NOT EXISTS`, not `NOT IN` (because of NULL). And above all: plans change with the data, so measure rather than guess.'
  },
  sources: [
    { label: 'SQLite — EXISTS', url: 'https://sqlite.org/lang_expr.html#exists' },
    { label: 'SQLite — Bloom filter optimisation', url: 'https://sqlite.org/optoverview.html#bloom' }
  ]
});
