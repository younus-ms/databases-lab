/* ---- station-37-running-total.js ----
   المحطة 37: إطار النافذة — المجموع التراكمي.
   الدرس: SUM OVER (ORDER BY ... ROWS BETWEEN ...) بيحسب تراكميًا، والإطار هو اللي بيحدّد من فين لفين. */
LAB.define({
  num: 37,
  cat: 'query',
  title: { ar: 'المجموع التراكمي: إطار النافذة', en: 'Running total: the window frame' },
  subtitle: { ar: 'ROWS BETWEEN UNBOUNDED PRECEDING', en: 'ROWS BETWEEN UNBOUNDED PRECEDING' },
  card: {
    ar: 'شهر ورا شهر: المجموع التراكمي بيكبر. غيّر الإطار وشوف الرقم بيتغيّر.',
    en: 'Month after month: the running total grows. Change the frame and watch the number change.'
  },
  fact: {
    ar: 'دالة النافذة بتحسب على مجموعة صفوف حول الصف الحالي اسمها الإطار (frame). الافتراضي مع `ORDER BY` هو «من البداية لحد الصف الحالي»، لكن ده بيتغيّر لو حدّدت الإطار صريحًا بـ`ROWS BETWEEN`.',
    en: 'A window function computes over a set of rows around the current row called the frame. With `ORDER BY` the default is "from the start to the current row", but that changes when you declare the frame with `ROWS BETWEEN`.'
  },
  setup: `CREATE TABLE sales (id INTEGER PRIMARY KEY, month TEXT NOT NULL, amount REAL NOT NULL);
INSERT INTO sales (id,month,amount) VALUES
  (1,'2026-07',1000.0),(2,'2026-08',1200.0),(3,'2026-09',900.0),
  (4,'2026-10',1500.0),(5,'2026-11',1100.0),(6,'2026-12',1800.0);`,
  query: 'SELECT month, amount FROM sales ORDER BY month;',
  rows: 4,
  task: {
    ar: 'اعرض الشهر والمبيعات و<b>المجموع التراكمي</b> من أول السنة لحد الشهر ده (عمود <code>running</code>)، ومعه <b>متوسط 3 شهور متحرّك</b> (عمود <code>ma3</code>) باستخدام <code>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</code>. آخر صف في المجموع التراكمي لازم يساوي مجموع السنة (7,500).',
    en: 'Show the month, the amount, the <b>running total</b> from the start of the year (column <code>running</code>), and a <b>3-month moving average</b> (column <code>ma3</code>) using <code>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</code>. The last running total must equal the year total (7,500).'
  },
  hint: {
    ar: '`sum(amount) OVER (ORDER BY month ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)` — و`avg(amount) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)`.',
    en: '`sum(amount) OVER (ORDER BY month ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)` and `avg(amount) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)`.'
  },
  solution: 'SELECT month, amount,\n       sum(amount) OVER (ORDER BY month ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running,\n       round(avg(amount) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS ma3\nFROM sales\nORDER BY month;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || c.set.columns.length < 4) return { ok: false, msg: LAB.t('المطلوب 4 أعمدة: الشهر، المبيعات، التراكمي، المتوسط المتحرّك.', 'Four columns: month, amount, running, moving average.') };
    var last = c.set.values[c.set.values.length - 1];
    var first = c.set.values[0];
    if (Number(last[2]) === 7500 && Number(first[2]) === 1000) return { ok: true, msg: LAB.t('تمام: التراكمي بيبدأ بـ1,000 وينتهي بـ7,500، والمتوسط المتحرّك بيستخدم آخر 3 صفوف بس. الإطار هو اللي بيحدّد الرقم.', 'Correct: the running total starts at 1,000 and ends at 7,500, and the moving average uses only the last three rows. The frame decides the number.') };
    return { ok: false, msg: LAB.t('آخر قيمة تراكمية: ' + last[2] + ' (المطلوب 7500)، وأول قيمة: ' + first[2] + ' (المطلوب 1000).', 'Last running value: ' + last[2] + ' (need 7500); first: ' + first[2] + ' (need 1000).') };
  },
  takeaway: {
    ar: 'دوال النافذة مش تجميعًا: التجميع بيطوي الصفوف، والنافذة بتسيب كل صف وتحسب له. والإطار هو القرار الخفي: من غير `ORDER BY` كل الصفوف إطار واحد (فالمجموع ثابت)، ومع `ROWS` بتتحكم في عدد الصفوف بالظبط مش القيم المتساوية.',
    en: 'Window functions are not aggregation: aggregation collapses rows, a window keeps every row and computes for it. The frame is the hidden decision: without `ORDER BY` every row shares one frame (a constant total), and `ROWS` counts physical rows rather than equal values.'
  },
  sources: [
    { label: 'SQLite — window frames', url: 'https://sqlite.org/windowfunctions.html#frames' },
    { label: 'SQLite — built-in window functions', url: 'https://sqlite.org/windowfunctions.html#builtins' }
  ]
});
