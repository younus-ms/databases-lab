/* ---- station-01-relation-not-table.js ----
   المحطة 1: العلاقة مجموعة، والجدول كيس.
   الفكرة: SQL لا يعرف «ترتيب الصفوف» ولا يمنع التكرار إلا لو طلبته.
   كل الأرقام هنا من المحرّك نفسه: SELECT ثم SELECT DISTINCT على نفس البيانات. */
LAB.define({
  num: 1,
  cat: 'relational',
  title: { ar: 'العلاقة مش جدول: التكرار والترتيب', en: 'A relation is not a table: duplicates and order' },
  subtitle: { ar: 'SET مقابل BAG', en: 'set vs bag' },
  card: {
    ar: 'نفس الصف مرتين في الجدول، و`DISTINCT` بيرجّعه واحد. والمحرّك مش ملزم يرتّب.',
    en: 'The same row twice in a table, `DISTINCT` collapses it. And the engine owes you no order.'
  },
  fact: {
    ar: 'في الرياضيات العلاقة (relation) مجموعة: مفيش تكرار ومفيش ترتيب. الجدول في SQL كيس (bag): التكرار مسموح، والترتيب غير مضمون إلا لو كتبت `ORDER BY`.',
    en: 'Mathematically a relation is a set: no duplicates, no order. A SQL table is a bag: duplicates are allowed, and row order is not promised unless you write `ORDER BY`.'
  },
  setup: `CREATE TABLE signups (name TEXT, workshop TEXT);
INSERT INTO signups (name, workshop) VALUES
  ('منى','SQL'), ('منى','SQL'), ('علي','SQL'),
  ('سارة','Figma'), ('علي','Figma'), ('سارة','Figma');`,
  query: 'SELECT name, workshop FROM signups;',
  rows: 4,
  task: {
    ar: 'شغّل الاستعلام الأول: هتلاقي <b>6 صفوف</b> فيها تكرار. عدّله بحيث يرجّع <b>الأسماء بدون تكرار</b> (3 أسماء). بعد كده جرّب <code>SELECT DISTINCT name, workshop</code> وشوف ليه النتيجة 5 مش 3.',
    en: 'Run the first query: <b>6 rows</b>, with duplicates. Change it so it returns the <b>distinct names</b> (3 names). Then try <code>SELECT DISTINCT name, workshop</code> and see why that gives 5, not 3.'
  },
  hint: {
    ar: '`DISTINCT` بيشتغل على <b>الصف كله</b> مش على عمود واحد. لو عايز الأسماء بس، اعرض عمود الاسم لوحده.',
    en: '`DISTINCT` works on the <b>whole row</b>, not one column. To get names only, select the name column alone.'
  },
  solution: 'SELECT DISTINCT name FROM signups;',
  check: function (c) {
    if (!/\bdistinct\b/i.test(c.sql)) return { ok: false, msg: LAB.t('النتيجة فيها تكرار: لسه محتاج `DISTINCT`.', 'The result still has duplicates: you need `DISTINCT`.') };
    if (c.set && c.set.columns.length === 1 && c.set.values.length === 3) return { ok: true, msg: LAB.t('تمام: 3 أسماء فريدة، والعمود واحد.', 'Correct: 3 distinct names, one column.') };
    return { ok: false, msg: LAB.t('قريب. المطلوب عمود واحد فيه 3 أسماء (مش 5 صفوف).', 'Close. You want one column with 3 names (not 5 rows).') };
  },
  takeaway: {
    ar: 'الجدول بيسمح بالتكرار لأنه بيسجّل <b>أحداثًا</b> حصلت (منى سجّلت مرتين فعلًا). لما تحتاج مجموعة بلا تكرار، ده قرار بتاخده في الاستعلام بـ `DISTINCT` أو في التصميم بمفتاح أساسي. والترتيب اللي بتشوفه على الشاشة صدفة تنفيذ، مش وعد من المحرّك.',
    en: 'A table allows duplicates because it records <b>events</b> that happened (Mona really signed up twice). When you need a duplicate-free set, that is a decision you take in the query with `DISTINCT`, or in the design with a primary key. The order you see on screen is an execution accident, not a promise from the engine.'
  },
  sources: [
    { label: 'SQLite — SELECT, DISTINCT', url: 'https://sqlite.org/lang_select.html' },
    { label: 'Codd, A Relational Model of Data (1970)', url: 'https://dl.acm.org/doi/10.1145/362384.362685' }
  ]
});
