/* ---- station-62-sqlite-locks.js ----
   المحطة 62: أقفال SQLite: SHARED وRESERVED وEXCLUSIVE.
   الدرس: القارئ بياخد SHARED، والكاتب RESERVED، والالتزام محتاج EXCLUSIVE. */
LAB.define({
  num: 62,
  cat: 'txn',
  title: { ar: 'أقفال الملف: من SHARED لـEXCLUSIVE', en: 'File locks: from SHARED to EXCLUSIVE' },
  subtitle: { ar: 'بروتوكول قفل SQLite', en: 'SQLite\'s locking protocol' },
  card: {
    ar: 'قارئان معًا مسموح. كاتب واحد. والالتزام لازم يستنى القرّاء يمشوا.',
    en: 'Two readers at once are fine. One writer. And a commit must wait for the readers to leave.'
  },
  fact: {
    ar: 'SQLite بيقفل الملف على خمس حالات: UNLOCKED → SHARED (قراءة، عدة قرّاء معًا) → RESERVED (كاتب واحد ناوي يكتب، القرّاء لسه مسموحين) → PENDING (ممنوع قرّاء جدد) → EXCLUSIVE (الكتابة على القرص، مفيش حد تاني). الترتيب ده بيمنع كاتبين، وبيخلي الالتزام يستنى القرّاء.',
    en: 'SQLite locks the file in five states: UNLOCKED → SHARED (read; several readers at once) → RESERVED (one writer intends to write; readers still allowed) → PENDING (no new readers) → EXCLUSIVE (writing to disk; nobody else). This ordering prevents two writers and makes a commit wait for readers.'
  },
  mode: 'custom',
  setup: `CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
INSERT INTO items (id,name) VALUES (1,'كيبورد'),(2,'ماوس');`,
  task: {
    ar: 'شغّل الخطوات: A وB بياخدوا SHARED مع بعض (قراءة متوازية). A بتاخد RESERVED (ناوية تكتب). لما A تطلب EXCLUSIVE، بتستنى B لأنها لسه شايلة SHARED. أول ما B تسيب، A تاخد EXCLUSIVE وتلتزم. شوف جدول الأقفال بعد كل خطوة.',
    en: 'Run the steps: A and B both take SHARED (parallel reads). A takes RESERVED (intends to write). When A asks for EXCLUSIVE it waits for B, who still holds SHARED. Once B releases, A takes EXCLUSIVE and commits. Watch the lock table after each step.'
  },
  hint: {
    ar: 'ده سبب رسالة «database is locked» الشهيرة: كاتب مستني قارئ، والقارئ مش بيسيب. الحل: معاملات قصيرة، ووضع WAL اللي بيخلي القراءة ما تحجبش الكتابة.',
    en: 'This is where "database is locked" comes from: a writer waiting on a reader that will not let go. The fix: short transactions, and WAL mode, where readers do not block the writer.'
  },
  init: function (api) {
    LAB.lockPlayer(api, {
      steps: [
        { s: 'A', res: 'DB', lock: 'SHARED', note: { ar: 'A بقرأ: قفل مشترك.', en: 'A reads: a shared lock.' } },
        { s: 'B', res: 'DB', lock: 'SHARED', note: { ar: 'B بقرأ كمان: القرّاء بيتشاركوا.', en: 'B reads too: readers share.' } },
        { s: 'A', res: 'DB', lock: 'RESERVED', note: { ar: 'A ناوية تكتب: قفل محجوز، والقرّاء لسه مسموحين.', en: 'A intends to write: reserved, readers still allowed.' } },
        { s: 'A', res: 'DB', lock: 'EXCLUSIVE', note: { ar: 'A عايزة تلتزم: لازم EXCLUSIVE — بس B لسه بتقرأ. A بتستنى.', en: 'A wants to commit: it needs EXCLUSIVE — but B is still reading. A waits.' } },
        { s: 'B', res: 'DB', lock: 'release', note: { ar: 'B خلصت قراءة وسابت القفل.', en: 'B finished reading and released.' } },
        { s: 'A', res: 'DB', lock: 'EXCLUSIVE', note: { ar: 'دلوقتي A أخدت EXCLUSIVE والتزمت.', en: 'Now A gets EXCLUSIVE and commits.' } },
        { s: 'A', res: 'DB', lock: 'release', note: { ar: 'A سابت القفل بعد الالتزام.', en: 'A releases after committing.' } }
      ]
    });
  },
  takeaway: {
    ar: 'قفل واحد على مستوى الملف معناه: القراءة والكتابة بيتزاحموا. عشان كده SQLite فيه وضع WAL: القرّاء بيقروا نسخة ثابتة والكاتب بيكتب في ملف منفصل، فما بيتحاجزوش. لكن الكاتب لسه واحد — القاعدة الأساسية ما اتغيّرتش.',
    en: 'A single file-level lock means reads and writes contend. That is why SQLite has WAL mode: readers read a stable snapshot while the writer appends to a separate file, so they do not block each other. But there is still one writer — the core rule did not change.'
  },
  sources: [
    { label: 'SQLite — locking model', url: 'https://sqlite.org/lockingv3.html' },
    { label: 'SQLite — WAL mode', url: 'https://sqlite.org/wal.html' }
  ]
});
