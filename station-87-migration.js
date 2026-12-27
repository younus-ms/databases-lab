/* ---- station-87-migration.js ----
   المحطة 87: الترحيل: تغيير جدول ببيانات جوه.
   الدرس: إضافة عمود سهلة. تغيير قيد أو نوع = إعادة بناء الجدول بخطوات آمنة. */
LAB.define({
  num: 87,
  cat: 'ops',
  title: { ar: 'الترحيل: تغيير الجدول من غير ما تخسر بيانات', en: 'Migration: change the table without losing data' },
  subtitle: { ar: 'ALTER TABLE وإعادة البناء', en: 'ALTER TABLE and a rebuild' },
  card: {
    ar: 'ضيف عمودًا واملأه، ثم شيل قيدًا قديمًا بإعادة بناء الجدول — داخل معاملة واحدة.',
    en: 'Add a column and backfill it, then drop an old constraint by rebuilding the table — inside one transaction.'
  },
  fact: {
    ar: 'في SQLite `ALTER TABLE` بيدعم إضافة عمود وإعادة تسمية وحذف عمود (من 3.35)، لكن تغيير القيد أو النوع محتاج إعادة بناء: جدول جديد، نسخ البيانات، حذف القديم، إعادة تسمية — كله في معاملة واحدة عشان ما يبقاش فيه حالة نصف-مرحّلة.',
    en: 'SQLite supports adding a column, renaming, and dropping a column (since 3.35), but changing a constraint or type needs a rebuild: new table, copy data, drop old, rename — all inside one transaction so there is no half-migrated state.'
  },
  setup: `CREATE TABLE customers (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL,
  phone TEXT,
  age   INTEGER
);
INSERT INTO customers (id,name,phone,age) VALUES
  (1,'منى','0100',30),(2,'علي',NULL,25),(3,'سارة','0111',41);`,
  query: 'ALTER TABLE customers ADD COLUMN country TEXT NOT NULL DEFAULT \'EG\';',
  rows: 4,
  fresh: true,
  task: {
    ar: 'الخطوة 1: ضيف عمود <code>country</code> بقيمة افتراضية EG (بيسري على الصفوف الموجودة). الخطوة 2: أضف قيدًا على العمر (18–80) — ده محتاج إعادة بناء: جدول جديد بالقيد، نسخ البيانات، حذف القديم، إعادة تسمية. كله في معاملة واحدة.',
    en: 'Step 1: add a <code>country</code> column defaulting to EG (applies to existing rows). Step 2: add an age constraint (18–80) — that needs a rebuild: a new table with the constraint, copy the data, drop the old, rename. All inside one transaction.'
  },
  hint: {
    ar: 'الخطوات: `BEGIN; CREATE TABLE customers_new (... CHECK (age BETWEEN 18 AND 80)); INSERT INTO customers_new SELECT * FROM customers; DROP TABLE customers; ALTER TABLE customers_new RENAME TO customers; COMMIT;`',
    en: 'Steps: `BEGIN; CREATE TABLE customers_new (... CHECK (age BETWEEN 18 AND 80)); INSERT INTO customers_new SELECT * FROM customers; DROP TABLE customers; ALTER TABLE customers_new RENAME TO customers; COMMIT;`'
  },
  solution: "BEGIN;\nALTER TABLE customers ADD COLUMN country TEXT NOT NULL DEFAULT 'EG';\nCREATE TABLE customers_new (\n  id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT, age INTEGER CHECK (age BETWEEN 18 AND 80), country TEXT NOT NULL DEFAULT 'EG'\n);\nINSERT INTO customers_new (id,name,phone,age,country) SELECT id,name,phone,age,country FROM customers;\nDROP TABLE customers;\nALTER TABLE customers_new RENAME TO customers;\nCOMMIT;\nSELECT * FROM customers;",
  runEach: true,
  fresh: true,
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var r = c.session.db.exec('SELECT count(*) FROM customers');
    var cols = c.session.db.exec('PRAGMA table_info(customers)')[0].values.map(function (x) { return x[1]; });
    var hasCountry = cols.indexOf('country') >= 0;
    var ddl = c.session.db.exec("SELECT sql FROM sqlite_master WHERE name = 'customers'");
    var hasCheck = ddl.length && /CHECK/i.test(ddl[0].values[0][0]);
    if (r[0].values[0][0] === 3 && hasCountry && hasCheck) return { ok: true, msg: LAB.t('تمام: 3 صفوف، وعمود country، وقيد CHECK موجود — من غير فقد صف واحد. ده الترحيل الآمن: معاملة واحدة، وإعادة بناء لما ALTER ما يكفيش.', 'Correct: three rows, a country column, and a CHECK constraint — no row lost. That is a safe migration: one transaction, and a rebuild when ALTER cannot do it.') };
    return { ok: false, msg: LAB.t('النتيجة: صفوف ' + r[0].values[0][0] + ' (3)، country: ' + hasCountry + '، CHECK: ' + hasCheck + '.', 'State: rows ' + r[0].values[0][0] + ' (3), country: ' + hasCountry + ', CHECK: ' + hasCheck + '.') };
  },
  takeaway: {
    ar: 'الترحيل الآمن له ثلاث قواعد: معاملة واحدة، نسخة قبل التنفيذ، وخطة رجوع. وكل ترحيل بيتجرّب على نسخة من بيانات الإنتاج الحقيقية — لأن الفشل بيظهر في الصفوف الغريبة اللي مش في بيانات الاختبار.',
    en: 'Safe migration has three rules: one transaction, a backup before running, and a rollback plan. And every migration is rehearsed on a copy of real production data — failures show up in the odd rows that test data never has.'
  },
  sources: [
    { label: 'SQLite — ALTER TABLE', url: 'https://sqlite.org/lang_altertable.html' },
    { label: 'SQLite — the 12-step table rebuild', url: 'https://sqlite.org/lang_altertable.html#otheralter' }
  ]
});
