/* ---- station-30-aggregate-null.js ----
   المحطة 30: التجميع مع NULL.
   الدرس: AVG بيتجاهل NULL (وبيطلع أعلى من الحقيقة)، وSUM على الكل-NULL بيرجّع NULL. */
LAB.define({
  num: 30,
  cat: 'query',
  title: { ar: 'التجميع مع NULL: متوسط بيضحك عليك', en: 'Aggregates with NULL: an average that lies' },
  subtitle: { ar: 'AVG وCOUNT وSUM', en: 'AVG, COUNT and SUM' },
  card: {
    ar: 'مبيعات فيها صفوف بلا قيمة. المتوسط بيتجاهلها، فبيطلع أعلى من الواقع.',
    en: 'Sales with missing amounts. The average ignores them, so it comes out higher than reality.'
  },
  fact: {
    ar: 'دوال التجميع في SQL بتتجاهل NULL: `count(col)` بيعدّ القيم الموجودة، و`avg(col)` بيقسم على عددها، و`sum` على مجموعة كلها NULL بيرجّع NULL (مش صفر). `count(*)` وحده بيعدّ كل الصفوف.',
    en: 'SQL aggregates skip NULL: `count(col)` counts known values, `avg(col)` divides by that count, and `sum` over an all-NULL group returns NULL (not zero). Only `count(*)` counts every row.'
  },
  setup: `CREATE TABLE sales (
  id     INTEGER PRIMARY KEY,
  city   TEXT NOT NULL,
  amount REAL
);
INSERT INTO sales (id,city,amount) VALUES
  (1,'القاهرة', 100.0),
  (2,'القاهرة', 200.0),
  (3,'القاهرة', NULL),
  (4,'الجيزة',  50.0),
  (5,'الجيزة',  NULL),
  (6,'أسوان',   NULL);`,
  query: 'SELECT city, count(*) AS rows_all, count(amount) AS rows_with_amount, sum(amount) AS total, avg(amount) AS avg_amount\nFROM sales\nGROUP BY city;',
  rows: 4,
  task: {
    ar: 'شغّل الاستعلام: ثلاث مدن، وأسوان مجموعها NULL ومتوسطها NULL. عدّله بحيث تحصل على <b>متوسط صادق</b> يعتبر الصفوف الفاضية صفرًا: عمود <code>avg_amount_honest</code> يساوي `sum(amount)/count(*)`. قارنه بالمتوسط العادي.',
    en: 'Run it: three cities, with أسوان totalling NULL and averaging NULL. Change it to get an <b>honest average</b> that treats missing rows as zero: a column <code>avg_amount_honest</code> equal to `sum(amount)/count(*)`. Compare it with the plain average.'
  },
  hint: {
    ar: '`coalesce(sum(amount),0) / count(*)` — أو `avg(coalesce(amount,0))`. الأول بيحسب على كل الصفوف، والتاني بيحوّل NULL لصفر قبل المتوسط. اختار اللي يوصف سؤالك.',
    en: '`coalesce(sum(amount),0) / count(*)` — or `avg(coalesce(amount,0))`. The first divides by all rows; the second turns NULL into zero before averaging. Pick the one that matches your question.'
  },
  solution: 'SELECT city,\n       count(*) AS rows_all,\n       count(amount) AS rows_with_amount,\n       coalesce(sum(amount),0) AS total,\n       avg(amount) AS avg_plain,\n       coalesce(sum(amount),0) / count(*) AS avg_honest\nFROM sales\nGROUP BY city;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || c.set.columns.length < 6) return { ok: false, msg: LAB.t('المطلوب 6 أعمدة: المدينة، صفوف، صفوف بقيمة، مجموع، متوسط عادي، متوسط صادق.', 'Six columns: city, rows, rows with amount, total, plain avg, honest avg.') };
    var qa = c.set.values.filter(function (r) { return r[0] === 'القاهرة'; })[0];
    var aswan = c.set.values.filter(function (r) { return r[0] === 'أسوان'; })[0];
    if (qa && Math.abs(Number(qa[4]) - 150) < 0.01 && Math.abs(Number(qa[5]) - 100) < 0.01 && aswan && Number(aswan[5]) === 0) {
      return { ok: true, msg: LAB.t('تمام: القاهرة متوسطها العادي 150 (بيتجاهل الفاضي) والصادق 100 (بيعدّه صفرًا). أسوان: متوسط صادق = 0 مش NULL.', 'Correct: Cairo plain average 150 (skips the gap), honest 100 (counts it as zero). Aswan: honest average 0, not NULL.') };
    }
    return { ok: false, msg: LAB.t('راجع القاهرة: المتوقع متوسط عادي 150 وصادق 100، وأسوان صادق 0.', 'Check Cairo: expected plain 150, honest 100; Aswan honest 0.') };
  },
  takeaway: {
    ar: '«المتوسط» كلمة ملتبسة لما فيه قيم ناقصة: متوسط القيم الموجودة مش متوسط كل الحالات. القرار ده بيغيّر تقارير الرواتب والمبيعات والأداء. اكتب السؤال بدقة، وبعدها اختار `avg(col)` أو `sum/count(*)` — و`coalesce` هو الأداة اللي بتخلي الاختيار صريحًا.',
    en: '"Average" is an ambiguous word when values are missing: the average of the known values is not the average of all cases. That choice changes payroll, sales and performance reports. Write the question precisely, then pick `avg(col)` or `sum/count(*)` — `coalesce` is what makes the choice explicit.'
  },
  sources: [
    { label: 'SQLite — aggregate functions and NULL', url: 'https://sqlite.org/lang_aggfunc.html' },
    { label: 'SQLite — coalesce()', url: 'https://sqlite.org/lang_corefunc.html#coalesce' }
  ]
});
