/* ---- station-99-star-schema.js ----
   المحطة 99: مخطط النجمة.
   الدرس: من جدول مسطّح إلى جدول حقائق + أبعاد. نفس التقرير، وتصميم يحتمل أسئلة جديدة. */
LAB.define({
  num: 99,
  cat: 'analytics',
  title: { ar: 'مخطط النجمة: حقائق وأبعاد', en: 'Star schema: facts and dimensions' },
  subtitle: { ar: 'من المسطّح إلى النجمي', en: 'from flat to star' },
  card: {
    ar: 'جدول مبيعات مسطّح فيه كل حاجة. افصله إلى حقائق (أرقام) وأبعاد (أوصاف) واعمل نفس التقرير.',
    en: 'A flat sales table holding everything. Split it into facts (numbers) and dimensions (descriptions) and produce the same report.'
  },
  fact: {
    ar: 'مخطط النجمة: جدول حقائق في النص (المبالغ والكميات ومفاتيح الأبعاد)، وحوليه جداول أبعاد (منتج، مدينة، تاريخ). الفايدة: التقرير بيتحوّل لتجميع على الحقائق مع ربط بالأبعاد، وإضافة بُعد جديد ما بتغيّرش الحقائق. والتكلفة: ربط إضافي.',
    en: 'A star schema: a fact table at the centre (amounts, quantities, dimension keys) surrounded by dimension tables (product, city, date). The gain: reports become aggregation over facts joined to dimensions, and adding a dimension does not touch the facts. The cost: extra joins.'
  },
  setup: `CREATE TABLE flat_sales (id INTEGER PRIMARY KEY, city TEXT NOT NULL, product TEXT NOT NULL, category TEXT NOT NULL, at TEXT NOT NULL, qty INTEGER NOT NULL, price REAL NOT NULL);
INSERT INTO flat_sales (id,city,product,category,at,qty,price)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 30000)
  SELECT i, CASE i % 4 WHEN 0 THEN 'القاهرة' WHEN 1 THEN 'الجيزة' WHEN 2 THEN 'أسكندرية' ELSE 'أسوان' END,
         'منتج ' || (i % 100), CASE (i % 100) % 3 WHEN 0 THEN 'إلكترونيات' WHEN 1 THEN 'أثاث' ELSE 'ملابس' END,
         printf('2026-%02d', (i % 12) + 1), (i % 7) + 1, (i % 300) + 25.0 FROM n;
-- الأبعاد والحقائق
CREATE TABLE dim_city (city_id INTEGER PRIMARY KEY, city TEXT NOT NULL UNIQUE);
CREATE TABLE dim_product (product_id INTEGER PRIMARY KEY, product TEXT NOT NULL UNIQUE, category TEXT NOT NULL);
CREATE TABLE dim_date (date_id INTEGER PRIMARY KEY, month TEXT NOT NULL);
CREATE TABLE fact_sales (id INTEGER PRIMARY KEY, city_id INTEGER NOT NULL, product_id INTEGER NOT NULL, date_id INTEGER NOT NULL, qty INTEGER NOT NULL, price REAL NOT NULL);
INSERT INTO dim_city (city) SELECT DISTINCT city FROM flat_sales;
INSERT INTO dim_product (product, category) SELECT DISTINCT product, category FROM flat_sales;
INSERT INTO dim_date (month) SELECT DISTINCT at FROM flat_sales;
INSERT INTO fact_sales (id, city_id, product_id, date_id, qty, price)
  SELECT f.id, c.city_id, p.product_id, d.date_id, f.qty, f.price
  FROM flat_sales f
  JOIN dim_city c ON c.city = f.city
  JOIN dim_product p ON p.product = f.product
  JOIN dim_date d ON d.month = f.at;`,
  query: 'SELECT category, sum(qty * price) AS revenue FROM flat_sales GROUP BY category ORDER BY revenue DESC;',
  rows: 4,
  task: {
    ar: 'شغّل التقرير على الجدول المسطّح. بعدين اكتب نفس التقرير من مخطط النجمة: مجموع (qty × price) لكل فئة، مع ربط fact_sales بـdim_product. نفس الأرقام، وتصميم يسمح تضيف بُعدًا جديدًا من غير ما تلمس الحقائق.',
    en: 'Run the report on the flat table. Then write the same report from the star schema: sum(qty × price) per category, joining fact_sales to dim_product. Same numbers, and a design that lets you add a dimension without touching the facts.'
  },
  hint: {
    ar: '`SELECT p.category, sum(f.qty * f.price) FROM fact_sales f JOIN dim_product p ON p.product_id = f.product_id GROUP BY p.category ORDER BY 2 DESC;`',
    en: '`SELECT p.category, sum(f.qty * f.price) FROM fact_sales f JOIN dim_product p ON p.product_id = f.product_id GROUP BY p.category ORDER BY 2 DESC;`'
  },
  solution: 'SELECT p.category, sum(f.qty * f.price) AS revenue\nFROM fact_sales f\nJOIN dim_product p ON p.product_id = f.product_id\nGROUP BY p.category\nORDER BY revenue DESC;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || c.set.values.length !== 3) return { ok: false, msg: LAB.t('المطلوب 3 فئات.', 'Expected three categories.') };
    var star = c.set.values.map(function (r) { return Number(r[1]); }).reduce(function (a, b) { return a + b; }, 0);
    var flat = c.session.db.exec('SELECT sum(qty*price) FROM flat_sales')[0].values[0][0];
    if (Math.abs(star - flat) < 1) return { ok: true, msg: LAB.t('المجموع من النجمة = ' + Math.round(star) + '، ومن المسطّح = ' + Math.round(flat) + '. نفس الإيراد بتصميم أنظف: أرقام في الحقائق، أوصاف في الأبعاد.', 'Star total = ' + Math.round(star) + ', flat total = ' + Math.round(flat) + '. Same revenue, cleaner design: numbers in facts, descriptions in dimensions.') };
    return { ok: false, msg: LAB.t('المجموع مش متساوي: نجمة ' + star + ' مقابل مسطّح ' + flat + '.', 'Totals differ: star ' + star + ' versus flat ' + flat + '.') };
  },
  takeaway: {
    ar: 'مخطط النجمة بيحوّل «جدول فيه كل حاجة» إلى نموذج بيتحمّل أسئلة لم تُسأل بعد. القرار العملي: لو التقارير بتتغيّر باستمرار وتضيف أبعادًا، اذهب للنجمي. ولو التقرير واحد ثابت، المسطّح أبسط وأسرع (بدون ربط).',
    en: 'A star schema turns "one table with everything" into a model that tolerates questions not yet asked. The practical call: if reports keep changing and adding dimensions, go star. If there is one fixed report, the flat table is simpler and faster (no joins).'
  },
  sources: [
    { label: 'Kimball — the star schema', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/star-schema/' },
    { label: 'SQLite — joins and aggregates', url: 'https://sqlite.org/lang_select.html' }
  ]
});
