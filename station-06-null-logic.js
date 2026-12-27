/* ---- station-06-null-logic.js ----
   المحطة 6: NULL وثلاثية القيم.
   الدرس: `phone <> '0100'` مش عكس `phone = '0100'` لما القيمة NULL. */
LAB.define({
  num: 6,
  cat: 'relational',
  title: { ar: 'NULL: ليه صفوف اختفت من الفلتر؟', en: 'NULL: why did rows vanish from the filter?' },
  subtitle: { ar: 'منطق ثلاثي القيم', en: 'three-valued logic' },
  card: {
    ar: 'فلتر «مش الرقم ده» بيرجّع أقل من المتوقع، لأن NULL مش = ولا ≠. الفرق بينه وبين `IS NOT` بالأرقام.',
    en: 'A "not this number" filter returns fewer rows than expected, because NULL is neither = nor ≠. `IS NOT` fixes it.'
  },
  fact: {
    ar: 'في SQL المقارنة مع NULL بتنتج <b>UNKNOWN</b> مش TRUE ولا FALSE، وشرط WHERE بيمرّر TRUE بس. فـ`phone <> \'0100\'` بتستبعد اللي تليفونهم NULL، و`COUNT(phone)` مش بيعدّهم.',
    en: 'In SQL a comparison with NULL yields <b>UNKNOWN</b>, neither TRUE nor FALSE, and WHERE only passes TRUE. So `phone <> \'0100\'` drops the NULL phones, and `COUNT(phone)` never counts them.'
  },
  setup: `CREATE TABLE people (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL,
  phone TEXT
);
INSERT INTO people (id, name, phone) VALUES
  (1,'منى','0100'),
  (2,'علي','0111'),
  (3,'سارة','0100'),
  (4,'هدى', NULL),
  (5,'عمر', NULL);`,
  query: "SELECT name, phone FROM people WHERE phone <> '0100';",
  rows: 4,
  task: {
    ar: 'الجدول فيه 5 أشخاص، اتنين منهم تليفونهم NULL. شغّل الفلتر الحالي: هيرجّع صف واحد بس. عدّله بحيث يرجّع <b>الـ4 اللي مش 0100</b> (بما فيهم اللي تليفونهم NULL).',
    en: 'The table has 5 people, two with a NULL phone. Run the current filter: it returns just one row. Change it so it returns <b>all 3 who are not 0100</b> (including the NULL ones).'
  },
  hint: {
    ar: 'محتاج مقارنة بتتعامل مع NULL كقيمة: `phone IS NOT \'0100\'`. وفي SQLite كمان `IS DISTINCT FROM`.',
    en: 'You need a comparison that treats NULL as a value: `phone IS NOT \'0100\'`. SQLite also has `IS DISTINCT FROM`.'
  },
  solution: "SELECT name, phone FROM people WHERE phone IS NOT '0100';",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('الاستعلام رجّع صفوف؟', 'Did the query return rows?') };
    if (c.set.values.length === 3) {
      var nulls = c.set.values.filter(function (r) { return r[1] === null; }).length;
      return { ok: true, msg: LAB.t('صح: 3 صفوف، منهم ' + nulls + ' بتليفون NULL. `IS NOT` بيعامل NULL كقيمة بدل ما يسيبه UNKNOWN.', 'Correct: 3 rows, ' + nulls + ' of them with a NULL phone. `IS NOT` treats NULL as a value instead of leaving it UNKNOWN.') };
    }
    return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 3.', 'Returned ' + c.set.values.length + ' rows. Expected 3.') };
  },
  takeaway: {
    ar: 'NULL مش صفر ومش نص فاضي: هو «مش معروف». عشان كده `= NULL` و`<> NULL` الاتنين ما بيفلتروش، و`COUNT(col)` بيعدّ القيم المعروفة بس. القرار التصميمي: لو الحقل إلزامي، حُط `NOT NULL` وارتاح من السؤال كله.',
    en: 'NULL is not zero and not an empty string: it is "unknown". That is why `= NULL` and `<> NULL` filter nothing, and `COUNT(col)` counts only known values. The design decision: if a field is mandatory, put `NOT NULL` on it and the whole question disappears.'
  },
  sources: [
    { label: 'SQLite — NULL handling', url: 'https://sqlite.org/nulls.html' },
    { label: 'SQL standard — three-valued logic (ISO/IEC 9075)', url: 'https://www.iso.org/standard/76583.html' }
  ]
});
