/* ---- station-77-materialized.js ----
   المحطة 77: مادة عرض محسوبة (materialized) بـtriggers.
   الدرس: SQLite مالوش materialized view، فبتعملها بجدول + triggers بتحدّثه. */
LAB.define({
  num: 77,
  cat: 'program',
  title: { ar: 'عرض محسوب: جدول + triggers', en: 'A materialised view: table plus triggers' },
  subtitle: { ar: 'تقرير جاهز بدل حساب كل مرة', en: 'a precomputed report' },
  card: {
    ar: 'تقرير مجاميع بيتحسب كل مرة. خزّنه في جدول وخلّي trigger يحدّثه مع كل تغيير.',
    en: 'A totals report recomputed every time. Store it in a table and let triggers keep it current.'
  },
  fact: {
    ar: 'مادة العرض المحسوبة (materialized view) نتيجة مخزّنة فعلًا. SQLite مش فيه الدالة دي، فالحل: جدول نتائج + triggers على الجداول الأصلية تعدّله. الفايدة: قراءة فورية. التكلفة: كتابة أبطأ، واحتمال تعارض لو الـtrigger نسي حالة.',
    en: 'A materialised view is a stored result. SQLite has no such feature, so the pattern is: a results table plus triggers on the base tables that maintain it. The gain: instant reads. The cost: slower writes, and drift if a trigger misses a case.'
  },
  setup: `CREATE TABLE orders (id INTEGER PRIMARY KEY, city TEXT NOT NULL, total REAL NOT NULL);
CREATE TABLE city_totals (city TEXT PRIMARY KEY, orders INTEGER NOT NULL DEFAULT 0, revenue REAL NOT NULL DEFAULT 0);
INSERT INTO orders (id,city,total) VALUES (1,'القاهرة',100.0),(2,'القاهرة',50.0),(3,'الجيزة',70.0);
INSERT INTO city_totals (city,orders,revenue)
  SELECT city, count(*), sum(total) FROM orders GROUP BY city;
CREATE TRIGGER trg_orders_ai AFTER INSERT ON orders BEGIN
  INSERT INTO city_totals (city,orders,revenue) VALUES (NEW.city,1,NEW.total)
  ON CONFLICT(city) DO UPDATE SET orders = orders + 1, revenue = revenue + NEW.total;
END;`,
  query: 'SELECT * FROM city_totals ORDER BY revenue DESC;',
  rows: 4,
  task: {
    ar: 'التقرير المخزّن جاهز (مدينتان). ضيف طلبًا جديدًا: <code>INSERT INTO orders (id,city,total) VALUES (4,\'أسوان\',30.0);</code> — الـtrigger هيضيف مدينة جديدة للتقرير تلقائيًا. وبعدين <code>SELECT * FROM city_totals;</code>',
    en: 'The stored report is ready (two cities). Insert a new order: <code>INSERT INTO orders (id,city,total) VALUES (4,\'أسوان\',30.0);</code> — the trigger adds a new city to the report automatically. Then <code>SELECT * FROM city_totals;</code>'
  },
  hint: {
    ar: 'لاحظ إن الإدراج بيستخدم `ON CONFLICT ... DO UPDATE` (upsert) عشان يغطي الحالتين: مدينة جديدة ومدينة موجودة.',
    en: 'Note the insert uses `ON CONFLICT ... DO UPDATE` (upsert) to cover both cases: a new city and an existing one.'
  },
  solution: "INSERT INTO orders (id,city,total) VALUES (4,'أسوان',30.0);\nSELECT * FROM city_totals ORDER BY revenue DESC;",
  runEach: true,
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var t = c.session.db.exec("SELECT revenue FROM city_totals WHERE city = 'أسوان'");
    var base = c.session.db.exec('SELECT sum(total) FROM orders');
    var tot = c.session.db.exec('SELECT sum(revenue) FROM city_totals');
    if (t.length && Math.abs(base[0].values[0][0] - tot[0].values[0][0]) < 0.001) return { ok: true, msg: LAB.t('التقرير المخزّن متسق مع البيانات: مجموع الإيراد في الجدولين متساوٍ، وأسوان اتضافت تلقائيًا.', 'The stored report matches the data: the revenue totals agree, and أسوان was added automatically.') };
    return { ok: false, msg: LAB.t('التقرير مش متسق مع البيانات. راجع الـtrigger.', 'The report does not match the data. Check the trigger.') };
  },
  takeaway: {
    ar: 'الجدول المحسوب بيدّي قراءة سريعة، لكنه بيخلق نسخة تانية من الحقيقة — وكل نسخة ممكن تنحرف. عشان كده محتاج: triggers لكل نوع تغيير (إدراج/تحديث/حذف)، وأداة إعادة بناء دورية تتحقق من الاتساق. لو مش محتاج السرعة دي، اقرأ من الجداول الأصلية.',
    en: 'A precomputed table gives fast reads but creates a second copy of the truth — and copies drift. So it needs triggers for every kind of change (insert/update/delete) plus a periodic rebuild that verifies consistency. If you do not need the speed, read the base tables.'
  },
  sources: [
    { label: 'SQLite — triggers', url: 'https://sqlite.org/lang_createtrigger.html' },
    { label: 'SQLite — UPSERT (ON CONFLICT)', url: 'https://sqlite.org/lang_upsert.html' }
  ]
});
