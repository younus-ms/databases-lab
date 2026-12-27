/* ---- station-89-consistent-snapshot.js ----
   المحطة 89: نسخة متسقة أثناء الكتابة.
   الدرس: تنسخ نصف البيانات وتكتب في النص = نسخة متناقضة. الحل: قراءة داخل معاملة واحدة. */
LAB.define({
  num: 89,
  cat: 'ops',
  title: { ar: 'نسخة متسقة أثناء الكتابة', en: 'A consistent copy while writes continue' },
  subtitle: { ar: 'النسخ داخل معاملة', en: 'copy inside a transaction' },
  card: {
    ar: 'تحويل مالي بين حسابين. لو نسخت بين الخصم والإضافة، نسختَ حالة ما حصلتش.',
    en: 'A transfer between accounts. Copy between the debit and the credit and you have captured a state that never existed.'
  },
  fact: {
    ar: 'الاتساق في النسخ معناه إن الصورة المنسوخة تطابق لحظة واحدة في الزمن. من غير معاملة، أي قراءة بين تغييرين بتطلع حالة وسيطة (فلوس ناقصة أو مضاعفة). المعاملة بتضمن إن كل القراءات من نفس اللحظة.',
    en: 'A consistent copy matches one instant in time. Without a transaction, a read between two changes sees an intermediate state (money missing or doubled). A transaction guarantees every read comes from the same instant.'
  },
  setup: `CREATE TABLE accounts (id INTEGER PRIMARY KEY, name TEXT NOT NULL, balance REAL NOT NULL);
CREATE TABLE snapshot (id INTEGER PRIMARY KEY, name TEXT NOT NULL, balance REAL NOT NULL);
INSERT INTO accounts (id,name,balance) VALUES (1,'منى',500.0),(2,'علي',500.0);`,
  query: "CREATE TABLE snapshot AS SELECT * FROM accounts WHERE 0;\nINSERT INTO snapshot SELECT * FROM accounts WHERE id = 1;\nUPDATE accounts SET balance = balance - 200 WHERE id = 1;\nINSERT INTO snapshot SELECT * FROM accounts WHERE id = 2;\nSELECT (SELECT sum(balance) FROM snapshot) AS copied_total, (SELECT sum(balance) FROM accounts) AS real_total;",
  runEach: true,
  fresh: true,
  rows: 6,
  task: {
    ar: 'شغّل النص: بتنسخ الحساب الأول، بعدين بتحوّل 200، بعدين بتنسخ التاني. المجموع المنسوخ ≠ الحقيقي (700 مقابل 1,000). أصلحه: انسخ <b>كله</b> في جملة واحدة (`INSERT INTO snapshot SELECT * FROM accounts`) أو داخل معاملة.',
    en: 'Run it: copy the first account, transfer 200, then copy the second. The copied total ≠ the real total (700 versus 1,000). Fix it: copy <b>everything</b> in one statement (`INSERT INTO snapshot SELECT * FROM accounts`) or inside a transaction.'
  },
  hint: {
    ar: 'الحل الأنظف: `BEGIN; DELETE FROM snapshot; INSERT INTO snapshot SELECT * FROM accounts; COMMIT;` — القراءة كلها في لحظة واحدة.',
    en: 'The cleaner fix: `BEGIN; DELETE FROM snapshot; INSERT INTO snapshot SELECT * FROM accounts; COMMIT;` — every read from one instant.'
  },
  solution: "DELETE FROM snapshot;\nBEGIN;\nINSERT INTO snapshot SELECT * FROM accounts;\nCOMMIT;\nSELECT (SELECT sum(balance) FROM snapshot) AS copied_total, (SELECT sum(balance) FROM accounts) AS real_total;",
  runEach: true,
  fresh: true,
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var r = c.session.db.exec('SELECT (SELECT sum(balance) FROM snapshot), (SELECT sum(balance) FROM accounts)');
    if (!r.length) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    var a = Number(r[0].values[0][0]), b = Number(r[0].values[0][1]);
    if (a === b) return { ok: true, msg: LAB.t('النسخة متسقة: ' + a + ' = ' + b + '. الصورة المنسوخة تطابق لحظة واحدة.', 'The copy is consistent: ' + a + ' = ' + b + '. The snapshot matches a single instant.') };
    return { ok: false, msg: LAB.t('المجموع المنسوخ ' + a + ' والحقيقي ' + b + ' — النسخة متناقضة.', 'Copied total ' + a + ' and real total ' + b + ' — the copy is inconsistent.') };
  },
  takeaway: {
    ar: 'أي نسخة بتتاخد على دفعات من غير معاملة بتحتمل تكون متناقضة. عشان كده النسخ الاحتياطي الحقيقي بياخد صورة على مستوى الملف أو بيعمل لقطة، مش بيقرأ جدولًا جدولًا. ولو لازم تقرأ على دفعات، اقرأ داخل معاملة واحدة بمستوى لقطة.',
    en: 'Any copy taken piecemeal without a transaction can be inconsistent. That is why real backups take a file-level image or a snapshot instead of reading table by table. If you must read in pieces, do it inside one snapshot transaction.'
  },
  sources: [
    { label: 'SQLite — transactions and consistency', url: 'https://sqlite.org/lang_transaction.html' },
    { label: 'SQLite — backup API', url: 'https://sqlite.org/backup.html' }
  ]
});
