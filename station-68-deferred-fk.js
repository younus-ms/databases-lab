/* ---- station-68-deferred-fk.js ----
   المحطة 68: القيد المؤجّل: ترتيب الإدراج مش مهم.
   الدرس: PRAGMA defer_foreign_keys — القيد بيتفحص عند الالتزام، مش عند كل عبارة. حقيقي في SQLite. */
LAB.define({
  num: 68,
  cat: 'txn',
  title: { ar: 'القيد المؤجّل: أدخل الابن قبل الأب', en: 'Deferred constraints: insert the child before the parent' },
  subtitle: { ar: 'PRAGMA defer_foreign_keys', en: 'PRAGMA defer_foreign_keys' },
  card: {
    ar: 'إدراج بند قبل الطلب بيرفض عادةً. مع القيد المؤجّل، الفحص يتأجّل للالتزام.',
    en: 'Inserting a line before its order is usually refused. With a deferred constraint, the check waits for commit.'
  },
  fact: {
    ar: 'المفتاح الأجنبي بيتفحص فورًا افتراضيًا. `PRAGMA defer_foreign_keys = ON` بيأجّل الفحص لآخر المعاملة — مفيد في الاستيراد الدوري (جداول مترابطة بترتيب عشوائي) وفي عمليات إعادة البناء.',
    en: 'Foreign keys are checked immediately by default. `PRAGMA defer_foreign_keys = ON` postpones the check to the end of the transaction — useful for cyclic imports (related tables in arbitrary order) and rebuilds.'
  },
  setup: `CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT NOT NULL);
CREATE TABLE lines (id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), item TEXT NOT NULL);`,
  query: "PRAGMA defer_foreign_keys = ON;\nBEGIN;\nINSERT INTO lines (id,order_id,item) VALUES (10, 99, 'كيبورد');\nINSERT INTO orders (id,customer) VALUES (99, 'منى');\nCOMMIT;",
  rows: 6,
  fresh: true,
  runEach: true,
  task: {
    ar: 'شغّل النص كما هو: بند بيتحول لطلب 99 اللي لسه ما اتعملش. عادي كان هيترفض. مع القيد المؤجّل الفحص بيتأجّل للـCOMMIT، وبعد ما الطلب اتضاف، الالتزام بينجح. بعدين جرّب من غير <code>PRAGMA defer_foreign_keys</code>.',
    en: 'Run it as is: a line pointing at order 99, which does not exist yet. Normally that is refused. With the deferred check it waits for COMMIT, and once the order is inserted the commit succeeds. Then try again without <code>PRAGMA defer_foreign_keys</code>.'
  },
  hint: {
    ar: 'التأجيل مش إلغاء: لو الطلب ما اتعملش خالص، الالتزام نفسه هيفشل. القيد لسه شغّال، بس بيقيس الحالة النهائية مش اللحظية.',
    en: 'Deferral is not cancellation: if the order never arrives, the commit itself fails. The constraint still runs — it just measures the final state, not each instant.'
  },
  solution: "PRAGMA defer_foreign_keys = ON;\nBEGIN;\nINSERT INTO lines (id,order_id,item) VALUES (10, 99, 'كيبورد');\nINSERT INTO orders (id,customer) VALUES (99, 'منى');\nCOMMIT;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.t('اترفض: ' + LAB.h.esc(c.error) + ' — ده الفحص الفوري. ضيف سطر PRAGMA defer_foreign_keys = ON قبل المعاملة.', 'Refused: ' + LAB.h.esc(c.error) + ' — that is the immediate check. Add PRAGMA defer_foreign_keys = ON before the transaction.') };
    var n = c.session.db.exec('SELECT count(*) FROM lines');
    var o = c.session.db.exec('SELECT count(*) FROM orders');
    if (n[0].values[0][0] === 1 && o[0].values[0][0] === 1) return { ok: true, msg: LAB.t('تمام: البند والطلب الاتنين موجودين، والفحص حصل عند الالتزام بعد ما اكتملت البيانات.', 'Correct: both line and order exist; the check ran at commit, once the data was complete.') };
    return { ok: false, msg: LAB.t('الصفوف: بنود ' + n[0].values[0][0] + '، طلبات ' + o[0].values[0][0] + '.', 'Rows: lines ' + n[0].values[0][0] + ', orders ' + o[0].values[0][0] + '.') };
  },
  takeaway: {
    ar: 'القيد المؤجّل أداة استيراد مش أداة إهمال: بيسمح بترتيب حر جوه معاملة واحدة، لكنه لسه بيرفض الالتزام لو البيانات النهائية ناقصة. الفرق بين «راجع الملف كله في الآخر» و«ارفض أول سطر» — والاتنين محتاجين مراجعة.',
    en: 'A deferred constraint is an import tool, not a way to relax: it allows any order inside one transaction while still refusing the commit if the final data is incomplete. The difference between "check the whole file at the end" and "reject the first line" — both still check.'
  },
  sources: [
    { label: 'SQLite — PRAGMA defer_foreign_keys', url: 'https://sqlite.org/pragma.html#pragma_defer_foreign_keys' },
    { label: 'SQLite — foreign key enforcement', url: 'https://sqlite.org/foreignkeys.html' }
  ]
});
