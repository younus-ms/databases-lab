/* ---- station-02-primary-key.js ----
   المحطة 2: المفتاح الأساسي — من التكرار إلى الهوية.
   الدرس: القيد بيرفض التكرار عند التنفيذ، مش بتنضيف لاحق. */
LAB.define({
  num: 2,
  cat: 'relational',
  title: { ar: 'المفتاح الأساسي: مين بيمنع التكرار؟', en: 'Primary key: who stops the duplicate?' },
  subtitle: { ar: 'قيد على مستوى المحرّك', en: 'an engine-level constraint' },
  card: {
    ar: 'جرّب تدخل عضو بنفس الرقم أو نفس الإيميل: المحرّك بيرفض، والرسالة بتقولك العمود بالاسم.',
    en: 'Try adding a member with the same id or the same email: the engine refuses and names the column.'
  },
  fact: {
    ar: 'المفتاح الأساسي قيد (constraint) بيتنفّذ جوه المحرّك: أي صف بيكرّر المفتاح يُرفض لحظة الكتابة. وده الفرق بين «اتفاق بين المبرمجين» و«قاعدة enforced».',
    en: 'A primary key is a constraint enforced inside the engine: any row repeating the key is refused at write time. That is the difference between a convention and an enforced rule.'
  },
  setup: `CREATE TABLE members (
  id    INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name  TEXT NOT NULL
);
INSERT INTO members (id, email, name) VALUES
  (1, 'mona@example.com', 'منى'),
  (2, 'ali@example.com',  'علي');`,
  query: 'SELECT * FROM members;',
  rows: 4,
  task: {
    ar: 'ابدأ الاستعلام ده زي ما هو، بعدين جرّب <code>INSERT INTO members (id,email,name) VALUES (2,\'sara@example.com\',\'سارة\');</code> — رقم مكرر. وبعدها جرّب إيميل مكرر مع رقم جديد. لاحظ إن رسالة الخطأ بتسمّي العمود بالظبط.',
    en: 'Run the query as it is, then try <code>INSERT INTO members (id,email,name) VALUES (2,\'sara@example.com\',\'سارة\');</code> — a duplicate id. Then a duplicate email with a new id. Notice the error message names the exact column.'
  },
  hint: {
    ar: 'المحرّك مش هيكمّل الصف خالص: `UNIQUE constraint failed` معناها إن القيد اشتغل، ومفيش صف نصّه اتكتب.',
    en: 'The engine does not half-write the row: `UNIQUE constraint failed` means the constraint fired and nothing was inserted.'
  },
  solution: "INSERT INTO members (id, email, name) VALUES (2, 'sara@example.com', 'سارة');",
  expectError: true,
  check: function (c) {
    if (c.error && /UNIQUE constraint failed: members\.id/.test(c.error)) {
      return { ok: true, msg: LAB.t('ده المطلوب: المحرّك رفض تكرار <b>id</b> وسمّى العمود. لو جرّبت إيميل مكرر هتلاقي نفس الرفض على <b>members.email</b>.', 'Exactly: the engine refused the duplicate <b>id</b> and named the column. A duplicate email gets the same refusal on <b>members.email</b>.') };
    }
    if (c.error && /UNIQUE constraint failed/.test(c.error)) return { ok: true, msg: LAB.t('قيد UNIQUE اشتغل. تمام.', 'The UNIQUE constraint fired. Good.') };
    if (c.res && c.res.ok && c.res.changes) return { ok: false, msg: LAB.t('الصف اتكتب فعلًا — جرّب تكرار مفتاح موجود (id = 1 أو 2) أو إيميل موجود.', 'The row was written — try repeating an existing key (id = 1 or 2) or an existing email.') };
    return { ok: false, msg: LAB.t('شغّل عبارة INSERT بمفتاح مكرر عشان تشوف الرفض.', 'Run an INSERT with a duplicate key to see the refusal.') };
  },
  takeaway: {
    ar: 'المفتاح الأساسي مش «عمود مميز» بس: هو <b>وعد</b> إن كل صف له هوية واحدة ثابتة. والقيد بيتحقق منه المحرّك في كل كتابة، فالبيانات الغلط ما بتدخلش أصلًا — وده أرخص بكتير من تنظيفها بعدين.',
    en: 'A primary key is not just "a special column": it is a <b>promise</b> that every row has one stable identity. The engine checks it on every write, so bad data never lands — far cheaper than cleaning it later.'
  },
  sources: [
    { label: 'SQLite — CREATE TABLE (PRIMARY KEY)', url: 'https://sqlite.org/lang_createtable.html' },
    { label: 'SQLite — UNIQUE constraints', url: 'https://sqlite.org/lang_createtable.html#unique_constraints' }
  ]
});
