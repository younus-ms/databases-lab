/* ---- station-69-long-transaction.js ----
   المحطة 69: المعاملة الطويلة: الكاتب بيستنى القرّاء.
   الدرس: قارئ ساب معاملة مفتوحة = الكاتب مستني. القياس: مدة القفل هي مدة الانتظار. */
LAB.define({
  num: 69,
  cat: 'txn',
  title: { ar: 'المعاملة الطويلة: مين بيستنى مين؟', en: 'Long transactions: who waits for whom?' },
  subtitle: { ar: 'busy timeout', en: 'busy timeout' },
  card: {
    ar: 'قراءة سايبة معاملة مفتوحة بتمنع الالتزام. في WAL القراءة ما بتحجبش، لكن القفل الطويل بيمنع التنظيف.',
    en: 'A read that leaves its transaction open blocks the commit. In WAL reads do not block writes, but a long reader blocks checkpointing.'
  },
  fact: {
    ar: 'المعاملة الطويلة بتخلي الأقفال تعيش طويلًا. في الوضع الافتراضي (rollback journal) القارئ بيمنع الكاتب من الالتزام؛ وفي WAL الكاتب بيكمّل، لكن ملف الـWAL بيكبر والقارئ القديم بيمنع التنظيف (checkpoint). والنتيجة العملية واحدة: وقت انتظار ونمو ملف.',
    en: 'A long transaction keeps its locks alive. In the default rollback-journal mode a reader blocks a writer\'s commit; in WAL the writer proceeds but the WAL file grows and the old reader blocks checkpointing. The practical result is the same: waiting and a growing file.'
  },
  mode: 'custom',
  setup: `CREATE TABLE events (id INTEGER PRIMARY KEY, kind TEXT NOT NULL);
INSERT INTO events (id,kind) VALUES (1,'login'),(2,'view');`,
  task: {
    ar: 'شغّل الخطوات: A بتفتح معاملة قراءة وتسيبها، B بتحاول تكتب وتلتزم فبتستنى. بعدها A تسيب، وB تكمّل. لاحظ إن الانتظار مش بسبب خطأ — بسبب قفل ماسكه جلسة مشغولة بحاجة تانية.',
    en: 'Run the steps: A opens a read transaction and leaves it open; B tries to write and commit and waits. Then A releases and B proceeds. Note the wait is not an error — it is a lock held by a session busy with something else.'
  },
  hint: {
    ar: 'في الإنتاج: معاملات قصيرة، وقراءة على نسخة (replica) للتقارير، ووضع WAL لو القراءة والكتابة متزامنتين. وأي كود بيفتح معاملة لازم يقفلها في finally.',
    en: 'In production: short transactions, reporting against a replica, and WAL mode when reads and writes overlap. And any code that opens a transaction must close it in a finally block.'
  },
  init: function (api) {
    LAB.lockPlayer(api, {
      steps: [
        { s: 'A', res: 'DB', lock: 'SHARED', note: { ar: 'A فتحت معاملة قراءة (ومش بتقفلها).', en: 'A opened a read transaction (and is not closing it).' } },
        { s: 'B', res: 'DB', lock: 'RESERVED', note: { ar: 'B عايزة تكتب: قفل محجوز — مسموح مع وجود قارئ.', en: 'B wants to write: reserved — allowed alongside a reader.' } },
        { s: 'B', res: 'DB', lock: 'EXCLUSIVE', note: { ar: 'B عايزة تلتزم: لازم EXCLUSIVE، وA لسه ماسكة SHARED. B بتستنى.', en: 'B wants to commit: needs EXCLUSIVE, and A still holds SHARED. B waits.' } },
        { s: 'A', res: 'DB', lock: 'release', note: { ar: 'A قفلت معاملتها (أخيرًا).', en: 'A finally closes its transaction.' } },
        { s: 'B', res: 'DB', lock: 'EXCLUSIVE', note: { ar: 'B التزمت.', en: 'B commits.' } },
        { s: 'B', res: 'DB', lock: 'release', note: { ar: 'خلصت.', en: 'Done.' } }
      ]
    });
  },
  takeaway: {
    ar: 'أغلى قفل هو اللي محدش بيقفله. معاملة مفتوحة في كود فيه استثناء، أو اتصال سايبه مفتوح في بركة اتصالات، بيمنع كتابة كل النظام. القاعدة: أقصر معاملة ممكنة، وإغلاق مضمون، وراقب مدة الأقفال كأنها مقياس أداء.',
    en: 'The most expensive lock is the one nobody releases. A transaction left open by an exception, or a connection parked in a pool, blocks writes for the whole system. Rule: the shortest possible transaction, guaranteed closure, and watch lock duration as a performance metric.'
  },
  sources: [
    { label: 'SQLite — WAL and checkpointing', url: 'https://sqlite.org/wal.html' },
    { label: 'SQLite — busy handler', url: 'https://sqlite.org/c3ref/busy_handler.html' }
  ]
});
