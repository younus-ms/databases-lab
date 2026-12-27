/* ---- station-34-cte.js ----
   المحطة 34: CTE — تسمية الخطوات.
   الدرس: نفس الاستعلام المعقّد، بس الخطوات لها أسماء تُقرأ. */
LAB.define({
  num: 34,
  cat: 'query',
  title: { ar: 'CTE: سمّي الخطوات بدل ما تتعشّق', en: 'CTE: name the steps instead of nesting' },
  subtitle: { ar: 'WITH ... AS', en: 'WITH ... AS' },
  card: {
    ar: 'استعلام متداخل في متداخل. الـCTE بيسمّي كل طبقة باسم تقرأه وتستخدمه مرتين.',
    en: 'A subquery inside a subquery. A CTE names each layer and lets you reuse it twice.'
  },
  fact: {
    ar: '`WITH name AS (...)` بيعرّف نتيجة باسم. الفايدة الحقيقية مش الشكل: بتقدر تستخدم نفس النتيجة <b>مرتين</b> في نفس الاستعلام (مثلًا للمقارنة بينها وبين نفسها) من غير ما تكتبها تاني.',
    en: '`WITH name AS (...)` names a result. The real benefit is not looks: you can use the same result <b>twice</b> in one query (for example comparing it with itself) without writing it again.'
  },
  setup: `CREATE TABLE sales (id INTEGER PRIMARY KEY, city TEXT NOT NULL, month TEXT NOT NULL, amount REAL NOT NULL);
INSERT INTO sales (id,city,month,amount) VALUES
  (1,'القاهرة','2026-10',1000.0),(2,'القاهرة','2026-11',1200.0),(3,'القاهرة','2026-12',1500.0),
  (4,'الجيزة','2026-10',800.0),(5,'الجيزة','2026-11',600.0),(6,'الجيزة','2026-12',900.0),
  (7,'أسوان','2026-10',300.0),(8,'أسوان','2026-11',350.0),(9,'أسوان','2026-12',400.0);`,
  query: 'SELECT city, month, amount FROM sales ORDER BY city, month;',
  rows: 4,
  task: {
    ar: 'المطلوب: لكل مدينة، الشهر الأعلى مبيعات. اكتبه بـCTE اسمها <code>m</code>، وبعدها قارن كل صف بمتوسط مدينته: اعرض <b>3 صفوف</b> (شهر ديسمبر لكل مدينة) مع المبيعات ومتوسط المدينة.',
    en: 'Target: for each city, the best month. Write it with a CTE named <code>m</code>, then compare each row with its city average: show <b>3 rows</b> (December for each city) with the amount and the city average.'
  },
  hint: {
    ar: '`WITH m AS (SELECT city, month, amount, avg(amount) OVER (PARTITION BY city) AS city_avg FROM sales) SELECT * FROM m WHERE amount = (SELECT max(amount) FROM sales s WHERE s.city = m.city);` — لاحظ إن الـCTE اشتغل كجدول عادي.',
    en: '`WITH m AS (SELECT city, month, amount, avg(amount) OVER (PARTITION BY city) AS city_avg FROM sales) SELECT * FROM m WHERE amount = (SELECT max(amount) FROM sales s WHERE s.city = m.city);` — the CTE behaves like a normal table.'
  },
  solution: 'WITH m AS (\n  SELECT city, month, amount,\n         avg(amount) OVER (PARTITION BY city) AS city_avg\n  FROM sales\n)\nSELECT city, month, amount, city_avg\nFROM m\nWHERE amount = (SELECT max(amount) FROM sales s WHERE s.city = m.city)\nORDER BY city;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (c.set.values.length !== 3) return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 3 مدن.', 'Returned ' + c.set.values.length + ' rows. Expected 3 cities.') };
    var dec = c.set.values.every(function (r) { return r[1] === '2026-12'; });
    if (dec) return { ok: true, msg: LAB.t('صح: 3 صفوف، كلها ديسمبر، ومع كل مدينة متوسطها. الـCTE خلاك تسمّي الطبقة وتستخدمها.', 'Correct: 3 rows, all December, each with its city average. The CTE let you name the layer and use it.') };
    return { ok: false, msg: LAB.t('الصفوف مش كلها ديسمبر: راجع شرط الأعلى مبيعات.', 'Not all rows are December: check the max condition.') };
  },
  takeaway: {
    ar: 'الـCTE أداة قراءة قبل ما تكون أداة أداء: بتحوّل استعلامًا من 40 سطرًا متعشّقًا إلى خطوات بأسماء. لكن انتبه: في بعض المحرّكات الـCTE بيتحسب مرة واحدة (materialized) وده ممكن يبطّأ، وفي SQLite بيتعامل غالبًا كجدول مشتق. اقرأ الخطة لو الأداء مهم.',
    en: 'A CTE is a readability tool before a performance tool: it turns forty nested lines into named steps. But note: in some engines the CTE is materialised once (which can hurt), while in SQLite it usually behaves as a derived table. Read the plan when performance matters.'
  },
  sources: [
    { label: 'SQLite — WITH clause', url: 'https://sqlite.org/lang_with.html' },
    { label: 'SQLite — window functions', url: 'https://sqlite.org/windowfunctions.html' }
  ]
});
