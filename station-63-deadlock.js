/* ---- station-63-deadlock.js ----
   المحطة 63: الجمود (deadlock).
   الدرس: A ماسكة صف وبتطلب التاني، وB ماسكة التاني وبتطلب الأول: انتظار دائري. */
LAB.define({
  num: 63,
  cat: 'txn',
  title: { ar: 'الجمود: انتظار دائري', en: 'Deadlock: a circular wait' },
  subtitle: { ar: 'قفلان، وجلستان، ومفيش تقدم', en: 'two locks, two sessions, no progress' },
  card: {
    ar: 'A ماسكة صف 1 وبتطلب صف 2، وB ماسكة 2 وبتطلب 1. الاتنين مستنيين للأبد.',
    en: 'A holds row 1 and wants row 2; B holds row 2 and wants row 1. Both wait forever.'
  },
  fact: {
    ar: 'الجمود بيحصل لما كل جلسة ماسكة مورد وبتنتظر مورد ماسكه التانية. المحرّكات بتكشفه بطريقتين: كشف الدورة في رسم الانتظار (وإلغاء معاملة)، أو منع الانتظار بالكامل (timeout). الحل الهندسي: رتّب الموارد دايمًا بنفس الترتيب.',
    en: 'A deadlock happens when each session holds one resource and waits for one the other holds. Engines handle it two ways: cycle detection in the wait-for graph (abort a transaction), or prevention by timeout. The engineering fix: always acquire resources in the same order.'
  },
  mode: 'custom',
  setup: `CREATE TABLE seats (id INTEGER PRIMARY KEY, row_no INTEGER NOT NULL, taken INTEGER NOT NULL DEFAULT 0);
INSERT INTO seats (id,row_no) VALUES (1,1),(2,2);`,
  task: {
    ar: 'شغّل الخطوات: A بتقفل صف 1، B بتقفل صف 2، ثم A تطلب صف 2 (تستنى B)، وB تطلب صف 1 (تستنى A). شوف مؤشر «الكاشف» في الأرقام: جمود. وبعدها جرّب الترتيب الموحّد: الجلستان تطلبوا 1 ثم 2.',
    en: 'Run the steps: A locks row 1, B locks row 2, A asks for row 2 (waits on B), B asks for row 1 (waits on A). Watch the detector metric: deadlock. Then try a shared order: both sessions acquire row 1 then row 2.'
  },
  hint: {
    ar: 'القاعدة العملية: أي معاملة بتقفل أكثر من صف، لازم تقفلهم بترتيب ثابت (مثلًا بالـid تصاعديًا). الترتيب الثابت بيمنع الدورة من الأساس.',
    en: 'Practical rule: any transaction locking more than one row must lock them in a fixed order (say ascending id). A fixed order makes the cycle impossible.'
  },
  init: function (api) {
    LAB.lockPlayer(api, {
      steps: [
        { s: 'A', res: 'seat-1', lock: 'EXCLUSIVE', note: { ar: 'A قفلت صف 1.', en: 'A locked row 1.' } },
        { s: 'B', res: 'seat-2', lock: 'EXCLUSIVE', note: { ar: 'B قفلت صف 2.', en: 'B locked row 2.' } },
        { s: 'A', res: 'seat-2', lock: 'EXCLUSIVE', note: { ar: 'A بتطلب صف 2 — ماسكه B. A بتستنى.', en: 'A asks for row 2 — held by B. A waits.' } },
        { s: 'B', res: 'seat-1', lock: 'EXCLUSIVE', note: { ar: 'B بتطلب صف 1 — ماسكه A. دورة كاملة: جمود.', en: 'B asks for row 1 — held by A. A full cycle: deadlock.' } }
      ]
    });
  },
  takeaway: {
    ar: 'الجمود مش عيب في المحرّك: هو نتيجة طبيعية لقفل تدريجي بترتيب مختلف. علاجه في التطبيق: ترتيب موحّد، معاملات قصيرة، ومحاولة إعادة عند الفشل. وفي SQLite تحديدًا الكاتب واحد، فالجمود بين كاتبين مستحيل — لكن قفل القراءة الطويل بيخلي الكاتب يستنى، وده مشكلته العملية الحقيقية.',
    en: 'A deadlock is not an engine bug: it is the natural result of incremental locking in different orders. The fix lives in the application: a shared order, short transactions, and retry on failure. In SQLite specifically there is one writer, so writer-writer deadlock is impossible — but a long read lock makes the writer wait, and that is the practical problem.'
  },
  sources: [
    { label: 'SQLite — busy timeout and locking', url: 'https://sqlite.org/c3ref/busy_timeout.html' },
    { label: 'SQLite — WAL and concurrency', url: 'https://sqlite.org/wal.html' }
  ]
});
