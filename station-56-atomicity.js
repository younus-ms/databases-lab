/* ---- station-56-atomicity.js ----
   المحطة 56: الذرية — إما الكل أو لا شيء.
   الدرس: تحويل مالي بفشل في النص، والتراجع بيرجّع كل حاجة. البيانات حقيقية والخطأ من المحرّك. */
LAB.define({
  num: 56,
  cat: 'txn',
  title: { ar: 'الذرية: تحويل فشل في النص', en: 'Atomicity: a transfer that fails halfway' },
  subtitle: { ar: 'BEGIN … ROLLBACK', en: 'BEGIN … ROLLBACK' },
  card: {
    ar: 'خصم من حساب، إضافة لحساب، ثم إدراج مرفوض بقيد CHECK. التراجع بيلغي الكل.',
    en: 'Debit one account, credit another, then an insert rejected by CHECK. Rollback cancels everything.'
  },
  fact: {
    ar: 'المعاملة وحدة لا تتجزّأ: لو فشلت عبارة واحدة، كل ما سبقها في نفس المعاملة يتراجع. ده معنى الذرية (Atomicity) في ACID، والأداة `ROLLBACK` (أو الفشل نفسه).',
    en: 'A transaction is indivisible: if one statement fails, everything before it in the same transaction is undone. That is Atomicity in ACID, and the tool is `ROLLBACK` (or the failure itself).'
  },
  mode: 'custom',
  setup: `CREATE TABLE accounts (
  id      INTEGER PRIMARY KEY,
  name    TEXT NOT NULL,
  balance REAL NOT NULL CHECK (balance >= 0)
);
INSERT INTO accounts (id,name,balance) VALUES (1,'منى',500.0),(2,'علي',300.0);`,
  task: {
    ar: 'اضغط «الخطوة التالية» لحد الآخر. هتشوف: خصم 500 من منى، إضافة 500 لعلي، ثم إدراج برصيد سالب → المحرّك يرفضه بقيد CHECK. بعد التراجع، راجع الأرصدة: رجعت زي ما كانت (500 و300).',
    en: 'Press "Next step" to the end: debit 500 from منى, credit 500 to علي, then an insert with a negative balance — the engine refuses it with the CHECK constraint. After the rollback, check the balances: back to 500 and 300.'
  },
  hint: {
    ar: 'جرّب تغيّر آخر خطوة من ROLLBACK إلى COMMIT: هتلاقي المحرّك بيرفض الالتزام نفسه، لأن المعاملة فيها عبارة فاشلة.',
    en: 'Try changing the last step from ROLLBACK to COMMIT: the engine refuses the commit itself, because the transaction contains a failed statement.'
  },
  init: function (api) {
    LAB.txnPlayer(api, {
      seed: api.station.setup,
      iso: 'read_committed',
      tables: ['accounts'],
      steps: [
        { s: 'A', op: 'begin', note: { ar: 'منى بتحوّل 500 لعلي: تبدأ المعاملة.', en: 'Mona transfers 500 to Ali: transaction starts.' } },
        { s: 'A', op: 'exec', sql: 'UPDATE accounts SET balance = balance - 500 WHERE id = 1;', note: { ar: 'رصيد منى بقى 0 داخل المعاملة.', en: 'Mona is now at 0 inside the transaction.' } },
        { s: 'A', op: 'exec', sql: 'UPDATE accounts SET balance = balance + 500 WHERE id = 2;', note: { ar: 'رصيد علي بقى 800.', en: 'Ali is now at 800.' } },
        { s: 'A', op: 'exec', sql: "INSERT INTO accounts (id,name,balance) VALUES (3,'سارة',-10);", note: { ar: 'عبارة فاشلة: قيد CHECK يرفض الرصيد السالب. لاحظ إن الخطأ ما أوقفش المعاملة — بس سجّل فشلًا.', en: 'A failing statement: CHECK rejects the negative balance. Note the error did not end the transaction — it just marked a failure.' } },
        { s: 'A', op: 'rollback', note: { ar: 'التراجع بيلغي الخصم والإضافة مع بعض.', en: 'Rollback cancels the debit and the credit together.' } },
        { s: 'B', op: 'exec', sql: 'SELECT * FROM accounts;', note: { ar: 'جلسة تانية بتشوف الأرصدة الأصلية: 500 و300. مفيش تحويل حصل.', en: 'Another session sees the original balances: 500 and 300. No transfer happened.' } }
      ]
    });
  },
  takeaway: {
    ar: 'الذرية مش رفاهية: هي الفرق بين «فلوس اختفت» و«عملية ما حصلتش». أي عملية بتغيّر أكثر من صف لازم تكون في معاملة واحدة، وأي فشل لازم يترجم لتراجع كامل — مش لتصحيح يدوي بعدين.',
    en: 'Atomicity is not a luxury: it is the difference between "money vanished" and "nothing happened". Any operation touching more than one row belongs in one transaction, and any failure must become a full rollback — not a manual fix later.'
  },
  sources: [
    { label: 'SQLite — transactions', url: 'https://sqlite.org/lang_transaction.html' },
    { label: 'SQLite — CHECK constraints', url: 'https://sqlite.org/lang_createtable.html#check_constraints' }
  ]
});
