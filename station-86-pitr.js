/* ---- station-86-pitr.js ----
   المحطة 86: الاستعادة لنقطة زمنية.
   الدرس: نسخة كاملة + سجل تغييرات مؤرّخ = رجوع لأي لحظة، مش لآخر نسخة بس. */
LAB.define({
  num: 86,
  cat: 'ops',
  title: { ar: 'استعادة لنقطة زمنية (PITR)', en: 'Point-in-time recovery (PITR)' },
  subtitle: { ar: 'نسخة + سجل = أي لحظة', en: 'backup + log = any moment' },
  card: {
    ar: 'خطأ حصل الساعة 10:20. ارجع لـ10:15: نسخة كاملة + تطبيق السجل لحد الدقيقة دي.',
    en: 'A mistake happened at 10:20. Go back to 10:15: a full copy plus the log applied up to that minute.'
  },
  fact: {
    ar: 'الاستعادة لنقطة زمنية = نسخة أساسية (backup) + إعادة تطبيق سجل التغييرات (redo) لحد لحظة محدّدة. من غير السجل، تقدر ترجع لآخر نسخة بس. ومعاه، ترجع للثانية اللي قبل الخطأ.',
    en: 'Point-in-time recovery = a base backup plus replaying the change log (redo) up to a chosen moment. Without the log you can only return to the last backup. With it, you can return to the second before the mistake.'
  },
  setup: `CREATE TABLE accounts (id INTEGER PRIMARY KEY, name TEXT NOT NULL, balance REAL NOT NULL);
CREATE TABLE redo_log (seq INTEGER PRIMARY KEY, at TEXT NOT NULL, sql_text TEXT NOT NULL);
INSERT INTO accounts (id,name,balance) VALUES (1,'منى',500.0),(2,'علي',300.0);
INSERT INTO redo_log (seq,at,sql_text) VALUES
  (1,'2026-12-26 10:05:00','UPDATE accounts SET balance = balance - 100 WHERE id = 1;'),
  (2,'2026-12-26 10:10:00','UPDATE accounts SET balance = balance + 100 WHERE id = 2;'),
  (3,'2026-12-26 10:15:00','UPDATE accounts SET balance = balance - 50 WHERE id = 1;'),
  (4,'2026-12-26 10:20:00','DELETE FROM accounts WHERE id = 2;'),
  (5,'2026-12-26 10:25:00','UPDATE accounts SET balance = 0 WHERE id = 1;');`,
  query: 'SELECT * FROM accounts ORDER BY id;',
  rows: 4,
  task: {
    ar: 'المطلوب: ارجع للحالة عند <b>10:15</b>. اكتب استعلامًا يطبّق تغييرات السجل بالترتيب لحد 10:15 بس. النتيجة المتوقعة: منى 350 (500−100−50)، علي 400 (300+100). الخطأ اللي حصل الساعة 10:20 (حذف علي) ما اتنفّذش.',
    en: 'Target: return to the state at <b>10:15</b>. Write a script that applies the log entries in order up to 10:15 only. Expected: منى 350 (500−100−50), علي 400 (300+100). The 10:20 mistake (deleting علي) never runs.'
  },
  hint: {
    ar: 'في SQLite مفيش سكربت بيقرأ سجل ويعيد تنفيذه؛ في التطبيق الحقيقي بتقرأ الصفوف وتنفّذ كل `sql_text` بالترتيب. هنا: `SELECT sql_text FROM redo_log WHERE at <= \'2026-12-26 10:15:00\' ORDER BY seq` ثم تنفيذها يدويًا أو من سكربت.',
    en: 'SQLite has no script that replays a log for you; in a real application you read the rows and execute each `sql_text` in order. Here: `SELECT sql_text FROM redo_log WHERE at <= \'2026-12-26 10:15:00\' ORDER BY seq` then execute them.'
  },
  solution: "DELETE FROM accounts;\nINSERT INTO accounts (id,name,balance) VALUES (1,'منى',500.0),(2,'علي',300.0);\nUPDATE accounts SET balance = balance - 100 WHERE id = 1;\nUPDATE accounts SET balance = balance + 100 WHERE id = 2;\nUPDATE accounts SET balance = balance - 50 WHERE id = 1;\nSELECT * FROM accounts ORDER BY id;",
  runEach: true,
  fresh: true,
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var r = c.session.db.exec('SELECT id, balance FROM accounts ORDER BY id');
    if (!r.length) return { ok: false, msg: LAB.t('مفيش بيانات.', 'No data.') };
    var v = r[0].values;
    if (v.length === 2 && Number(v[0][1]) === 350 && Number(v[1][1]) === 400) return { ok: true, msg: LAB.t('تمام: 350 و400 — الحالة عند 10:15. الحذف اللي حصل 10:20 مش موجود، والتصفير اللي 10:25 كمان.', 'Correct: 350 and 400 — the state at 10:15. The 10:20 delete and the 10:25 zeroing never happened.') };
    return { ok: false, msg: LAB.t('الأرصدة: ' + v.map(function (x) { return x[0] + '=' + x[1]; }).join(' · ') + '. المطلوب 1=350 و2=400.', 'Balances: ' + v.map(function (x) { return x[0] + '=' + x[1]; }).join(' · ') + '. Expected 1=350 and 2=400.') };
  },
  takeaway: {
    ar: 'PITR هو الفرق بين «رجعت لآخر نسخة (وبقى فيه شغل ضايع)» و«رجعت للثانية اللي قبل الخطأ». بيعتمد على ثلاث حاجات: نسخة أساسية سليمة، سجل تغييرات كامل ومؤرّخ، واستعادة متجرّبة. لو أي واحدة ناقصة، الوعد بيسقط.',
    en: 'PITR is the difference between "restored the last backup (and lost work)" and "restored the second before the mistake". It needs three things: a valid base backup, a complete timestamped log, and a rehearsed restore. If any is missing, the promise collapses.'
  },
  sources: [
    { label: 'SQLite — backup and WAL', url: 'https://sqlite.org/backup.html' },
    { label: 'SQLite — WAL and recovery', url: 'https://sqlite.org/wal.html' }
  ]
});
