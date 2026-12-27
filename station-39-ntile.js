/* ---- station-39-ntile.js ----
   المحطة 39: NTILE — تقسيم إلى شرائح متساوية.
   الدرس: «أعلى 25%» مش سؤال عن قيمة، هو سؤال عن ترتيب. NTILE بيقسم الصفوف مش المبالغ. */
LAB.define({
  num: 39,
  cat: 'query',
  title: { ar: 'NTILE: أعلى 25% يعني إيه بالظبط؟', en: 'NTILE: what does "top 25%" actually mean?' },
  subtitle: { ar: 'الشرائح والنسب المئوية', en: 'buckets and percentiles' },
  card: {
    ar: '8 عملاء، 4 شرائح، 2 في كل شريحة. الشريحة الأولى مش «فوق رقم» — هي أعلى صفين ترتيبًا.',
    en: '8 customers, 4 buckets, 2 per bucket. The first bucket is not "above a number" — it is the top two by rank.'
  },
  fact: {
    ar: '`ntile(n)` بيقسّم صفوف النافذة إلى n مجموعة متساوية العدد تقريبًا. يعني التقسيم بيحصل على <b>الصفوف</b>، ولو القيم متقاربة جدًا ممكن صف بشريحة أعلى بفرق بسيط. `percent_rank()` بيدي موقع الصف كنسبة.',
    en: '`ntile(n)` splits the window\'s rows into n groups of nearly equal size. The split is on <b>rows</b>, so with tightly clustered values a row can land a bucket higher on a tiny difference. `percent_rank()` gives the row\'s position as a fraction.'
  },
  setup: `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, spend REAL NOT NULL);
INSERT INTO customers (id,name,spend) VALUES
  (1,'منى', 5000.0),(2,'علي', 4800.0),(3,'سارة',3000.0),(4,'هدى',2950.0),
  (5,'عمر',1500.0),(6,'ندى',1200.0),(7,'طارق',600.0),(8,'ياسمين',550.0);`,
  query: 'SELECT name, spend FROM customers ORDER BY spend DESC;',
  rows: 4,
  task: {
    ar: 'اقسم العملاء إلى <b>4 شرائح</b> بـ<code>ntile(4)</code> حسب الإنفاق تنازليًا، واعرض معها <code>percent_rank()</code> مقرّبة لثلاث خانات. المطلوب 8 صفوف، والصفوف الأربعة الأولى في الشرائح 1 و2 (اتنين لكل شريحة).',
    en: 'Split customers into <b>4 buckets</b> with <code>ntile(4)</code> by spend descending, and show <code>percent_rank()</code> rounded to three decimals. Eight rows, with buckets 1 and 2 holding the top four customers (two each).'
  },
  hint: {
    ar: '`ntile(4) OVER (ORDER BY spend DESC)` و`round(percent_rank() OVER (ORDER BY spend DESC), 3)`. لاحظ إن percent_rank للأول = 0 دايمًا.',
    en: '`ntile(4) OVER (ORDER BY spend DESC)` and `round(percent_rank() OVER (ORDER BY spend DESC), 3)`. Note percent_rank of the first row is always 0.'
  },
  solution: 'SELECT name, spend,\n       ntile(4) OVER (ORDER BY spend DESC) AS bucket,\n       round(percent_rank() OVER (ORDER BY spend DESC), 3) AS pct_rank\nFROM customers\nORDER BY spend DESC;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || c.set.columns.length < 4) return { ok: false, msg: LAB.t('المطلوب 4 أعمدة: الاسم، الإنفاق، الشريحة، النسبة.', 'Four columns: name, spend, bucket, percent rank.') };
    if (c.set.values.length !== 8) return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 8.', 'Returned ' + c.set.values.length + ' rows. Expected 8.') };
    var buckets = c.set.values.map(function (r) { return Number(r[2]); });
    var counts = [1, 2, 3, 4].map(function (b) { return buckets.filter(function (x) { return x === b; }).length; });
    if (counts.join(',') === '2,2,2,2') return { ok: true, msg: LAB.t('تمام: 2 في كل شريحة. الشريحة 1 = أعلى صفين (5,000 و4,800)، مش «اللي فوق 4,500» — NTILE بيقسم الصفوف مش القيم.', 'Correct: two per bucket. Bucket 1 is the top two rows (5,000 and 4,800), not "spend above 4,500" — NTILE splits rows, not values.') };
    return { ok: false, msg: LAB.t('توزيع الشرائح: ' + counts.join(' / ') + '. المطلوب 2 / 2 / 2 / 2.', 'Bucket counts: ' + counts.join(' / ') + '. Expected 2 / 2 / 2 / 2.') };
  },
  takeaway: {
    ar: '«أعلى 10% من العملاء» فيها قرار مخفي: أعلى 10% من <b>العدد</b> (NTILE) ولا من <b>القيمة</b> (نسبة من الإيراد)؟ التقرير اللي بيستخدم NTILE وبيكتب «أعلى 10% من الإيراد» غلط. حدّد الوحدة قبل ما تكتب الدالة.',
    en: '"Top 10% of customers" hides a decision: top 10% by <b>count</b> (NTILE) or by <b>value</b> (a share of revenue)? A report that uses NTILE while claiming "top 10% of revenue" is wrong. Fix the unit before choosing the function.'
  },
  sources: [
    { label: 'SQLite — ntile() and percent_rank()', url: 'https://sqlite.org/windowfunctions.html#builtins' },
    { label: 'SQL standard — window functions', url: 'https://www.iso.org/standard/76583.html' }
  ]
});
