/* ---- station-81-partitioning.js ----
   المحطة 81: التقسيم بجداول شهرية.
   الدرس: جدول واحد ضخم مقابل جداول شهرية + عرض بيجمعهم. الفرق في الخطة والقراءة. */
LAB.define({
  num: 81,
  cat: 'ops',
  title: { ar: 'التقسيم: جدول لكل شهر', en: 'Partitioning: one table per month' },
  subtitle: { ar: 'جداول + UNION ALL view', en: 'tables + a UNION ALL view' },
  card: {
    ar: 'نفس البيانات بطريقتين: جدول واحد، أو 12 جدولًا شهريًا وواجهة تجمعهم.',
    en: 'The same data two ways: one table, or twelve monthly tables behind a single view.'
  },
  fact: {
    ar: 'التقسيم بيحوّل جدولًا كبيرًا لجداول أصغر بنفس الشكل. الفايدة: القراءة الشهرية بتلمس جزءًا صغيرًا، والحذف القديم بيبقى `DROP TABLE` فوري، والصيانة بتتم على جزء. التكلفة: كل استعلام عابر للشهور لازم يجمع الأجزاء (`UNION ALL`)، والقيد الفريد لازم يبقى على مستوى أعلى.',
    en: 'Partitioning splits a big table into smaller tables of the same shape. The gains: a monthly read touches a small part, dropping old data is an instant `DROP TABLE`, and maintenance works per part. The costs: any cross-month query must union the parts, and global uniqueness must be enforced at a higher level.'
  },
  setup: `CREATE TABLE events_all (id INTEGER PRIMARY KEY, at TEXT NOT NULL, kind TEXT NOT NULL, amount REAL NOT NULL);
INSERT INTO events_all (id,at,kind,amount)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 60000)
  SELECT i, printf('2026-%02d-%02d', (i % 12) + 1, (i % 28) + 1),
         CASE i % 4 WHEN 0 THEN 'login' WHEN 1 THEN 'buy' WHEN 2 THEN 'view' ELSE 'logout' END,
         (i % 500) + 5.0 FROM n;
CREATE INDEX idx_all_at ON events_all(at);
CREATE TABLE events_2026_11 (id INTEGER PRIMARY KEY, at TEXT NOT NULL, kind TEXT NOT NULL, amount REAL NOT NULL);
CREATE TABLE events_2026_12 (id INTEGER PRIMARY KEY, at TEXT NOT NULL, kind TEXT NOT NULL, amount REAL NOT NULL);
INSERT INTO events_2026_11 SELECT * FROM events_all WHERE at LIKE '2026-11-%';
INSERT INTO events_2026_12 SELECT * FROM events_all WHERE at LIKE '2026-12-%';
CREATE INDEX idx_p11_at ON events_2026_11(at);
CREATE INDEX idx_p12_at ON events_2026_12(at);
CREATE VIEW events_parts AS
  SELECT * FROM events_2026_11 UNION ALL SELECT * FROM events_2026_12;`,
  query: "SELECT count(*) AS n, sum(amount) AS total FROM events_all WHERE at >= '2026-12-01' AND at < '2027-01-01';",
  rows: 4,
  task: {
    ar: 'شغّل: مسح على الجدول الواحد. بعدين استبدل الجدول بـ<code>events_2026_12</code> (الجزء الشهرى) وشغّل: نفس الرقم تقريبًا، وجدول أصغر بكثير. وأخيرًا استعلم من العرض <code>events_parts</code> لشهر ديسمبر وشوف إن العرض بيرجّع نفس النتيجة.',
    en: 'Run it: a scan over the single table. Then replace the table with <code>events_2026_12</code> (the monthly part) and run again: the same answer from a much smaller table. Finally query the <code>events_parts</code> view for December and see it return the same result.'
  },
  hint: {
    ar: 'الفايدة الحقيقية في التقليم (محطة 82): لو الشرط على الشهر، المحرّك يقرأ جزءًا واحدًا. العرض بيخلي التطبيق يشوف جدولًا واحدًا.',
    en: 'The real gain is pruning (station 82): a month predicate reads one part. The view lets the application see a single table.'
  },
  solution: "SELECT count(*) AS n, sum(amount) AS total FROM events_2026_12 WHERE at >= '2026-12-01' AND at < '2027-01-01';",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    var sql = (c.sql || '').toLowerCase();
    if (/events_2026_12/.test(sql) || /events_parts/.test(sql)) return { ok: true, msg: LAB.t('تمام: قرأت جزءًا واحدًا بدل الجدول الكامل، ونفس الرقم. في التطبيق العرض بيخفي التفصيلة دي.', 'Correct: you read one part instead of the whole table, with the same number. In the application the view hides that detail.') };
    return { ok: true, msg: LAB.t('ده على الجدول الواحد. جرّب نفس الاستعلام على events_2026_12 أو على العرض events_parts.', 'That is the single table. Try the same query on events_2026_12 or the events_parts view.') };
  },
  takeaway: {
    ar: 'التقسيم بيفيد لما الوصول دايمًا بمفتاح التقسيم (شهر، عميل، منطقة). لو الاستعلامات عابرة، هتدفع تكلفة التجميع في كل مرة. والقرار بيتاخد من أنماط الاستعلام الحقيقية مش من حجم الجدول.',
    en: 'Partitioning pays when access is always by the partition key (month, customer, region). With cross-cutting queries you pay the union cost every time. The decision comes from real query patterns, not from table size.'
  },
  sources: [
    { label: 'SQLite — UNION ALL and views', url: 'https://sqlite.org/lang_select.html#compound' },
    { label: 'SQLite — DROP TABLE', url: 'https://sqlite.org/lang_droptable.html' }
  ]
});
