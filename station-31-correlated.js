/* ---- station-31-correlated.js ----
   المحطة 31: الاستعلام الفرعي المترابطة مقابل الربط.
   الدرس: استعلام جوه استعلام بيتنفّذ لكل صف. الأرقام الحقيقية: 156 ms مقابل 12 ms. */
LAB.define({
  num: 31,
  cat: 'query',
  title: { ar: 'استعلام فرعي مترابط: بيتنفّذ لكل صف', en: 'Correlated subquery: it runs per row' },
  subtitle: { ar: '156 ms مقابل 12 ms', en: '156 ms vs 12 ms' },
  card: {
    ar: 'نفس النتيجة بطريقتين: استعلام فرعي لكل عميل، أو ربط واحد. الفرق في الزمن حقيقي ومقاس.',
    en: 'Same answer two ways: a subquery per customer, or one join. The time difference is real and measured.'
  },
  fact: {
    ar: 'الاستعلام الفرعي المترابط بيشير لعمود من الاستعلام الخارجي، فمش ممكن يُحسب مرة واحدة: المحرّك بينفّذه <b>لكل صف</b> من الخارجي. الربط بيسمح للمحرّك يقرأ الجدول الكبير مرة واحدة ويبني فهرسًا للطرف الآخر.',
    en: 'A correlated subquery references a column from the outer query, so it cannot be computed once: the engine runs it <b>per outer row</b>. A join lets the engine read the big table once and build an index for the other side.'
  },
  setup: `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, total REAL NOT NULL);
INSERT INTO customers (id,name,city)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 200)
  SELECT i, 'عميل ' || i, 'مدينة ' || (i % 5) FROM n;
INSERT INTO orders (id,customer_id,total)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 20000)
  SELECT i, (i % 200) + 1, (i % 500) + 10.0 FROM n;`,
  query: 'SELECT c.name,\n       (SELECT sum(o.total) FROM orders o WHERE o.customer_id = c.id) AS total\nFROM customers c;',
  rows: 4,
  task: {
    ar: 'الاستعلام الحالي بيستخدم استعلامًا فرعيًا مترابطًا: 200 عميل × 20,000 طلب. شغّله وسجّل الزمن والخطة (هتلاقي CORRELATED SCALAR SUBQUERY). بعدين اكتب نفس النتيجة بـ<code>LEFT JOIN ... GROUP BY</code> وشوف الزمن.',
    en: 'The current query uses a correlated subquery: 200 customers × 20,000 orders. Run it and note the time and plan (you will see CORRELATED SCALAR SUBQUERY). Then write the same answer with <code>LEFT JOIN ... GROUP BY</code> and compare the time.'
  },
  hint: {
    ar: '`SELECT c.name, sum(o.total) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id` — المحرّك هيبني فهرسًا تلقائيًا على orders ويقرأه مرة واحدة.',
    en: '`SELECT c.name, sum(o.total) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id` — the engine builds an automatic index on orders and reads it once.'
  },
  solution: 'SELECT c.name, sum(o.total) AS total\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (c.set.values.length !== 200) return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 200 عميل.', 'Returned ' + c.set.values.length + ' rows. Expected 200 customers.') };
    var t = c.tags || {};
    if (!t.subquery && c.res.ms < 60) return { ok: true, msg: LAB.t('تمام: 200 صف، والخطة مالهاش استعلام فرعي مترابط، والزمن ' + LAB.ms(c.res.ms) + '. قارن بالطريقة الأولى (حوالي 150 ms).', 'Correct: 200 rows, no correlated subquery in the plan, ' + LAB.ms(c.res.ms) + '. Compare with the first approach (~150 ms).') };
    return { ok: true, msg: LAB.t('النتيجة 200 صف. راجع الخطة: لسه فيها استعلام فرعي؟', '200 rows. Check the plan: is the subquery still there?') };
  },
  takeaway: {
    ar: 'الاستعلام الفرعي المترابط سهل القراءة وصعب على المحرّك: تكلفته = عدد الصفوف الخارجية × تكلفة الاستعلام الداخلي. الربط بيحوّل الشغل لعملية واحدة. القاعدة العملية: لو الاستعلام الفرعي بيقرأ نفس الجدول لكل صف، أعد كتابته ربطًا أو CTE.',
    en: 'A correlated subquery is easy to read and hard on the engine: its cost is outer rows × inner query. A join turns the work into a single pass. Practical rule: if the subquery reads the same table once per row, rewrite it as a join or a CTE.'
  },
  sources: [
    { label: 'SQLite — correlated subqueries', url: 'https://sqlite.org/lang_select.html#subqueries' },
    { label: 'SQLite — EXPLAIN QUERY PLAN output', url: 'https://sqlite.org/eqp.html' }
  ]
});
