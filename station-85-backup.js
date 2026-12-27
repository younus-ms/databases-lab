/* ---- station-85-backup.js ----
   المحطة 85: النسخة الاحتياطية: انسخ وتأكد.
   الدرس: النسخة اللي ما اتجرّبتش استعادتها مش نسخة. التحقق جزء من النسخ. */
LAB.define({
  num: 85,
  cat: 'ops',
  title: { ar: 'النسخة الاحتياطية: التحقق جزء منها', en: 'Backup: verification is part of it' },
  subtitle: { ar: 'انسخ، ثم قارن', en: 'copy, then compare' },
  card: {
    ar: 'انسخ جدولًا، ثم قارن الأعداد والمجاميع. لو الفرق مش صفر، النسخة ناقصة.',
    en: 'Copy a table, then compare counts and sums. Any difference means the backup is incomplete.'
  },
  fact: {
    ar: 'النسخة الاحتياطية عملية نسخ لحالة متسقة. النسخ من جدول لجدول (`CREATE TABLE b AS SELECT`) بيدي صورة لحظية داخل نفس الاتصال، والنسخ البايتي (`db.export()` أو `VACUUM INTO`) بيدي ملفًا كاملًا. وفي الحالتين لازم تتحقق: أعداد الصفوف، المجاميع، ووجود الفهارس.',
    en: 'A backup copies a consistent state. Table-to-table copying (`CREATE TABLE b AS SELECT`) gives a point-in-time image within the same connection; a byte-level copy (`db.export()` or `VACUUM INTO`) gives a whole file. Either way you must verify: row counts, totals, and indexes.'
  },
  setup: `CREATE TABLE payments (id INTEGER PRIMARY KEY, customer TEXT NOT NULL, amount REAL NOT NULL, at TEXT NOT NULL);
INSERT INTO payments (id,customer,amount,at)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 20000)
  SELECT i, 'عميل ' || (i % 300), (i % 700) + 10.0, printf('2026-12-%02d', (i % 28) + 1) FROM n;
CREATE INDEX idx_pay_at ON payments(at);`,
  query: 'SELECT count(*) AS rows_now, sum(amount) AS total_now FROM payments;',
  rows: 4,
  task: {
    ar: 'اعمل نسخة: <code>CREATE TABLE payments_backup AS SELECT * FROM payments;</code> ثم قارن بالطريقة اللي بتكشف النقص: <code>SELECT (SELECT count(*) FROM payments) - (SELECT count(*) FROM payments_backup) AS missing_rows, (SELECT sum(amount) FROM payments) - (SELECT sum(amount) FROM payments_backup) AS missing_amount;</code> — المطلوب صفر وصفر.',
    en: 'Make a copy: <code>CREATE TABLE payments_backup AS SELECT * FROM payments;</code> then verify in a way that catches incompleteness: <code>SELECT (SELECT count(*) FROM payments) - (SELECT count(*) FROM payments_backup) AS missing_rows, (SELECT sum(amount) FROM payments) - (SELECT sum(amount) FROM payments_backup) AS missing_amount;</code> — target zero and zero.'
  },
  hint: {
    ar: 'لاحظ إن `CREATE TABLE ... AS SELECT` ما بينسخشش الفهارس ولا القيود. النسخة البايتية بتنسخ كل حاجة — وده الفرق بين «نسخة بيانات» و«نسخة قاعدة بيانات».',
    en: 'Note that `CREATE TABLE ... AS SELECT` copies neither indexes nor constraints. A byte-level copy takes everything — the difference between "a copy of the data" and "a copy of the database".'
  },
  solution: 'CREATE TABLE payments_backup AS SELECT * FROM payments;\nSELECT (SELECT count(*) FROM payments) - (SELECT count(*) FROM payments_backup) AS missing_rows,\n       (SELECT sum(amount) FROM payments) - (SELECT sum(amount) FROM payments_backup) AS missing_amount;',
  runEach: true,
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var q = c.session.db.exec('SELECT (SELECT count(*) FROM payments) - (SELECT count(*) FROM payments_backup), (SELECT sum(amount) FROM payments) - (SELECT sum(amount) FROM payments_backup)');
    if (q.length && q[0].values.length) {
      var r = q[0].values[0];
      if (Number(r[0]) === 0 && Math.abs(Number(r[1])) < 0.001) return { ok: true, msg: LAB.t('الفرق صفر في العدد والمجموع: النسخة كاملة. في الإنتاج الخطوة الجاية: استعادة فعلية على بيئة منفصلة والتأكد إن التطبيق بيشتغل عليها.', 'Zero difference in count and total: the copy is complete. In production the next step is an actual restore on a separate environment, verifying the application runs on it.') };
      return { ok: false, msg: LAB.t('فيه فرق: صفوف ' + r[0] + '، مبلغ ' + r[1] + '.', 'There is a gap: rows ' + r[0] + ', amount ' + r[1] + '.') };
    }
    return { ok: false, msg: LAB.t('مفيش جدول نسخة بعد. شغّل CREATE TABLE payments_backup AS SELECT * FROM payments;', 'No backup table yet. Run CREATE TABLE payments_backup AS SELECT * FROM payments;') };
  },
  takeaway: {
    ar: 'النسخة الاحتياطية عقد: لازم تتحقق من محتواها، ولازم تتجرّب استعادتها. النسخ اللي بتفشل في الاستعادة بتفشل بصمت لشهور. القاعدة: نسخة + فحص أعداد/مجاميع + استعادة دورية على بيئة اختبار، وكل ده آلي.',
    en: 'A backup is a contract: verify its contents and test its restore. Backups that fail to restore fail silently for months. The rule: a copy, a count/total check, and a periodic restore on a test environment — all automated.'
  },
  sources: [
    { label: 'SQLite — backup API', url: 'https://sqlite.org/backup.html' },
    { label: 'SQLite — VACUUM INTO', url: 'https://sqlite.org/lang_vacuum.html' }
  ]
});
