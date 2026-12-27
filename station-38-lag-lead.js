/* ---- station-38-lag-lead.js ----
   المحطة 38: LAG وLEAD — الفرق عن الفترة اللي فاتت.
   الدرس: من غير دالة نافذة، مقارنة صف باللي قبله محتاجة ربطًا بشرط مركّب. */
LAB.define({
  num: 38,
  cat: 'query',
  title: { ar: 'LAG: إيه اللي اتغيّر عن الشهر اللي فات؟', en: 'LAG: what changed since last month?' },
  subtitle: { ar: 'LAG / LEAD', en: 'LAG / LEAD' },
  card: {
    ar: 'فرق الشهر عن اللي قبله في سطر واحد. أول شهر NULL لأن مفيش قبله.',
    en: 'The month-over-month change in one line. The first month is NULL because nothing precedes it.'
  },
  fact: {
    ar: '`LAG(col)` بيجيب قيمة الصف السابق في نفس النافذة، و`LEAD` الصف التالي. من غيرهم كنت هتحتاج ربط الجدول بنفسه على «الشهر السابق» — وده بيكسر لو فيه شهر ناقص في البيانات.',
    en: '`LAG(col)` fetches the previous row\'s value in the same window, `LEAD` the next one. Without them you would self-join on "the previous month" — which breaks as soon as a month is missing from the data.'
  },
  setup: `CREATE TABLE revenue (id INTEGER PRIMARY KEY, month TEXT NOT NULL, amount REAL NOT NULL);
INSERT INTO revenue (id,month,amount) VALUES
  (1,'2026-07',1000.0),(2,'2026-08',1200.0),(3,'2026-09',900.0),
  (4,'2026-10',1500.0),(5,'2026-11',1100.0),(6,'2026-12',1800.0);`,
  query: 'SELECT month, amount FROM revenue ORDER BY month;',
  rows: 4,
  task: {
    ar: 'اعرض الشهر والمبيعات ومبيعات الشهر السابق (<code>prev</code>) والفرق (<code>delta</code>) والنسبة المئوية للتغيّر (<code>pct</code>). لازم تظهر <b>6 صفوف</b>، أول واحد فيه prev وdelta بـNULL.',
    en: 'Show the month, amount, previous month\'s amount (<code>prev</code>), the difference (<code>delta</code>) and the percentage change (<code>pct</code>). Six rows, with the first having NULL prev and delta.'
  },
  hint: {
    ar: '`lag(amount) OVER (ORDER BY month)` ثم `amount - lag(amount) OVER (ORDER BY month)`، والنسبة `round(100.0 * (amount - prev) / prev, 1)` — ولو كرّرت التعبير مش مشكلة، أو استخدم CTE.',
    en: '`lag(amount) OVER (ORDER BY month)`, then `amount - lag(amount) OVER (ORDER BY month)`, and the percentage `round(100.0 * (amount - prev) / prev, 1)` — repeating the expression is fine, or use a CTE.'
  },
  solution: 'WITH m AS (\n  SELECT month, amount, lag(amount) OVER (ORDER BY month) AS prev\n  FROM revenue\n)\nSELECT month, amount, prev,\n       amount - prev AS delta,\n       round(100.0 * (amount - prev) / prev, 1) AS pct\nFROM m\nORDER BY month;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || c.set.columns.length < 5) return { ok: false, msg: LAB.t('المطلوب 5 أعمدة: الشهر، المبيعات، السابق، الفرق، النسبة.', 'Five columns: month, amount, previous, delta, percentage.') };
    if (c.set.values.length !== 6) return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 6 شهور.', 'Returned ' + c.set.values.length + ' rows. Expected six months.') };
    var first = c.set.values[0], second = c.set.values[1];
    if (first[2] === null && Number(second[3]) === 200) return { ok: true, msg: LAB.t('تمام: أول شهر NULL، والشهر التاني +200 (1,200 − 1,000). الفرق محسوب من غير ربط الجدول بنفسه.', 'Correct: the first month is NULL, the second is +200 (1,200 − 1,000). The delta is computed without a self join.') };
    return { ok: false, msg: LAB.t('راجع: أول صف لازم prev = NULL، والشهر التاني delta = 200.', 'Check: first row needs prev = NULL, second row delta = 200.') };
  },
  takeaway: {
    ar: 'مقارنة الصف باللي قبله سؤال شائع (شهر/شهر، يوم/يوم، قراءة/قراءة). `LAG/LEAD` بتحلّه في سطر، وبتحترم ترتيب النافذة بدل ما تفترض إن الشهور متسلسلة. والقيمة الأولى NULL دايمًا — فلازم تقرر: تستبعدها، ولا تعالجها بـ`coalesce`.',
    en: 'Comparing a row with the previous one is a common question (month over month, day over day, reading to reading). `LAG/LEAD` solves it in one line and respects the window order instead of assuming consecutive months. The first value is always NULL — decide whether to exclude it or handle it with `coalesce`.'
  },
  sources: [
    { label: 'SQLite — lag() and lead()', url: 'https://sqlite.org/windowfunctions.html#builtins' },
    { label: 'SQLite — window function examples', url: 'https://sqlite.org/windowfunctions.html' }
  ]
});
