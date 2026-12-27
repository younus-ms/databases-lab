/* ---- station-65-savepoint.js ----
   المحطة 65: SAVEPOINT: تراجع جزئي.
   الدرس: في نص المعاملة، تقدر ترجع لنقطة محدّدة وتسيب اللي قبلها. ده حقيقي في SQLite. */
LAB.define({
  num: 65,
  cat: 'txn',
  title: { ar: 'SAVEPOINT: تراجع جزئي جوه معاملة', en: 'SAVEPOINT: a partial rollback inside a transaction' },
  subtitle: { ar: 'ROLLBACK TO', en: 'ROLLBACK TO' },
  card: {
    ar: 'أربع خطوات: الثانية غلط. ارجع لنقطة قبلها وسيب الأولى واللي بعدها.',
    en: 'Four steps: the second is wrong. Roll back to a point before it and keep the rest.'
  },
  fact: {
    ar: '`SAVEPOINT name` بيعمل نقطة داخل المعاملة، و`ROLLBACK TO name` بيرجّع الحالة لها ويسيب المعاملة مفتوحة. ده بيسمح بمعالجة أخطاء جزئية (سطر فاشل في استيراد) من غير إلغاء الشغل كله.',
    en: '`SAVEPOINT name` marks a point inside a transaction; `ROLLBACK TO name` returns to it and leaves the transaction open. That allows partial error handling (one failed row in an import) without discarding the whole job.'
  },
  setup: `CREATE TABLE ledger (id INTEGER PRIMARY KEY, entry TEXT NOT NULL, amount REAL NOT NULL CHECK (amount <> 0));`,
  query: "BEGIN;\nINSERT INTO ledger (id,entry,amount) VALUES (1,'إيجار',1000);\nSAVEPOINT sp1;\nINSERT INTO ledger (id,entry,amount) VALUES (2,'خطأ',0);\nROLLBACK TO sp1;\nINSERT INTO ledger (id,entry,amount) VALUES (3,'كهرباء',300);\nCOMMIT;",
  rows: 6,
  fresh: true,
  runEach: true,
  task: {
    ar: 'شغّل النص كما هو: الإدراج الثاني (amount = 0) هيفشل بقيد CHECK، و`ROLLBACK TO sp1` بيلغيه، وبعدها الإدراج الثالث بيكمّل والالتزام بينجح. النتيجة: صفان (1 و3) بس.',
    en: 'Run it as is: the second insert (amount = 0) fails the CHECK constraint, `ROLLBACK TO sp1` discards it, the third insert continues and the commit succeeds. Result: two rows (1 and 3).'
  },
  hint: {
    ar: 'الفشل نفسه مش بيوقف المعاملة في SQLite؛ اللي بيوقفها هو قرارك. لو ما عملتش ROLLBACK TO، الالتزام في الآخر هيفشل.',
    en: 'A failed statement does not end the transaction in SQLite; your decision does. Without the ROLLBACK TO, the final commit would fail.'
  },
  solution: "BEGIN;\nINSERT INTO ledger (id,entry,amount) VALUES (1,'إيجار',1000);\nSAVEPOINT sp1;\nINSERT INTO ledger (id,entry,amount) VALUES (2,'خطأ',0);\nROLLBACK TO sp1;\nINSERT INTO ledger (id,entry,amount) VALUES (3,'كهرباء',300);\nCOMMIT;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var n = c.session.db.exec('SELECT count(*) FROM ledger');
    var ids = c.session.db.exec('SELECT id FROM ledger ORDER BY id');
    var got = n[0].values[0][0];
    var list = ids.length ? ids[0].values.map(function (r) { return r[0]; }).join(',') : '';
    if (got === 2 && list === '1,3') return { ok: true, msg: LAB.t('تمام: صفان فقط (1 و3)، وصف الخطأ اتلغى بالرجوع لنقطة الحفظ والمعاملة التزمت.', 'Correct: only rows 1 and 3; the bad row was discarded by the savepoint and the transaction committed.') };
    return { ok: false, msg: LAB.t('الصفوف دلوقتي: ' + got + ' (' + list + '). المطلوب 2 (1 و3).', 'Rows now: ' + got + ' (' + list + '). Expected 2 (1 and 3).') };
  },
  takeaway: {
    ar: 'نقاط الحفظ بتخلي معالجة الدفعات ممكنة: استيراد 10,000 سطر، والسطر رقم 7,432 غلط — مش منطقي تلغي التسعة آلاف. الـSAVEPOINT بيدي تسامحًا محسوبًا داخل معاملة واحدة، بدون ما تكسر الذرية على مستوى الدفعة.',
    en: 'Savepoints make batch processing practical: import 10,000 rows and row 7,432 is bad — discarding nine thousand makes no sense. A SAVEPOINT gives measured tolerance inside one transaction without breaking atomicity at the batch level.'
  },
  sources: [
    { label: 'SQLite — SAVEPOINT', url: 'https://sqlite.org/lang_savepoint.html' },
    { label: 'SQLite — transactions', url: 'https://sqlite.org/lang_transaction.html' }
  ]
});
