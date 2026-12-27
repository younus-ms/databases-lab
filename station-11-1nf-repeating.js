/* ---- station-11-1nf-repeating.js ----
   المحطة 11: الصورة الطبيعية الأولى (1NF) — المجموعات المتكرّرة.
   الدرس: phone1/phone2/phone3 مش تصميم، ده جدول مستخبّي جوه صف. */
LAB.define({
  num: 11,
  cat: 'design',
  title: { ar: '1NF: التليفونات المتكرّرة في أعمدة', en: '1NF: repeated phones in columns' },
  subtitle: { ar: 'الصورة الطبيعية الأولى', en: 'first normal form' },
  card: {
    ar: 'عمود لكل تليفون معناها سقف لعدد التليفونات. حوّلها لصفوف وكل حاجة تبقى سهلة.',
    en: 'A column per phone means a ceiling on phones. Turn them into rows and everything gets easier.'
  },
  fact: {
    ar: 'الـ1NF بيطلب إن كل خلية تحمل <b>قيمة واحدة</b> وكل صف يمثّل <b>سجلًا واحدًا</b>. تصميم `phone1, phone2, phone3` بيخالف ده: بيحط ثلاث قيم في صف واحد، وبيفرض سقفًا على العدد.',
    en: '1NF requires every cell to hold <b>one value</b> and every row to represent <b>one record</b>. A `phone1, phone2, phone3` design breaks that: three values in one row, plus a hard ceiling on how many.'
  },
  setup: `CREATE TABLE contacts (
  id     INTEGER PRIMARY KEY,
  name   TEXT NOT NULL,
  phone1 TEXT,
  phone2 TEXT,
  phone3 TEXT
);
INSERT INTO contacts (id, name, phone1, phone2, phone3) VALUES
  (1, 'منى',  '0100', NULL,   NULL),
  (2, 'علي',  '0111', '0122', NULL),
  (3, 'سارة', NULL,   '0133', '0144');`,
  query: 'SELECT * FROM contacts;',
  rows: 4,
  task: {
    ar: 'في الجدول 5 أرقام موزّعة على 3 أعمدة. اكتب استعلامًا يرجّع <b>كل رقم في صف مستقل</b> مع اسم صاحبه (5 صفوف، عمودان: الاسم والرقم).',
    en: 'The table holds 5 numbers spread over 3 columns. Write a query returning <b>each number in its own row</b> with its owner (5 rows, two columns: name and phone).'
  },
  hint: {
    ar: 'اجمع ثلاثة استعلامات بـ `UNION ALL`، وكل واحد يفلتر `IS NOT NULL` على عموده. (لو استخدمت `UNION` بدون ALL، الأرقام المكرّرة الحقيقية هتختفي.)',
    en: 'Combine three selects with `UNION ALL`, each filtering `IS NOT NULL` on its own column. (`UNION` without ALL would hide genuinely duplicated numbers.)'
  },
  solution: "SELECT name, phone1 AS phone FROM contacts WHERE phone1 IS NOT NULL\nUNION ALL\nSELECT name, phone2 FROM contacts WHERE phone2 IS NOT NULL\nUNION ALL\nSELECT name, phone3 FROM contacts WHERE phone3 IS NOT NULL;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (c.set.columns.length !== 2) return { ok: false, msg: LAB.t('المطلوب عمودان: الاسم والرقم.', 'Two columns: name and phone.') };
    if (c.set.values.length === 5) return { ok: true, msg: LAB.t('تمام: 5 صفوف، رقم واحد في كل صف. لاحظ إن التصميم ده مش محتاج سقف: تقدر تضيف رقم سادس بصف جديد مش بعمود جديد.', 'Correct: 5 rows, one number each. Note this design has no ceiling: a sixth phone is a new row, not a new column.') };
    return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 5.', 'Returned ' + c.set.values.length + ' rows. Expected 5.') };
  },
  takeaway: {
    ar: '«عمود لكل قيمة» بتبان بسيطة لحد أول شخص عنده أربع تليفونات. الصفوف مش بتخلص، والأعمدة ليها سقف. التحويل لصفوف بيخلي البحث برقم واحد (مش 3 شروط OR) والعدّ والترتيب طبيعيين.',
    en: '"A column per value" looks simple until someone has a fourth phone. Rows have no limit; columns do. Turning them into rows makes searching by one number a single predicate (not three ORs), and makes counting and sorting natural.'
  },
  sources: [
    { label: 'Codd — A Relational Model of Data (1NF)', url: 'https://dl.acm.org/doi/10.1145/362384.362685' },
    { label: 'SQLite — UNION ALL', url: 'https://sqlite.org/lang_select.html#compound' }
  ]
});
