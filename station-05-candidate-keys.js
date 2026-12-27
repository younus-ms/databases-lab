/* ---- station-05-candidate-keys.js ----
   المحطة 5: المفاتيح المرشّحة والفائقة — تُكتشف بالبيانات مش بالنظر.
   الدرس: العمود «مميز» ادعاء، والاختبار استعلام حقيقي على البيانات الحقيقية. */
LAB.define({
  num: 5,
  cat: 'relational',
  title: { ar: 'المفاتيح المرشّحة: مين فيهم فعلًا مميّز؟', en: 'Candidate keys: which one really is unique?' },
  subtitle: { ar: 'اختبر التميّز باستعلام', en: 'test uniqueness with a query' },
  card: {
    ar: 'ثلاثة أعمدة تبدو مفاتيح. واحد فيهم فيه تكرار خفي. اكتشفه بعدّاد حقيقي.',
    en: 'Three columns look like keys. One hides a duplicate. Find it with a real count.'
  },
  fact: {
    ar: 'المفتاح الفائق (superkey) أي مجموعة أعمدة بتميّز كل صف. المفتاح المرشّح (candidate key) مفتاح فائق مش ممكن تشيل منه عمود. والاختبار: `count(*)` مقابل `count(DISTINCT col)` على البيانات الحقيقية.',
    en: 'A superkey is any set of columns that distinguishes every row. A candidate key is a superkey with no removable column. The test: `count(*)` versus `count(DISTINCT col)` on the real data.'
  },
  setup: `CREATE TABLE employees (
  emp_code    TEXT NOT NULL,
  email       TEXT NOT NULL,
  national_id TEXT,
  name        TEXT NOT NULL
);
INSERT INTO employees (emp_code, email, national_id, name) VALUES
  ('E-001','mona@corp.example','29001011234567','منى'),
  ('E-002','ali@corp.example','29102021234568','علي'),
  ('E-003','sara@corp.example','29203031234569','سارة'),
  ('E-004','huda@corp.example','29304041234570','هدى'),
  ('E-005','omar@corp.example','29405051234571','عمر'),
  ('E-006','nada@corp.example','29506061234572','ندى'),
  ('E-007','yara@corp.example','29001011234567','يارا'),
  ('E-008','tarek@corp.example',NULL,'طارق');`,
  query: 'SELECT count(*) AS rows FROM employees;',
  rows: 4,
  task: {
    ar: 'اعرض في استعلام واحد: عدد الصفوف، وعدد القيم المميزة في <code>emp_code</code> و<code>email</code> و<code>national_id</code>. العمود اللي عدّاده أقل من عدد الصفوف مش مفتاح مرشّح. لاحظ إن <code>national_id</code> فيه NULL واحد كمان.',
    en: 'In one query show: the row count, and the distinct count of <code>emp_code</code>, <code>email</code> and <code>national_id</code>. Any column whose count is below the row count is not a candidate key. Note <code>national_id</code> also has one NULL.'
  },
  hint: {
    ar: 'الشكل: `SELECT count(*) , count(DISTINCT emp_code), count(DISTINCT email), count(DISTINCT national_id) FROM employees;` — والنتيجة المتوقعة 8 و8 و8 و7.',
    en: 'Shape: `SELECT count(*), count(DISTINCT emp_code), count(DISTINCT email), count(DISTINCT national_id) FROM employees;` — expected 8, 8, 8, 7.'
  },
  solution: 'SELECT count(*) AS rows,\n       count(DISTINCT emp_code)    AS d_code,\n       count(DISTINCT email)       AS d_email,\n       count(DISTINCT national_id) AS d_nid\nFROM employees;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || c.set.columns.length < 4) return { ok: false, msg: LAB.t('محتاج أربع أعمدة في النتيجة: العدد الكلي + ثلاث عدّادات مميزة.', 'You need four columns: total rows plus three distinct counts.') };
    var r = c.set.values[0];
    if (r[0] === 8 && r[1] === 8 && r[2] === 8 && r[3] < 8) {
      return { ok: true, msg: LAB.t('صح: <b>emp_code</b> و<b>email</b> مفاتيح مرشّحة (8/8)، و<b>national_id</b> لأ (7/8: فيه تكرار وNULL).', 'Right: <b>emp_code</b> and <b>email</b> are candidate keys (8/8); <b>national_id</b> is not (7/8: a duplicate plus a NULL).') };
    }
    return { ok: false, msg: LAB.t('العدّادات: ' + r.join(' / ') + '. المطلوب 8 / 8 / 8 / 7.', 'Counts: ' + r.join(' / ') + '. Expected 8 / 8 / 8 / 7.') };
  },
  takeaway: {
    ar: '«العمود ده مميز» فرضية، مش حقيقة، لحد ما تختبرها على البيانات الحقيقية. الفرق بين 8 و7 هو الفرق بين مفتاح مرشّح وعمود شبه-مفتاح بيكسر التقارير بعد سنتين. وNULL مش قيمة، فمش بيدخل في العدّ المميز أصلًا.',
    en: '"That column is unique" is a hypothesis until you test it on real data. The gap between 8 and 7 is the gap between a candidate key and a near-key that breaks reports two years later. And NULL is not a value, so it never counts as distinct.'
  },
  sources: [
    { label: 'SQLite — count() and DISTINCT', url: 'https://sqlite.org/lang_aggfunc.html' },
    { label: 'Codd — further normalization (candidate keys)', url: 'https://dl.acm.org/doi/10.1145/320434.320440' }
  ]
});
