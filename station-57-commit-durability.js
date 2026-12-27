/* ---- station-57-commit-durability.js ----
   المحطة 57: الالتزام والمتانة.
   الدرس: الفرق بين «اتكتب» و«اتلتزم»: اللي مش ملتزم بيتلغي، واللي اتلتزم بيشوفه أي حد. */
LAB.define({
  num: 57,
  cat: 'txn',
  title: { ar: 'الالتزام: إمتى البيانات تبقى حقيقية؟', en: 'Commit: when does data become real?' },
  subtitle: { ar: 'COMMIT مقابل ROLLBACK', en: 'COMMIT versus ROLLBACK' },
  card: {
    ar: 'صفان بنفس الشكل: واحد اتلتزم فبقى موجود لأي جلسة، وواحد اترجع فاختفى.',
    en: 'Two identical rows: one committed and visible to any session, one rolled back and gone.'
  },
  fact: {
    ar: 'الالتزام (`COMMIT`) هو اللحظة اللي بتتحوّل فيها التغييرات من «شغل خاص بجلسة» إلى «حالة قاعدة البيانات». بعده أي جلسة تانية بتشوفها، وقبل كده ما حدش يشوفها (في القراءة الملتزمة). والمتانة (Durability) هي الوعد إن اللي اتلتزم يفضل موجود.',
    en: '`COMMIT` is the moment changes move from "a session\'s private work" to "the database state". After it, every other session sees them; before it, nobody does (under read committed). Durability is the promise that what committed stays.'
  },
  mode: 'custom',
  setup: `CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT NOT NULL, qty INTEGER NOT NULL DEFAULT 0);
INSERT INTO items (id,name,qty) VALUES (1,'كيبورد',10),(2,'ماوس',20);`,
  task: {
    ar: 'شغّل الخطوات: الجلسة A بتدرج صفًا وتلتزم، والجلسة B بتشوفه. بعدين A بتدرج صفًا وتتراجع، والجلسة B ما بتشوفهوش. قارن لوحة «البيانات الملتزمة» بلوحة كل جلسة.',
    en: 'Run the steps: session A inserts a row and commits, and session B sees it. Then A inserts another row and rolls back, and B never sees it. Compare the "committed data" panel with each session panel.'
  },
  hint: {
    ar: 'لاحظ إن صف الجلسة A بعد التراجع بيرجع للحالة الملتزمة — التراجع مش «حذف الصف»، هو إلغاء التغييرات غير الملتزمة كلها.',
    en: 'Note that session A returns to the committed state after the rollback — a rollback is not "deleting the row", it is discarding every uncommitted change.'
  },
  init: function (api) {
    LAB.txnPlayer(api, {
      seed: api.station.setup,
      iso: 'read_committed',
      tables: ['items'],
      steps: [
        { s: 'A', op: 'begin', note: { ar: 'A تبدأ معاملة.', en: 'A begins.' } },
        { s: 'A', op: 'exec', sql: "INSERT INTO items (id,name,qty) VALUES (3,'شاشة',5);", note: { ar: 'الصف اتكتب في نسخة A بس — لسه مش حقيقي.', en: 'The row exists only in A\'s copy — not real yet.' } },
        { s: 'B', op: 'exec', sql: 'SELECT * FROM items;', note: { ar: 'B ما بتشوفوش: التغيير غير ملتزم.', en: 'B does not see it: the change is uncommitted.' } },
        { s: 'A', op: 'commit', note: { ar: 'الالتزام: الصف بقى جزءًا من حالة قاعدة البيانات.', en: 'Commit: the row is now part of the database state.' } },
        { s: 'B', op: 'exec', sql: 'SELECT * FROM items;', note: { ar: 'B بتشوف الصف الجديد.', en: 'B sees the new row.' } },
        { s: 'A', op: 'begin', note: { ar: 'معاملة تانية.', en: 'A second transaction.' } },
        { s: 'A', op: 'exec', sql: "INSERT INTO items (id,name,qty) VALUES (4,'كابل',7);", note: { ar: 'صف رابع، غير ملتزم.', en: 'A fourth row, uncommitted.' } },
        { s: 'A', op: 'rollback', note: { ar: 'تراجع: الصف الرابع اختفى من نسخة A كمان.', en: 'Rollback: the fourth row disappears from A\'s copy too.' } },
        { s: 'B', op: 'exec', sql: 'SELECT * FROM items;', note: { ar: 'B ما شافتوش أصلًا.', en: 'B never saw it.' } }
      ]
    });
  },
  takeaway: {
    ar: '«حفظ» في التطبيق مش معناه «التزام» في قاعدة البيانات. أي شغل متعدد الخطوات لازم يلتزم في الآخر صريحًا، وأي مسار خطأ لازم يتراجع. ولو التطبيق بيقفل قبل الالتزام، الشغل كله بيروح — وده سلوك صح، مش عيب.',
    en: '"Saved" in an app is not "committed" in the database. Multi-step work must commit explicitly at the end and roll back on every error path. If the app dies before the commit, all that work is gone — and that is correct behaviour, not a bug.'
  },
  sources: [
    { label: 'SQLite — BEGIN/COMMIT/ROLLBACK', url: 'https://sqlite.org/lang_transaction.html' },
    { label: 'SQLite — atomic commit', url: 'https://sqlite.org/atomiccommit.html' }
  ]
});
