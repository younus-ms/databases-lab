/* ---- station-72-default-notnull.js ----
   المحطة 72: NOT NULL وDEFAULT.
   الدرس: «مش موجود» مقابل «القيمة الافتراضية»: قرار تصميم مش تفصيلة. */
LAB.define({
  num: 72,
  cat: 'program',
  title: { ar: 'NOT NULL وDEFAULT: الغياب مش قيمة', en: 'NOT NULL and DEFAULT: absence is not a value' },
  subtitle: { ar: 'قيم افتراضية وقيم ممنوعة', en: 'defaults and forbidden values' },
  card: {
    ar: 'عمود بـDEFAULT بياخد قيمة لو سيبته، وعمود NOT NULL بيرفض NULL الصريح.',
    en: 'A DEFAULT column fills itself when omitted; a NOT NULL column refuses an explicit NULL.'
  },
  fact: {
    ar: '`DEFAULT` بيشتغل لما العمود <b>يُترك</b> في العبارة؛ ولو كتبت `NULL` صريح، الـDEFAULT مش بيتطبّق. و`NOT NULL` بيمنع القيمة الغائبة تمامًا. الاتنين مع بعض بيعرّفوا سلوك العمود بوضوح.',
    en: '`DEFAULT` applies when the column is <b>omitted</b>; writing an explicit `NULL` bypasses it. `NOT NULL` forbids absence entirely. Together they define the column\'s behaviour precisely.'
  },
  setup: `CREATE TABLE tickets (
  id        INTEGER PRIMARY KEY,
  title     TEXT NOT NULL,
  status    TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed','hold')),
  priority  INTEGER NOT NULL DEFAULT 3 CHECK (priority BETWEEN 1 AND 5),
  created   TEXT NOT NULL DEFAULT (datetime('now')),
  closed_at TEXT
);
INSERT INTO tickets (id,title) VALUES (1,'طباعة مش شغالة');`,
  query: 'SELECT * FROM tickets;',
  rows: 4,
  expectError: true,
  task: {
    ar: 'شوف الصف الأول: الحالة والـpriority والتاريخ اتعبّوا تلقائيًا. بعدين جرّب <code>INSERT INTO tickets (id,title,status) VALUES (2,\'تست\',NULL);</code> — NULL صريح هيترفض بـNOT NULL. وجرّب حالة غير مسموحة (<code>\'deleted\'</code>) وشوف رفض CHECK.',
    en: 'Look at the first row: status, priority and timestamp filled themselves. Then try <code>INSERT INTO tickets (id,title,status) VALUES (2,\'test\',NULL);</code> — an explicit NULL is refused by NOT NULL. And try a disallowed status (<code>\'deleted\'</code>) to see the CHECK refusal.'
  },
  hint: {
    ar: 'الافتراضي مش بديل عن NOT NULL: DEFAULT بيمنع الغياب في الإدراج، لكنه ما بيمنعش NULL مكتوب صريحًا.',
    en: 'A default is not a substitute for NOT NULL: DEFAULT covers omission, not an explicit NULL.'
  },
  solution: "INSERT INTO tickets (id,title,status) VALUES (2,'تست',NULL);",
  check: function (c) {
    if (c.error && /NOT NULL constraint failed/.test(c.error)) return { ok: true, msg: LAB.t('NULL الصريح اترفض: DEFAULT مش بيشتغل مع NULL مكتوب. ده الفرق العملي بين الغياب والقيمة الفارغة.', 'An explicit NULL was refused: DEFAULT does not apply to a written NULL. That is the practical difference between absence and emptiness.') };
    if (c.error && /CHECK constraint failed/.test(c.error)) return { ok: true, msg: LAB.t('CHECK رفض الحالة غير المسموحة. جرّب كمان NULL في status.', 'CHECK refused the disallowed status. Also try NULL in status.') };
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    return { ok: true, msg: LAB.t('الصف اتقبل. جرّب NULL صريح أو حالة غير مسموحة عشان تشوف الرفض.', 'The row was accepted. Try an explicit NULL or a disallowed status to see a refusal.') };
  },
  takeaway: {
    ar: 'القيم الافتراضية بتقلّل الأخطاء وبتوحّد البيانات (كل التذاكر بتبدأ open). و`NOT NULL` بيحمي من الغياب الصامت. مع بعض بيعملوا عمودًا سلوكه واضح لكل من يكتب فيه — وده أهم من أي توثيق.',
    en: 'Defaults reduce mistakes and unify data (every ticket starts open). `NOT NULL` protects against silent absence. Together they give a column predictable behaviour for every writer — worth more than any documentation.'
  },
  sources: [
    { label: 'SQLite — DEFAULT clause', url: 'https://sqlite.org/lang_createtable.html#the_default_clause' },
    { label: 'SQLite — NOT NULL constraints', url: 'https://sqlite.org/lang_createtable.html#not_null_constraints' }
  ]
});
