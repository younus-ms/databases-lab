/* ---- station-41-scan-vs-seek.js ----
   المحطة 41: مسح كامل مقابل بحث بالفهرس.
   الدرس: نفس السؤال، وطريقتان للقراءة. الأرقام من المحرّك، والفهرس بيغيّر الخطة والزمن. */
LAB.define({
  num: 41,
  cat: 'engine',
  title: { ar: 'مسح كامل مقابل بحث بالفهرس', en: 'Full scan versus index seek' },
  subtitle: { ar: '٥٠,٠٠٠ صف، سؤال عن صف واحد', en: '50,000 rows, one question' },
  card: {
    ar: 'عمود بلا فهرس: المحرّك بيقرأ الجدول كله. أنشئ فهرسًا: يقفز للصف مباشرة.',
    en: 'An unindexed column: the engine reads the whole table. Add an index: it jumps straight to the row.'
  },
  fact: {
    ar: 'بدون فهرس، أي شرط على عمود عادي بيتحوّل إلى <b>مسح كامل</b>: قراءة كل صف واختبار الشرط. مع فهرس، المحرّك بيهبط في شجرة B-tree للقيمة المطلوبة ويقرأ صفًا واحدًا. الخطة بتقول أي الطريقين اتبع.',
    en: 'Without an index, any condition on a plain column becomes a <b>full scan</b>: read every row, test the condition. With an index, the engine descends a B-tree to the value and reads one row. The plan states which road it took.'
  },
  setup: `CREATE TABLE orders (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  total       REAL NOT NULL,
  status      TEXT NOT NULL
);
INSERT INTO orders (id,customer_id,total,status)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 50000)
  SELECT i, (i % 5000) + 1, (i % 900) + 10.0,
         CASE i % 3 WHEN 0 THEN 'paid' WHEN 1 THEN 'open' ELSE 'shipped' END
  FROM n;`,
  query: 'SELECT id, customer_id, total\nFROM orders\nWHERE customer_id = 137;',
  rows: 4,
  task: {
    ar: 'شغّل الاستعلام: 10 صفوف متوقّعة، والخطة `SCAN orders`، والزمن هو تكلفة قراءة 50,000 صف. بعدين اضغط زر <b>أنشئ فهرسًا على customer_id</b> وشغّل تاني: الخطة هتبقى `SEARCH orders USING INDEX ...`، والزمن هينزل بشكل واضح.',
    en: 'Run it: about 10 rows, plan `SCAN orders`, and the time is the cost of reading 50,000 rows. Then press <b>create an index on customer_id</b> and run again: the plan becomes `SEARCH orders USING INDEX ...` and the time drops sharply.'
  },
  hint: {
    ar: 'الفرق مش في النتيجة (نفس الصفوف بالحرف) — الفرق في عدد الصفوف اللي المحرّك لازم يقرأها قبل ما يلاقيها.',
    en: 'The result is identical either way. The difference is how many rows the engine must read before it finds them.'
  },
  solution: 'CREATE INDEX IF NOT EXISTS idx_orders_cust ON orders(customer_id);\nSELECT id, customer_id, total\nFROM orders\nWHERE customer_id = 137;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var t = c.tags || {};
    if (t.search && t.index) return { ok: true, msg: LAB.t('الخطة بقت بحثًا بالفهرس (`' + t.index + '`)، والزمن ' + LAB.ms(c.res.ms) + '. قارن بالمسح الكامل: نفس الصفوف، وتكلفة مختلفة تمامًا.', 'The plan is now an index seek (`' + t.index + '`), ' + LAB.ms(c.res.ms) + '. Compare with the full scan: same rows, completely different cost.') };
    if (c.set && c.set.values.length) return { ok: true, msg: LAB.t('المسح الكامل شغّال (' + LAB.ms(c.res.ms) + '). اضغط زر الفهرس وشغّل تاني عشان تشوف الفرق.', 'The full scan works (' + LAB.ms(c.res.ms) + '). Press the index button and run again to see the difference.') };
    return { ok: false, msg: LAB.t('مفيش نتيجة؟', 'No result?') };
  },
  tools: function (ctx) {
    var api = ctx.api, h = LAB.h;
    var box = h.el('div', 'ctl');
    box.innerHTML = '<div class="ctl-head"><span class="ctl-label">' + LAB.t('أدوات المحطة', 'Station tools') + '</span></div>';
    var b1 = h.el('button', 'btn ghost small', LAB.t('أنشئ فهرسًا على customer_id', 'Create index on customer_id'));
    var b2 = h.el('button', 'btn ghost small', LAB.t('امسح الفهرس', 'Drop the index'));
    b1.addEventListener('click', function () { ctx.session().run('CREATE INDEX IF NOT EXISTS idx_orders_cust ON orders(customer_id);'); ctx.run(ctx.editor.value); });
    b2.addEventListener('click', function () { ctx.session().run('DROP INDEX IF EXISTS idx_orders_cust;'); ctx.run(ctx.editor.value); });
    var row = h.el('div', 'runbar'); row.appendChild(b1); row.appendChild(b2);
    box.appendChild(row);
    api.panel.appendChild(box);
  },
  takeaway: {
    ar: 'الفهرس مش «تحسين» عام: هو بنية إضافية بتخلي المحرّك يوصل للصفوف بالقيمة بدل ما يقرأ الكل. التكلفة بتتحوّل من «عدد صفوف الجدول» لـ«عدد الصفوف المطابقة + عمق الشجرة». وكل فهرس بتضيفه بيتحسب وقت الكتابة (محطة 48).',
    en: 'An index is not a generic "optimisation": it is an extra structure that lets the engine reach rows by value instead of reading everything. The cost shifts from "rows in the table" to "matching rows plus tree depth". And every index you add costs on writes (station 48).'
  },
  sources: [
    { label: 'SQLite — query planning and indexes', url: 'https://sqlite.org/optoverview.html' },
    { label: 'SQLite — EXPLAIN QUERY PLAN', url: 'https://sqlite.org/lang_explain.html' }
  ]
});
