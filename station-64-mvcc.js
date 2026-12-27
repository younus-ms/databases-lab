/* ---- station-64-mvcc.js ----
   المحطة 64: MVCC: قراءة من غير ما تحجب الكتابة.
   الدرس: كل معاملة بتشتغل على نسخة (لقطة). القارئ مش بيقفل، لكن لازم ياخد باله من الكتابة. */
LAB.define({
  num: 64,
  cat: 'txn',
  title: { ar: 'MVCC: لقطة لكل معاملة', en: 'MVCC: a snapshot per transaction' },
  subtitle: { ar: 'القراءة ما بتحجبش الكتابة', en: 'readers do not block writers' },
  card: {
    ar: 'A شغالة على لقطة، وB بتكتب وتلتزم. A مش هتشوف الجديد، وقرارها ممكن يبقى قديم.',
    en: 'A works on a snapshot while B writes and commits. A never sees it — and its decision can be stale.'
  },
  fact: {
    ar: 'في MVCC كل معاملة بتقرأ نسخة ثابتة من البيانات (لقطة). الفايدة: القراءة ما بتحجبش الكتابة، والكتابة ما بتحجبش القراءة. التكلفة: القرارات بتُبنى على بيانات لحظة البدء — فلو حد غيّر الصف بعد كده، الكتابة لازم تتعارض (conflict) أو تفوز على القديم.',
    en: 'Under MVCC each transaction reads a fixed snapshot. The gain: reads do not block writes and writes do not block reads. The cost: decisions are based on the data as of the start — so if someone changed the row since, the write must either conflict or win over the old value.'
  },
  mode: 'custom',
  setup: `CREATE TABLE stock (id INTEGER PRIMARY KEY, item TEXT NOT NULL, qty INTEGER NOT NULL);
INSERT INTO stock (id,item,qty) VALUES (1,'كيبورد',10);`,
  task: {
    ar: 'المستوى مضبوط على «لقطة». شغّل: A قرأت الكمية 10، B باعت 8 (الكمية بقت 2) والتزمت، وA لسه شايفة 10، وبتكتب 9. النتيجة: رصيد غلط. لاحظ إن A ما شافتش غلطة، والقرار كان منطقي على بياناتها.',
    en: 'The level is SNAPSHOT. Run it: A reads 10 in stock, B sells 8 (leaving 2) and commits, A still sees 10 and writes 9. Result: a wrong balance. Note A saw no error; its decision was sound for its snapshot.'
  },
  hint: {
    ar: 'الحل في التطبيق: قفل متفائل بعمود إصدار (محطة 66)، أو قيد `CHECK (qty >= 0)` مع تحديث مشروط، أو مستوى تسلسلي. اللقطة لوحدها بتمنع الحجب مش بتضمن الصحة.',
    en: 'The application-level fixes: optimistic locking with a version column (station 66), a `CHECK (qty >= 0)` with a conditional update, or serializable isolation. A snapshot alone removes blocking, not incorrectness.'
  },
  init: function (api) {
    LAB.txnPlayer(api, {
      seed: api.station.setup,
      iso: 'snapshot',
      tables: ['stock'],
      steps: [
        { s: 'A', op: 'begin', note: { ar: 'A تبدأ على لقطة.', en: 'A begins on a snapshot.' } },
        { s: 'A', op: 'exec', sql: 'SELECT qty FROM stock WHERE id = 1;', note: { ar: 'A شافت 10.', en: 'A saw 10.' } },
        { s: 'B', op: 'begin', note: { ar: 'B تبدأ.', en: 'B begins.' } },
        { s: 'B', op: 'exec', sql: 'UPDATE stock SET qty = qty - 8 WHERE id = 1;', note: { ar: 'B باعت 8.', en: 'B sold 8.' } },
        { s: 'B', op: 'commit', note: { ar: 'B التزمت: الكمية الحقيقية 2.', en: 'B commits: the real quantity is 2.' } },
        { s: 'A', op: 'exec', sql: 'SELECT qty FROM stock WHERE id = 1;', note: { ar: 'A لسه شايفة 10 — لقطتها ثابتة.', en: 'A still sees 10 — its snapshot is fixed.' } },
        { s: 'A', op: 'exec', sql: 'UPDATE stock SET qty = 9 WHERE id = 1;', note: { ar: 'A كتبت 9 على أساس 10. المحرّك الحقيقي هيرفض ده لو فيه قيد، أو هيعمل تعارض. هنا النموذج بيسجّل النتيجة.', en: 'A wrote 9 based on 10. A real engine would refuse with a constraint or raise a conflict; the model records the outcome.' } },
        { s: 'A', op: 'commit', note: { ar: 'الالتزام حصل — والرصيد بقى 9 بدل 2.', en: 'The commit lands — the balance is 9 instead of 2.' } }
      ]
    });
  },
  takeaway: {
    ar: 'MVCC بيحل مشكلة الانتظار وبينقل المشكلة للتطبيق: بيانات قديمة بتُستخدم في قرارات جديدة. عشان كده أنظمة الحجز والدفع بتستخدم قفلًا متفائلًا (version) أو تحديثًا مشروطًا (`WHERE qty >= 8`). التصميم الصح بيمنع الخطأ قبل ما يحصل.',
    en: 'MVCC solves waiting and moves the problem to the application: stale data feeding fresh decisions. That is why booking and payment systems use optimistic locking (a version) or conditional updates (`WHERE qty >= 8`). Correct design prevents the error before it happens.'
  },
  sources: [
    { label: 'SQLite — snapshot reads in WAL mode', url: 'https://sqlite.org/wal.html' },
    { label: 'SQLite — isolation', url: 'https://sqlite.org/isolation.html' }
  ]
});
