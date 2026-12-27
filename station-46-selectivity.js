/* ---- station-46-selectivity.js ----
   المحطة 46: الانتقائية — نفس الخطة، وتكلفة مختلفة.
   الدرس: خطة البحث واحدة، لكن القيمة الشائعة بتكلّف أضعاف القيمة النادرة.
   الأرقام من المحرّك: نفس الاستعلام، قيمتان مختلفتان في التوزيع. */
LAB.define({
  num: 46,
  cat: 'engine',
  title: { ar: 'الانتقائية: نفس الخطة وتكلفة عشرة أضعاف', en: 'Selectivity: same plan, ten times the cost' },
  subtitle: { ar: 'ANALYZE وsqlite_stat1', en: 'ANALYZE and sqlite_stat1' },
  card: {
    ar: 'قيمة في 90% من الصفوف وقيمة في 10%: نفس خطة البحث، والزمن يفرق عشرة أضعاف.',
    en: 'A value in 90% of rows and one in 10%: the same seek plan, and a tenfold time difference.'
  },
  fact: {
    ar: 'الفهرس بيوفّر لما الشرط يختار <b>جزءًا صغيرًا</b> من الجدول. ومع القيمة الشائعة، خطة البحث نفسها لازم تمر على كل صف مطابق — فبتقرب من تكلفة المسح. `ANALYZE` بيجمع توزيع القيم في `sqlite_stat1` (عدد الصفوف ومتوسط الصفوف لكل قيمة) والمُحسِّن بيستخدمه.',
    en: 'An index pays off when the predicate selects a <b>small fraction</b> of the table. With a common value, the same seek plan must still visit every matching row — so its cost approaches a scan. `ANALYZE` records the value distribution in `sqlite_stat1` (row count and average rows per value), and the optimizer uses it.'
  },
  setup: `CREATE TABLE events (
  id    INTEGER PRIMARY KEY,
  city  TEXT NOT NULL,
  kind  TEXT NOT NULL,
  at    TEXT NOT NULL
);
INSERT INTO events (id,city,kind,at)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 40000)
  SELECT i,
         CASE WHEN i % 10 = 0 THEN 'أسوان' ELSE 'القاهرة' END,
         CASE i % 5 WHEN 0 THEN 'login' WHEN 1 THEN 'export' WHEN 2 THEN 'delete' WHEN 3 THEN 'share' ELSE 'view' END,
         '2026-12-' || printf('%02d', (i % 28) + 1)
  FROM n;
CREATE INDEX idx_events_city ON events(city);`,
  query: 'SELECT id, at FROM events WHERE city = \'القاهرة\';',
  rows: 4,
  task: {
    ar: 'شغّل: القاهرة في 36,000 صف (90%). سجّل الزمن. بعدين بدّل القيمة لـ<code>\'أسوان\'</code> (4,000 صف، 10%) وشغّل: الخطة هي هي، والزمن أقل بكتير. وأخيرًا <code>ANALYZE;</code> ثم <code>SELECT tbl, idx, stat FROM sqlite_stat1;</code> عشان تشوف التوزيع اللي المحرّك سجّله.',
    en: 'Run it: القاهرة appears in 36,000 rows (90%). Note the time. Then switch to <code>\'أسوان\'</code> (4,000 rows, 10%) and run: the plan is identical and the time is far lower. Finally <code>ANALYZE;</code> then <code>SELECT tbl, idx, stat FROM sqlite_stat1;</code> to see the distribution the engine recorded.'
  },
  hint: {
    ar: 'الخطة لوحدها مش كفاية للحكم على الأداء: لازم تعرف كام صف بيطابق الشرط. ده اللي بيسمّى الانتقائية، وهو اللي `sqlite_stat1` بيقيسه.',
    en: 'The plan alone does not settle performance: you need to know how many rows match. That is selectivity, and it is what `sqlite_stat1` measures.'
  },
  solution: 'ANALYZE;\nSELECT tbl, idx, stat FROM sqlite_stat1;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (c.set && /stat/.test(c.set.columns.join(','))) {
      var row = c.set.values.filter(function (r) { return r[1] === 'idx_events_city'; })[0];
      return { ok: true, msg: row ? LAB.t('الإحصاء اتسجّل: `' + row[2] + '` — 40,000 صف، ومتوسط 20,000 لكل قيمة مدينة. المحرّك دلوقتي عارف إن أي قيمة مدينة بتغطي نصف الجدول تقريبًا.', 'Statistics recorded: `' + row[2] + '` — 40,000 rows, average 20,000 per city value. The engine now knows any city covers about half the table.') : LAB.t('الإحصاءات موجودة، بس مش لـidx_events_city.', 'Statistics exist, but not for idx_events_city.') };
    }
    if (c.set && c.set.values.length) {
      return { ok: true, msg: LAB.t('رجّع ' + LAB.fmt(c.set.values.length) + ' صفًا في ' + LAB.ms(c.res.ms) + '. بدّل القيمة لأسوان وقارن الزمن، وبعدها ANALYZE.', 'Returned ' + LAB.fmt(c.set.values.length) + ' rows in ' + LAB.ms(c.res.ms) + '. Switch to أسوان and compare the time, then ANALYZE.') };
    }
    return { ok: true, msg: LAB.t('راجع الخطة والزمن، وبعدها ANALYZE.', 'Check the plan and the time, then ANALYZE.') };
  },
  takeaway: {
    ar: 'الخطة نفسها مش ضمان: خطة بحث على قيمة موجودة في 90% من الصفوف بتقرأ 36,000 صف. الانتقائية هي السؤال الحقيقي: كام صف هيطابق؟ ولو الجواب كبير، الفهرس مش هيساعد كتير — والحل وقتها تصميم استعلام مختلف (تجميع، تقرير مسبق، أو تقسيم) مش فهرس إضافي.',
    en: 'The same plan is no guarantee: a seek on a value present in 90% of rows still reads 36,000 rows. Selectivity is the real question: how many rows match? If the answer is large, the index will not help much — and the fix is a different query shape (aggregation, precomputed report, partitioning), not another index.'
  },
  sources: [
    { label: 'SQLite — the query planner and statistics', url: 'https://sqlite.org/optoverview.html' },
    { label: 'SQLite — ANALYZE and sqlite_stat1', url: 'https://sqlite.org/lang_analyze.html' }
  ]
});
