/* ---- station-07-unique-vs-pk.js ----
   المحطة 7: UNIQUE مقابل PRIMARY KEY، ومفاجأة SQLite.
   الدرس: PRIMARY KEY في SQLite مش بيمنع NULL إلا لو قلت له. ده سلوك حقيقي موثّق. */
LAB.define({
  num: 7,
  cat: 'relational',
  title: { ar: 'UNIQUE مقابل PRIMARY KEY: مين بيسمح بـ NULL؟', en: 'UNIQUE vs PRIMARY KEY: which one allows NULL?' },
  subtitle: { ar: 'سلوك SQLite الموثّق', en: 'a documented SQLite quirk' },
  card: {
    ar: 'عمود UNIQUE قبل NULL مرتين. وعمود PRIMARY KEY نصي كمان. الحل: NOT NULL أو STRICT.',
    en: 'A UNIQUE column accepted two NULLs. So did a TEXT PRIMARY KEY. The fix: NOT NULL or STRICT.'
  },
  fact: {
    ar: 'في SQLite، `PRIMARY KEY` على عمود غير صحيح <b>لا</b> يعني `NOT NULL` تلقائيًا (سلوك قديم موثّق في الوثائق الرسمية). و`UNIQUE` بيسمح بأي عدد من NULL لأن NULL مش بيتساوى مع NULL.',
    en: 'In SQLite, `PRIMARY KEY` on a non-integer column does <b>not</b> imply `NOT NULL` automatically (an old, documented behaviour). And `UNIQUE` allows any number of NULLs because NULL never equals NULL.'
  },
  setup: `CREATE TABLE badge (
  id   INTEGER PRIMARY KEY,
  code TEXT UNIQUE
);
CREATE TABLE dept (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL
);
INSERT INTO badge (code) VALUES (NULL), (NULL), ('A');
INSERT INTO dept (code, name) VALUES ('IT','نظم المعلومات');`,
  query: 'SELECT id, code FROM badge;',
  rows: 4,
  task: {
    ar: 'شوف جدول <code>badge</code>: عمود UNIQUE وفيه NULL مرتين. بعدين جرّب <code>INSERT INTO dept (code,name) VALUES (NULL,\'مالية\');</code> — عمود PRIMARY KEY نصي. لو المحرّك قبلها، يبقى المفتاح الأساسي مش ضامن عدم-NULL هنا.',
    en: 'Look at <code>badge</code>: a UNIQUE column holding two NULLs. Then try <code>INSERT INTO dept (code,name) VALUES (NULL,\'مالية\');</code> — a TEXT PRIMARY KEY. If the engine accepts it, the primary key does not guarantee non-NULL here.'
  },
  hint: {
    ar: 'القاعدة اللي تنسى: `TEXT PRIMARY KEY` + SQLite = احتمال NULL. الحلول: `NOT NULL` مع المفتاح، أو جدول `STRICT`، أو `WITHOUT ROWID` (ده بيرفض NULL في المفتاح).',
    en: 'The rule to remember: `TEXT PRIMARY KEY` + SQLite = NULL allowed. Fixes: add `NOT NULL`, use a `STRICT` table, or `WITHOUT ROWID` (which rejects a NULL key).'
  },
  solution: "INSERT INTO dept (code, name) VALUES (NULL, 'مالية');",
  check: function (c) {
    if (c.error && /NOT NULL constraint failed|constraint failed/.test(c.error)) {
      return { ok: true, msg: LAB.t('المحرّك رفض NULL في المفتاح — لو ده جدول STRICT أو WITHOUT ROWID، يبقى ده الفرق.', 'The engine rejected the NULL key — if this is a STRICT or WITHOUT ROWID table, that is the difference.') };
    }
    if (c.res && c.res.ok && c.res.changes >= 1) {
      return { ok: true, msg: LAB.t('اتقبلت: صف بمفتاح أساسي NULL دخل الجدول. ده سلوك SQLite الموثّق. جرّب دلوقتي <code>CREATE TABLE dept2 (code TEXT PRIMARY KEY NOT NULL) STRICT;</code> وشوف الفرق.', 'Accepted: a row with a NULL primary key went in. That is the documented SQLite behaviour. Now try <code>CREATE TABLE dept2 (code TEXT PRIMARY KEY NOT NULL) STRICT;</code> and see the difference.') };
    }
    return { ok: false, msg: LAB.t('شغّل عبارة INSERT بالمفتاح NULL.', 'Run the INSERT with the NULL key.') };
  },
  takeaway: {
    ar: 'القيد اللي بتفترضه مش دايما اللي المحرّك بينفّذه. «المفتاح الأساسي مستحيل يكون NULL» صحيح في النظرية وفي معظم المحرّكات، لكن SQLite وثّقت استثناءها. القاعدة العملية: <b>اكتب `NOT NULL` صريح</b>، واستخدم `STRICT` في المشاريع الجديدة.',
    en: 'The constraint you assume is not always the one the engine enforces. "A primary key can never be NULL" is true in theory and in most engines, but SQLite documents its exception. Practical rule: <b>write `NOT NULL` explicitly</b>, and use `STRICT` on new tables.'
  },
  sources: [
    { label: 'SQLite — CREATE TABLE (PRIMARY KEY / NULL)', url: 'https://sqlite.org/lang_createtable.html#the_primary_key' },
    { label: 'SQLite — STRICT tables', url: 'https://sqlite.org/stricttables.html' }
  ]
});
