/* ---- station-52-unique-index.js ----
   المحطة 52: الفهرس الفريد — قيد وسرعة في نفس الوقت.
   الدرس: UNIQUE بيعمل فهرسًا تلقائيًا، وده اللي بيرفض التكرار وبيسرّع البحث. */
LAB.define({
  num: 52,
  cat: 'engine',
  title: { ar: 'الفهرس الفريد: قيد وسرعة معًا', en: 'Unique index: a constraint and a speed-up at once' },
  subtitle: { ar: 'sqlite_autoindex', en: 'sqlite_autoindex' },
  card: {
    ar: 'عمود UNIQUE ليه فهرس تلقائي اسمه sqlite_autoindex. هو اللي بيرفض التكرار وهو اللي بيسرّع البحث.',
    en: 'A UNIQUE column gets an automatic index called sqlite_autoindex. It rejects duplicates and speeds lookups.'
  },
  fact: {
    ar: 'لما تكتب `UNIQUE`، المحرّك بيعمل فهرسًا فريدًا تلقائيًا (تقدر تشوفه في `sqlite_master` و`PRAGMA index_list`). القيد والسرعة مش حاجتين منفصلتين: نفس البنية بتخلي التكرار مستحيلًا والبحث بالقيمة مباشرًا.',
    en: 'When you declare `UNIQUE`, the engine builds a unique index automatically (visible in `sqlite_master` and `PRAGMA index_list`). The constraint and the speed are not separate features: the same structure makes duplicates impossible and value lookups direct.'
  },
  setup: `CREATE TABLE users (
  id    INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name  TEXT NOT NULL
);
INSERT INTO users (id,email,name)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 30000)
  SELECT i, 'user' || i || '@example.com', 'مستخدم ' || i FROM n;`,
  query: "SELECT name FROM users WHERE email = 'user17777@example.com';",
  rows: 4,
  task: {
    ar: 'شغّل البحث بالإيميل: خطة بحث بالفهرس التلقائي `sqlite_autoindex_users_1` — مع إنك ما كتبتش `CREATE INDEX`. بعدين جرّب <code>INSERT INTO users (email,name) VALUES (\'user5@example.com\',\'مكرر\');</code> وشوف الرفض. وأخيرًا اعرض الفهارس: <code>PRAGMA index_list(users);</code>',
    en: 'Run the email lookup: an index seek on `sqlite_autoindex_users_1` — even though you never wrote `CREATE INDEX`. Then try <code>INSERT INTO users (email,name) VALUES (\'user5@example.com\',\'مكرر\');</code> and read the refusal. Finally list the indexes: <code>PRAGMA index_list(users);</code>'
  },
  hint: {
    ar: 'الفهرس التلقائي مش سري: هو فهرس حقيقي بياخد مساحة وبيتحدّث مع كل إدراج — بس مش محتاج تكتبه.',
    en: 'The automatic index is not magic: it is a real index that takes space and is updated on every insert — you just did not have to declare it.'
  },
  solution: "SELECT name FROM users WHERE email = 'user17777@example.com';",
  check: function (c) {
    if (c.error && /UNIQUE constraint failed/.test(c.error)) return { ok: true, msg: LAB.t('القيد اشتغل: الفهرس الفريد رفض الإيميل المكرر. نفس البنية اللي بتسرّع البحث هي اللي بتمنع التكرار.', 'The constraint fired: the unique index refused the duplicate email. The same structure that speeds lookups is what blocks duplicates.') };
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var t = c.tags || {};
    if (t.search) return { ok: true, msg: LAB.t('بحث بالفهرس `' + (t.index || 'sqlite_autoindex') + '` — الفهرس التلقائي شغّال من غير ما تكتبه.', 'Index seek on `' + (t.index || 'sqlite_autoindex') + '` — the automatic index works without you writing it.') };
    return { ok: true, msg: LAB.t('راجع الخطة: المفروض تشوف sqlite_autoindex.', 'Read the plan: you should see sqlite_autoindex.') };
  },
  takeaway: {
    ar: 'كل `UNIQUE` و`PRIMARY KEY` بيبقى فهرسًا، وده بيفسّر حاجة مهمة: إضافة قيد بتغيّر الأداء. لو محتاج قيدًا على عمود بيتكتب كتير، اعرف إنك بتدفع تكلفة فهرسة. والعكس: الفهرس اللي أنشأته بـ`CREATE UNIQUE INDEX` بيدي القيد والسرعة بنفس التكلفة.',
    en: 'Every `UNIQUE` and `PRIMARY KEY` is an index, which explains something important: adding a constraint changes performance. If you need a constraint on a heavily written column, know that you are paying index maintenance. Conversely, a `CREATE UNIQUE INDEX` gives you the constraint and the speed for the same cost.'
  },
  sources: [
    { label: 'SQLite — UNIQUE constraints create indexes', url: 'https://sqlite.org/lang_createtable.html#unique_constraints' },
    { label: 'SQLite — PRAGMA index_list', url: 'https://sqlite.org/pragma.html#pragma_index_list' }
  ]
});
