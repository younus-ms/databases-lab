/* ---- station-40-subtotals.js ----
   المحطة 40: الإجماليات الفرعية من غير ROLLUP.
   الدرس: SQLite مالوش ROLLUP، فبتعمله بـUNION ALL. والفخ: الإجمالي الكلي مش مجموع الإجماليات لو فيه تداخل. */
LAB.define({
  num: 40,
  cat: 'query',
  title: { ar: 'الإجماليات الفرعية: مجموع فوق مجموع', en: 'Subtotals: a total over a total' },
  subtitle: { ar: 'ROLLUP بالطريقة اليدوية', en: 'ROLLUP by hand' },
  card: {
    ar: 'مدينة/فرع/مبلغ في جدول واحد، وإجمالي لكل مدينة تحته. الاتنين في نفس النتيجة.',
    en: 'City/branch/amount in one table, with a city subtotal beneath each group. Both in the same result.'
  },
  fact: {
    ar: 'معظم المحرّكات فيها `GROUP BY ROLLUP(...)`؛ SQLite لأ. البديل: `GROUP BY` تفصيلي + `UNION ALL` مع `GROUP BY` أعلى، وعمود الإجمالي بياخد NULL. والقاعدة: الإجمالي الكلي بيتحسب من البيانات الأصلية، مش بجمع الإجماليات الفرعية.',
    en: 'Most engines have `GROUP BY ROLLUP(...)`; SQLite does not. The replacement: a detailed `GROUP BY` plus a `UNION ALL` with the higher-level `GROUP BY`, leaving the subtotal column NULL. The rule: the grand total comes from the base data, not from summing subtotals.'
  },
  setup: `CREATE TABLE sales (id INTEGER PRIMARY KEY, city TEXT NOT NULL, branch TEXT NOT NULL, amount REAL NOT NULL);
INSERT INTO sales (id,city,branch,amount) VALUES
  (1,'القاهرة','فرع أ',1000.0),(2,'القاهرة','فرع أ',500.0),(3,'القاهرة','فرع ب',700.0),
  (4,'الجيزة','فرع أ',900.0),(5,'الجيزة','فرع ج',300.0),
  (6,'أسوان','فرع ب',400.0);`,
  query: 'SELECT city, branch, sum(amount) AS amount FROM sales GROUP BY city, branch ORDER BY city, branch;',
  rows: 4,
  task: {
    ar: 'اعمل نتيجة واحدة فيها: صف لكل (مدينة، فرع) بمجموعه، <b>وصف إجمالي لكل مدينة</b> بالعمود branch = NULL، وصف إجمالي عام (city وbranch الاتنين NULL). المطلوب <b>9 صفوف</b> (5 مجموعات تفصيلية + 3 إجماليات مدن + إجمالي عام)، والمجموع الكلي 3,800.',
    en: 'Produce one result with: a row per (city, branch) with its sum, <b>a city subtotal</b> with branch = NULL, and a grand total row (both NULL). Nine rows in total (5 detail groups + 3 city subtotals + 1 grand total), grand total 3,800.'
  },
  hint: {
    ar: 'ثلاثة استعلامات بـ`UNION ALL`: التفصيلي، ثم `GROUP BY city` مع `NULL AS branch`، ثم `GROUP BY ()` بلا أعمدة مع `NULL, NULL`. رتّب خارج الـUNION: `SELECT * FROM (...) ORDER BY city IS NULL, city, branch IS NULL, branch` — لأن ORDER BY في UNION لازم يشير لأعمدة النتيجة.',
    en: 'Three selects with `UNION ALL`: the detailed one, then `GROUP BY city` with `NULL AS branch`, then an aggregate with `NULL, NULL`. Order outside the UNION: `SELECT * FROM (...) ORDER BY city IS NULL, city, branch IS NULL, branch` — in a compound SELECT, ORDER BY must reference result columns.'
  },
  solution: "SELECT * FROM (\n  SELECT city, branch, sum(amount) AS amount FROM sales GROUP BY city, branch\n  UNION ALL\n  SELECT city, NULL, sum(amount) FROM sales GROUP BY city\n  UNION ALL\n  SELECT NULL, NULL, sum(amount) FROM sales\n)\nORDER BY city IS NULL, city, branch IS NULL, branch;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    var rows = c.set.values;
    var grand = rows.filter(function (r) { return r[0] === null && r[1] === null; })[0];
    var subtotals = rows.filter(function (r) { return r[0] !== null && r[1] === null; }).length;
    if (rows.length === 9 && grand && Number(grand[2]) === 3800 && subtotals === 3) {
      return { ok: true, msg: LAB.t('تمام: 9 صفوف = 5 تفصيلي + 3 إجماليات مدن + 1 إجمالي عام، والمجموع 3,800. جرّب تحذف صفًا من التفصيل وشوف الإجمالي بيتغيّر — لأنه محسوب من البيانات مش من الإجماليات.', 'Correct: 9 rows = 5 detail groups + 3 city subtotals + 1 grand total, summing to 3,800. Try deleting a detail row and watch the total change — it comes from the base data, not from the subtotals.') };
    }
    return { ok: false, msg: LAB.t('الصفوف: ' + rows.length + ' (المطلوب 9)، إجماليات المدن: ' + subtotals + ' (3)، الإجمالي العام: ' + (grand ? grand[2] : 'مفيش') + ' (3800).', 'Rows: ' + rows.length + ' (need 9), city subtotals: ' + subtotals + ' (3), grand total: ' + (grand ? grand[2] : 'missing') + ' (3800).') };
  },
  takeaway: {
    ar: 'الإجماليات الفرعية بتُبنى في طبقة أعلى من التفصيل، ومحرّكات قليلة اللي بتعملها في خطوة واحدة. الأهم إنك تحسب كل مستوى من مصدره، وإلا بتجمع إجمالي على إجمالي وتضاعف الأرقام. وعلامة التمييز لازم تكون واضحة (NULL أو عمود level) عشان التقرير ما يخدعش.',
    en: 'Subtotals are built one layer above the detail, and few engines do it in a single step. Above all, compute each level from its own source, or you end up summing a total over a total and doubling the numbers. And the marker must be explicit (NULL or a level column) so the report cannot mislead.'
  },
  sources: [
    { label: 'SQLite — GROUP BY', url: 'https://sqlite.org/lang_select.html#resultset' },
    { label: 'SQL standard — GROUPING SETS / ROLLUP', url: 'https://www.iso.org/standard/76583.html' }
  ]
});
