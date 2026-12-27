/* ---- station-80-procedures.js ----
   المحطة 80: الإجراءات المخزّنة: SQLite مالوش.
   الدرس: بدل ما تدوّر على الدالة اللي مش موجودة، شوف البدائل الحقيقية. */
LAB.define({
  num: 80,
  cat: 'program',
  title: { ar: 'الإجراءات المخزّنة: البدائل الحقيقية', en: 'Stored procedures: the real alternatives' },
  subtitle: { ar: 'مفيش CREATE PROCEDURE', en: 'there is no CREATE PROCEDURE' },
  card: {
    ar: 'SQLite مالوش إجراءات مخزّنة ولا دوال مستخدمة بلغة SQL. جرّب بنفسك وشوف البدائل.',
    en: 'SQLite has no stored procedures and no SQL-language functions. Try it yourself and see the alternatives.'
  },
  fact: {
    ar: '`CREATE PROCEDURE` مش موجود في SQLite: مفيش PL/SQL ولا T-SQL. البدائل الحقيقية: (1) سكربت من عدة عبارات في معاملة، (2) triggers للسلوك التلقائي، (3) دوال التطبيق المسجّلة، (4) عروض للاستعلامات المتكرّرة. وكل بديل ليه مكانه.',
    en: '`CREATE PROCEDURE` does not exist in SQLite: no PL/SQL, no T-SQL. The real alternatives: (1) a multi-statement script inside a transaction, (2) triggers for automatic behaviour, (3) application-registered functions, (4) views for repeated queries. Each has its place.'
  },
  setup: `CREATE TABLE accounts (id INTEGER PRIMARY KEY, name TEXT NOT NULL, balance REAL NOT NULL CHECK (balance >= 0));
CREATE TABLE transfers (id INTEGER PRIMARY KEY, from_id INTEGER NOT NULL, to_id INTEGER NOT NULL, amount REAL NOT NULL, at TEXT NOT NULL DEFAULT (datetime('now')));
INSERT INTO accounts (id,name,balance) VALUES (1,'منى',500.0),(2,'علي',300.0);`,
  query: 'SELECT * FROM accounts;',
  rows: 4,
  task: {
    ar: 'جرّب أول حاجة <code>CREATE PROCEDURE transfer(amount REAL) BEGIN SELECT 1; END;</code> — المحرّك هيرفض (نحو غير معروف). بعدين اعمل نفس الشغل بالبديل الحقيقي: معاملة من ثلاث عبارات (خصم، إضافة، تسجيل التحويل) في نص واحد. ده «الإجراء» في عالم SQLite: سكربت ذرّي.',
    en: 'First try <code>CREATE PROCEDURE transfer(amount REAL) BEGIN SELECT 1; END;</code> — the engine refuses it (unknown syntax). Then do the same work with the real alternative: a transaction of three statements (debit, credit, log the transfer) in one script. That is the "procedure" in SQLite: an atomic script.'
  },
  hint: {
    ar: 'البديل بيشتغل بنفس ضمانات الإجراء: BEGIN … COMMIT، ولو أي عبارة فشلت، ROLLBACK بيلغي الكل. الفرق إن السكربت بيتخزّن في كود التطبيق أو ملف، مش في قاعدة البيانات.',
    en: 'The alternative gives the same guarantees: BEGIN … COMMIT, and if any statement fails a ROLLBACK undoes everything. The difference is that the script lives in application code or a file, not in the database.'
  },
  solution: "BEGIN;\nUPDATE accounts SET balance = balance - 100 WHERE id = 1 AND balance >= 100;\nUPDATE accounts SET balance = balance + 100 WHERE id = 2;\nINSERT INTO transfers (from_id,to_id,amount) VALUES (1,2,100.0);\nCOMMIT;",
  fresh: true,
  check: function (c) {
    if (c.error && /syntax error|near "PROCEDURE"/i.test(c.error)) return { ok: false, msg: LAB.t('مفيش CREATE PROCEDURE في SQLite — ده اللي بنقوله. امسح السطر ده ونفّذ البديل: BEGIN ثم الخصم ثم الإضافة ثم التسجيل ثم COMMIT.', 'There is no CREATE PROCEDURE in SQLite — that is the point. Remove that line and run the alternative: BEGIN, debit, credit, log, COMMIT.') };
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var a = c.session.db.exec('SELECT balance FROM accounts ORDER BY id');
    var t = c.session.db.exec('SELECT count(*) FROM transfers');
    if (a.length && a[0].values[0][0] === 400 && a[0].values[1][0] === 400 && t[0].values[0][0] === 1) return { ok: true, msg: LAB.t('تمام: 400 و400 وسطر تحويل واحد. ده «الإجراء» في SQLite: معاملة من عدة عبارات، ذرّية بالكامل، ومخزّنة في كود التطبيق.', 'Correct: 400 and 400 with one transfer row. That is the SQLite "procedure": a multi-statement transaction, fully atomic, stored in application code.') };
    return { ok: false, msg: LAB.t('الأرصدة: ' + (a.length ? a[0].values.map(function (r) { return r[0]; }).join(' / ') : '—') + '، التحويلات: ' + t[0].values[0][0] + '. المطلوب 400 / 400 / 1.', 'Balances: ' + (a.length ? a[0].values.map(function (r) { return r[0]; }).join(' / ') : '—') + ', transfers: ' + t[0].values[0][0] + '. Expected 400 / 400 / 1.') };
  },
  takeaway: {
    ar: 'غياب الإجراءات المخزّنة قرار معماري: المنطق في التطبيق أسهل في الاختبار والنسخ المرئي، لكنه مش مشترك بين كل الكتّاب. عشان كده اللي بيتحط في قاعدة البيانات هو القيود والـtriggers (ضمانات)، واللي بيتحط في التطبيق هو الخطوات (سلوك).',
    en: 'The absence of stored procedures is an architectural choice: application logic is easier to test and version, but it is not shared by every writer. So the database holds guarantees (constraints, triggers) and the application holds steps (behaviour).'
  },
  sources: [
    { label: 'SQLite — SQL syntax (no stored procedures)', url: 'https://sqlite.org/lang.html' },
    { label: 'SQLite — application-defined functions', url: 'https://sqlite.org/appfunc.html' }
  ]
});
