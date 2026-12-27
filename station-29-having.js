/* ---- station-29-having.js ----
   المحطة 29: HAVING مقابل WHERE.
   الدرس: WHERE بيفلتر الصفوف قبل التجميع، HAVING بيفلتر المجموعات بعده. */
LAB.define({
  num: 29,
  cat: 'query',
  title: { ar: 'HAVING: فلتر على المجموعة مش على الصف', en: 'HAVING: filtering groups, not rows' },
  subtitle: { ar: 'الترتيب بيغيّر النتيجة', en: 'order changes the answer' },
  card: {
    ar: '«الأقسام اللي مجموع رواتبها فوق 30,000» سؤال عن مجموعة، مش عن موظف.',
    en: '"Departments whose payroll exceeds 30,000" is a question about a group, not an employee.'
  },
  fact: {
    ar: '`WHERE` بيتنفّذ قبل `GROUP BY` فبيشوف صفوفًا فردية؛ `HAVING` بيتنفّذ بعده فبيشوف نتائج التجميع. ولو حطّيت شرط تجميع في `WHERE`، المحرّك هيرفضه أو (أسوأ) هيفلتر الصفوف بدل المجموعات.',
    en: '`WHERE` runs before `GROUP BY` so it sees individual rows; `HAVING` runs after so it sees aggregate results. Put an aggregate condition in `WHERE` and the engine either refuses it or (worse) filters rows instead of groups.'
  },
  setup: `CREATE TABLE staff (
  id      INTEGER PRIMARY KEY,
  name    TEXT NOT NULL,
  dept    TEXT NOT NULL,
  salary  INTEGER NOT NULL
);
INSERT INTO staff (id,name,dept,salary) VALUES
  (1,'منى', 'تقنية', 22000),
  (2,'علي', 'تقنية', 18000),
  (3,'سارة','مالية', 15000),
  (4,'هدى', 'مالية', 14000),
  (5,'عمر', 'مبيعات', 9000),
  (6,'ندى', 'مبيعات', 8000),
  (7,'طارق','تقنية', 12000);`,
  query: 'SELECT dept, count(*) AS people, sum(salary) AS payroll\nFROM staff\nGROUP BY dept;',
  rows: 4,
  task: {
    ar: 'الاستعلام بيعرض كل الأقسام. ضيف شرط بحيث تظهر <b>الأقسام اللي مجموع رواتبها أكبر من 30,000</b> بس (قسم واحد: تقنية بـ52,000). وبعدها جرّب تحط نفس الشرط في WHERE وشوف الخطأ.',
    en: 'The query shows every department. Add a condition so only <b>departments with payroll above 30,000</b> appear (one: تقنية at 52,000). Then try putting the same condition in WHERE and read the error.'
  },
  hint: {
    ar: '`HAVING sum(salary) > 30000` بعد `GROUP BY`. لو حطيتها في `WHERE`، المحرّك بيرد: `misuse of aggregate function sum()` — لأن WHERE بيشتغل قبل ما المجموع يتكوّن أصلًا.',
    en: '`HAVING sum(salary) > 30000` after `GROUP BY`. In `WHERE`, the engine answers `misuse of aggregate function sum()` — WHERE runs before the sum exists.'
  },
  solution: 'SELECT dept, count(*) AS people, sum(salary) AS payroll\nFROM staff\nGROUP BY dept\nHAVING sum(salary) > 30000;',
  check: function (c) {
    if (c.error && /misuse of aggregate|aggregate/i.test(c.error)) {
      return { ok: false, msg: LAB.t('ده بالظبط: دوال التجميع ممنوعة في WHERE. انقل الشرط إلى HAVING.', 'Exactly: aggregates are not allowed in WHERE. Move the condition to HAVING.') };
    }
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (c.set.values.length === 1 && c.set.values[0][0] === 'تقنية') return { ok: true, msg: LAB.t('تمام: قسم واحد. HAVING فلتر المجموعة بعد ما اتحسبت، مش الصفوف.', 'Correct: one department. HAVING filtered the group after it was computed, not the rows.') };
    return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب قسم واحد (تقنية).', 'Returned ' + c.set.values.length + ' rows. Expected one department.') };
  },
  takeaway: {
    ar: 'ترتيب التنفيذ في SQL: `FROM` ثم `WHERE` ثم `GROUP BY` ثم `HAVING` ثم `SELECT` ثم `ORDER BY`. معرفة الترتيب ده بتحل أغلب أسئلة «ليه الاستعلام مش شغال»: كل شرط مكانه محكوم بالمرحلة اللي بيقرأ فيها.',
    en: 'SQL evaluation order: `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`. Knowing it answers most "why does this not work" questions: every condition\'s home is decided by the stage it reads at.'
  },
  sources: [
    { label: 'SQLite — SELECT (WHERE, GROUP BY, HAVING)', url: 'https://sqlite.org/lang_select.html' },
    { label: 'SQLite — aggregate functions', url: 'https://sqlite.org/lang_aggfunc.html' }
  ]
});
