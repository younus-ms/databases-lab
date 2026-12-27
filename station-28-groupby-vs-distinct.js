/* ---- station-28-groupby-vs-distinct.js ----
   المحطة 28: GROUP BY مقابل DISTINCT.
   الدرس: نفس النتيجة في الحالة البسيطة، وفرق في التكلفة وفي الإمكانيات. */
LAB.define({
  num: 28,
  cat: 'query',
  title: { ar: 'GROUP BY مقابل DISTINCT', en: 'GROUP BY vs DISTINCT' },
  subtitle: { ar: 'نفس الناتج، أدوات مختلفة', en: 'same output, different tools' },
  card: {
    ar: 'الاثنان بيشيلوا التكرار. واحد بيقدر يعدّ جوه المجموعة، والتاني لأ.',
    en: 'Both remove duplicates. One can count inside each group; the other cannot.'
  },
  fact: {
    ar: '`SELECT DISTINCT city` و`SELECT city FROM t GROUP BY city` بيرجّعوا نفس الصفوف. الفرق إن `GROUP BY` بيفتح باب دوال التجميع (`count, sum, avg`) جوه كل مجموعة، و`DISTINCT` بيشتغل على الأعمدة المعروضة بس.',
    en: '`SELECT DISTINCT city` and `SELECT city FROM t GROUP BY city` return the same rows. The difference: `GROUP BY` opens the door to aggregates (`count, sum, avg`) inside each group, while `DISTINCT` only deduplicates the selected columns.'
  },
  setup: `CREATE TABLE sales (
  id      INTEGER PRIMARY KEY,
  city    TEXT NOT NULL,
  rep     TEXT NOT NULL,
  amount  REAL NOT NULL
);
INSERT INTO sales (id,city,rep,amount)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 600)
  SELECT i,
         CASE i % 4 WHEN 0 THEN 'القاهرة' WHEN 1 THEN 'الجيزة' WHEN 2 THEN 'إسكندرية' ELSE 'أسوان' END,
         'مندوب ' || (i % 7),
         (i % 50) + 25.0
  FROM n;`,
  query: 'SELECT DISTINCT city FROM sales;',
  rows: 4,
  task: {
    ar: 'الاستعلام الحالي بيرجّع 4 مدن بـDISTINCT. اكتب نسخة بـ<code>GROUP BY</code> ترجّع نفس الـ4 صفوف <b>وزيادة</b>: عدد الصفوف في كل مدينة، ومجموع المبيعات، وعدد المندوبين المختلفين (<code>count(DISTINCT rep)</code>).',
    en: 'The current query returns 4 cities with DISTINCT. Write a <code>GROUP BY</code> version returning the same 4 rows <b>plus</b>: row count per city, total sales, and distinct reps (<code>count(DISTINCT rep)</code>).'
  },
  hint: {
    ar: '`SELECT city, count(*) , sum(amount), count(DISTINCT rep) FROM sales GROUP BY city;` — `count(DISTINCT rep)` جوه التجميع هو الشيء اللي DISTINCT لوحده مش بيقدر عليه.',
    en: '`SELECT city, count(*), sum(amount), count(DISTINCT rep) FROM sales GROUP BY city;` — `count(DISTINCT rep)` inside the aggregation is what plain DISTINCT cannot do.'
  },
  solution: 'SELECT city,\n       count(*)            AS rows_in_city,\n       sum(amount)         AS revenue,\n       count(DISTINCT rep) AS reps\nFROM sales\nGROUP BY city\nORDER BY revenue DESC;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (c.set.columns.length < 4) return { ok: false, msg: LAB.t('المطلوب 4 أعمدة على الأقل: المدينة، العدد، المجموع، عدد المندوبين.', 'At least four columns: city, count, sum, distinct reps.') };
    if (c.set.values.length !== 4) return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 4 مدن.', 'Returned ' + c.set.values.length + ' rows. Expected 4 cities.') };
    var total = c.set.values.reduce(function (a, r) { return a + Number(r[1]); }, 0);
    if (total === 600) return { ok: true, msg: LAB.t('تمام: 4 مجموعات، ومجموع صفوفها 600 (كل الصفوف اتحسبت مرة واحدة). GROUP BY أعطاك التجميع جوه كل مدينة.', 'Correct: 4 groups totalling 600 rows. GROUP BY gave you aggregation inside each city.') };
    return { ok: false, msg: LAB.t('مجموع الصفوف في النتيجة ' + total + ' بدل 600.', 'Row counts add up to ' + total + ' instead of 600.') };
  },
  takeaway: {
    ar: 'استخدم `DISTINCT` لما تحتاج قائمة قيم فريدة وبس، و`GROUP BY` لما تحتاج تحسب جوه كل مجموعة. والاثنان بيكلّفوا فرزًا أو شجرة مؤقتة (شوف الخطة): لو عندك فهرس على العمود، الترتيب جايز بالفعل.',
    en: 'Use `DISTINCT` for a list of unique values, `GROUP BY` when you need to compute inside each group. Both cost a sort or a temp B-tree (check the plan): with an index on the column the order may already be there.'
  },
  sources: [
    { label: 'SQLite — GROUP BY', url: 'https://sqlite.org/lang_select.html#resultset' },
    { label: 'SQLite — DISTINCT', url: 'https://sqlite.org/lang_select.html#distinct' }
  ]
});
