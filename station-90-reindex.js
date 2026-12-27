/* ---- station-90-reindex.js ----
   المحطة 90: إعادة بناء الفهارس.
   الدرس: REINDEX بيعيد بناء الشجرة، والصفحات بتنزل. القياس من page_count. */
LAB.define({
  num: 90,
  cat: 'ops',
  title: { ar: 'إعادة بناء الفهارس: REINDEX', en: 'Rebuilding indexes: REINDEX' },
  subtitle: { ar: 'الصفحات قبل وبعد', en: 'pages before and after' },
  card: {
    ar: 'فهرس بعد آلاف الحذف والتحديث بيبقى فيه مساحة مهدورة. REINDEX بيرجّعه مرتبًا.',
    en: 'An index after thousands of deletes and updates has wasted space. REINDEX rebuilds it compactly.'
  },
  fact: {
    ar: 'الفهرس شجرة على القرص: الحذف بيسيب فراغًا، والتحديث بيضيف إدخالات جديدة. `REINDEX` بيبني الشجرة من الأول، فبتنضغط. `VACUUM` بيعمل الشيء نفسه للملف كله ويعيد ترتيب الصفحات.',
    en: 'An index is an on-disk tree: deletes leave gaps and updates add new entries. `REINDEX` rebuilds the tree, compacting it. `VACUUM` does the same for the whole file and reorders pages.'
  },
  setup: `CREATE TABLE readings (id INTEGER PRIMARY KEY, sensor TEXT NOT NULL, value REAL NOT NULL);
CREATE INDEX idx_sensor ON readings(sensor);
INSERT INTO readings (id,sensor,value)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 40000)
  SELECT i, 'S' || (i % 4000), (i % 100) / 10.0 FROM n;
DELETE FROM readings WHERE id % 3 = 0;`,
  query: 'SELECT (SELECT count(*) FROM readings) AS rows_left, (SELECT * FROM pragma_page_count()) AS pages;',
  rows: 4,
  task: {
    ar: 'سجّل عدد الصفحات. بعدين شغّل <code>REINDEX;</code> وشغّل الاستعلام تاني: الصفحات بتنزل (المساحة المهدورة اتلمّت). جرّب كمان <code>VACUUM;</code> وشوف الفرق.',
    en: 'Note the page count. Then run <code>REINDEX;</code> and query again: the page count drops (wasted space reclaimed). Also try <code>VACUUM;</code> and compare.'
  },
  hint: {
    ar: '`REINDEX` بيعيد بناء الفهارس بس؛ `VACUUM` بيعيد بناء الملف كله. في الإنتاج بيتشغّلوا في نافذة صيانة لأنهم بيقفلوا الكتابة ويحتاجوا مساحة مؤقتة.',
    en: '`REINDEX` rebuilds indexes only; `VACUUM` rebuilds the whole file. In production both run in a maintenance window: they block writes and need temporary space.'
  },
  solution: 'REINDEX;\nSELECT (SELECT count(*) FROM readings) AS rows_left, (SELECT * FROM pragma_page_count()) AS pages;',
  runEach: true,
  fresh: true,
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (c.set && c.set.columns.length === 2 && c.set.values.length) {
      var r = c.set.values[0];
      return { ok: true, msg: LAB.t('الصفوف ' + r[0] + ' · الصفحات ' + r[1] + '. قارن الرقم ده بما قبل REINDEX: الفرق هو المساحة اللي رجعت.', 'Rows ' + r[0] + ' · pages ' + r[1] + '. Compare with the count before REINDEX: the difference is the reclaimed space.') };
    }
    return { ok: true, msg: LAB.t('شغّل REINDEX ثم الاستعلام.', 'Run REINDEX then the query.') };
  },
  takeaway: {
    ar: 'المساحة المهدرة مش مشكلة أداء مباشرة، لكنها بتكبر الملف والنسخ الاحتياطي. الصيانة الدورية (REINDEX/VACUUM بعد حذف كبير) بتحل ده. والأهم: لو الحذف نمط دائم، فالتقسيم بجداول وحذفها كاملة أرخص من آلاف الحذف الفردي.',
    en: 'Wasted space is not a direct performance problem, but it grows the file and the backups. Periodic maintenance (REINDEX/VACUUM after big deletes) handles it. More important: if deletes are a permanent pattern, partition into tables and drop whole parts — cheaper than thousands of individual deletes.'
  },
  sources: [
    { label: 'SQLite — REINDEX', url: 'https://sqlite.org/lang_reindex.html' },
    { label: 'SQLite — VACUUM', url: 'https://sqlite.org/lang_vacuum.html' }
  ]
});
