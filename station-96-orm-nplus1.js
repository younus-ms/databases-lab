/* ---- station-96-orm-nplus1.js ----
   المحطة 96: ORM ومشكلة N+1.
   الدرس: استعلام واحد للقائمة + استعلام لكل صف = N+1. القياس حقيقي على المحرّك. */
LAB.define({
  num: 96,
  cat: 'nosql',
  title: { ar: 'N+1: أبطأ مشكلة في تاريخ ORMs', en: 'N+1: the classic ORM performance bug' },
  subtitle: { ar: '١ استعلام مقابل ١٠١', en: '1 query versus 101' },
  card: {
    ar: 'قائمة 100 عميل، ولكل واحد استعلام لطلباته. المحرّك بيتنادى 101 مرة.',
    en: 'A list of 100 customers, then one query per customer for orders: 101 calls to the engine.'
  },
  fact: {
    ar: 'N+1 بتحصل لما ORM يجيب القائمة (استعلام واحد) وبعدين يجيب العلاقة لكل صف على حدة (N استعلام). النتيجة صحيحة لكن التكلفة N+1 مرة. الحل: تحميل مجمّع (JOIN أو `WHERE id IN (...)`)، أو تحميل مسبق صريح في الـORM.',
    en: 'N+1 happens when an ORM loads a list (one query) then loads a relation per row (N queries). The result is correct but costs N+1 times as much. The fix: eager loading (a JOIN or `WHERE id IN (...)`), or explicit preloading in the ORM.'
  },
  setup: `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, total REAL NOT NULL);
INSERT INTO customers (id,name)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 100)
  SELECT i, 'عميل ' || i FROM n;
INSERT INTO orders (id,customer_id,total)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 1000)
  SELECT i, (i % 100) + 1, (i % 500) + 10.0 FROM n;
CREATE INDEX idx_orders_cust ON orders(customer_id);`,
  query: 'SELECT c.id, c.name, (SELECT count(*) FROM orders o WHERE o.customer_id = c.id) AS orders FROM customers c;',
  rows: 4,
  task: {
    ar: 'اضغط زر <b>قِس N+1</b>: هيشغّل استعلامًا لكل عميل ويقيس الزمن، وبعدها استعلامًا واحدًا مجمّعًا. الفرق هو تكلفة N+1. الاستعلام الحالي (باستعلام فرعي لكل صف) هو نفس الشكل — شوف خطته.',
    en: 'Press <b>measure N+1</b>: it runs one query per customer and times it, then one grouped query. The gap is the N+1 cost. The current query (a subquery per row) has the same shape — read its plan.'
  },
  hint: {
    ar: 'الحل: `SELECT c.id, c.name, count(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id` — استعلام واحد لكل القائمة.',
    en: 'The fix: `SELECT c.id, c.name, count(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id` — one query for the whole list.'
  },
  solution: 'SELECT c.id, c.name, count(o.id) AS orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || c.set.values.length !== 100) return { ok: false, msg: LAB.t('المطلوب 100 عميل.', 'Expected 100 customers.') };
    var t = c.tags || {};
    if (!t.subquery) return { ok: true, msg: LAB.t('استعلام واحد لكل القائمة (مفيش استعلام فرعي مترابط في الخطة). قارنه بزر القياس: 101 نداء مقابل 1.', 'One query for the whole list (no correlated subquery in the plan). Compare with the measurement button: 101 calls versus 1.') };
    return { ok: true, msg: LAB.t('النتيجة 100 صف، لكن الخطة فيها استعلام فرعي مترابط — ده شكل N+1 جوه SQL نفسه.', '100 rows, but the plan has a correlated subquery — that is the N+1 shape inside SQL itself.') };
  },
  tools: function (ctx) {
    var api = ctx.api, h = LAB.h;
    var box = h.el('div', 'ctl');
    box.innerHTML = '<div class="ctl-head"><span class="ctl-label">' + LAB.t('قياس حقيقي', 'Real measurement') + '</span><span class="ctl-val" id="n1out">—</span></div>';
    var b = h.el('button', 'btn ghost small', LAB.t('قِس N+1', 'Measure N+1'));
    b.addEventListener('click', function () {
      var s = ctx.session();
      var t0 = performance.now();
      var ids = s.run('SELECT id FROM customers').sets[0].values.map(function (r) { return r[0]; });
      ids.forEach(function (id) { s.run('SELECT count(*) FROM orders WHERE customer_id = ' + id); });
      var tN = performance.now() - t0;
      var t1 = s.time('SELECT c.id, count(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id', 3);
      document.getElementById('n1out').textContent = LAB.t('N+1: ' + LAB.ms(tN) + ' · استعلام واحد: ' + LAB.ms(t1), 'N+1: ' + LAB.ms(tN) + ' · one query: ' + LAB.ms(t1));
      api.metric([
        { value: LAB.ms(tN), label: LAB.t('N+1 (' + (ids.length + 1) + ' نداء)', 'N+1 (' + (ids.length + 1) + ' calls)'), tone: 'bad' },
        { value: LAB.ms(t1), label: LAB.t('استعلام واحد', 'one query'), tone: 'ok' },
        { value: (t1 ? (tN / t1).toFixed(0) + '×' : '—'), label: LAB.t('الفرق', 'difference') }
      ]);
    });
    var row = h.el('div', 'runbar'); row.appendChild(b);
    box.appendChild(row);
    api.panel.appendChild(box);
  },
  takeaway: {
    ar: 'N+1 مش عيب في الـORM: هو نتيجة استعلام داخل حلقة. أي كود (ORM أو غيره) بيعمل استعلامًا لكل عنصر في قائمة بيدفع التكلفة دي. الحل دايمًا: استعلام واحد للقائمة مع العلاقة، أو `IN` على مجموعة المعرفات. والقياس هو اللي بيثبت الفرق.',
    en: 'N+1 is not an ORM defect: it is a query inside a loop. Any code that queries per list item pays it. The fix is always: one query for the list with its relation, or `IN` over a set of ids. And measurement is what proves the difference.'
  },
  sources: [
    { label: 'SQLite — correlated subqueries', url: 'https://sqlite.org/lang_select.html#subqueries' },
    { label: 'SQLite — LEFT JOIN and GROUP BY', url: 'https://sqlite.org/lang_select.html' }
  ]
});
