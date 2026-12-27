/* ---- station-54-count.js ----
   المحطة 54: count(*) مقابل count(col) وحجم ما تقرأه.
   الدرس: count(*) بيعدّ الصفوف، count(col) بيتجاهل NULL، والفهرس بيقلّل القراءة. */
LAB.define({
  num: 54,
  cat: 'engine',
  title: { ar: 'count(*): نفس الرقم وطرق قراءة مختلفة', en: 'count(*): same number, different reads' },
  subtitle: { ar: 'COUNT(*) / COUNT(col) / فهرس', en: 'COUNT(*) / COUNT(col) / index' },
  card: {
    ar: 'عدّ الصفوف ممكن يقرأ الجدول كله، أو يقرأ فهرسًا أصغر. والنتيجة قد تتغيّر مع NULL.',
    en: 'Counting rows can read the whole table or a smaller index. And the number itself changes with NULL.'
  },
  fact: {
    ar: '`count(*)` بيعدّ كل الصفوف، و`count(col)` بيعدّ القيم الموجودة في العمود بس (NULL مش قيمة). ولو فيه فهرس على العمود، المحرّك بيقدر يعدّ من الفهرس (أصغر من الجدول) بدل قراءة الجدول كله — الخطة بتقول `SCAN ... USING COVERING INDEX`.',
    en: '`count(*)` counts every row; `count(col)` counts only existing values (NULL is not a value). With an index on the column, the engine can count from the index (smaller than the table) instead of reading the table — the plan says `SCAN ... USING COVERING INDEX`.'
  },
  setup: `CREATE TABLE messages (
  id     INTEGER PRIMARY KEY,
  thread TEXT NOT NULL,
  author TEXT,
  body   TEXT NOT NULL
);
INSERT INTO messages (id,thread,author,body)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 40000)
  SELECT i, 'th-' || (i % 500),
         CASE WHEN i % 7 = 0 THEN NULL ELSE 'user' || (i % 50) END,
         'نص الرسالة رقم ' || i
  FROM n;`,
  query: 'SELECT count(*) AS all_rows, count(author) AS with_author FROM messages;',
  rows: 3,
  task: {
    ar: 'شغّل: 40,000 صف، ومنهم 5,714 بلا مؤلف (كل سابع صف). بعدين أنشئ فهرسًا على <code>author</code> وشغّل تاني: الخطة هتقول `SCAN messages USING COVERING INDEX` — العدّ بيقرأ الفهرس الأصغر بدل الجدول. جرب كمان <code>SELECT count(*) FROM messages WHERE author IS NULL;</code>',
    en: 'Run it: 40,000 rows, 5,714 of them with no author (every seventh). Then create an index on <code>author</code> and run again: the plan says `SCAN messages USING COVERING INDEX` — counting reads the smaller index instead of the table. Also try <code>SELECT count(*) FROM messages WHERE author IS NULL;</code>'
  },
  hint: {
    ar: 'الفرق بين الرقمين هو عدد NULL. ولو عايز عدد القيم المختلفة: `count(DISTINCT author)`.',
    en: 'The gap between the two numbers is the NULL count. For distinct values use `count(DISTINCT author)`.'
  },
  solution: 'CREATE INDEX IF NOT EXISTS idx_messages_author ON messages(author);\nSELECT count(*) AS all_rows, count(author) AS with_author FROM messages;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var t = c.tags || {};
    if (c.set && c.set.values.length === 1) {
      var r = c.set.values[0];
      var extra = t.covering ? LAB.t(' والخطة بتقرأ من الفهرس المغطّي.', ' and the plan reads the covering index.') : '';
      return { ok: true, msg: LAB.t('العدّادان: ' + LAB.fmt(r[0]) + ' و' + LAB.fmt(r[1]) + ' — الفرق ' + LAB.fmt(r[0] - r[1]) + ' صفًا بلا مؤلف.' + extra, 'Counts: ' + LAB.fmt(r[0]) + ' and ' + LAB.fmt(r[1]) + ' — a gap of ' + LAB.fmt(r[0] - r[1]) + ' rows with no author.' + extra) };
    }
    return { ok: true, msg: LAB.t('راجع الخطة والرقمين.', 'Check the plan and the two numbers.') };
  },
  takeaway: {
    ar: 'العدّ مش عملية واحدة: `count(*)` سؤال عن الصفوف، و`count(col)` سؤال عن القيم. والفهرس بيغيّر التكلفة لأن صفحاته أصغر. لكن لو محتاج عدًّا سريعًا جدًا لجدول ضخم، الحل الحقيقي تخزين العدّاد نفسه (جدول إحصاءات) — لأن أي `count(*)` حقيقي لازم يمر على البيانات.',
    en: 'Counting is not one operation: `count(*)` asks about rows, `count(col)` about values. An index changes the cost because its pages are smaller. But for a very fast count on a huge table, the real answer is a stored counter (a statistics table) — any honest `count(*)` must touch the data.'
  },
  sources: [
    { label: 'SQLite — count() semantics', url: 'https://sqlite.org/lang_aggfunc.html#count' },
    { label: 'SQLite — covering index scans', url: 'https://sqlite.org/queryplanner.html#covidx' }
  ]
});
