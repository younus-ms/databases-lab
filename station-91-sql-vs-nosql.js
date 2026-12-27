/* ---- station-91-sql-vs-nosql.js ----
   المحطة 91: SQL مقابل مستندات — نفس البيانات.
   الدرس: نفس الطلب مخزّن مرتين: صفوف علائقية، ومستند JSON. والاستعلامان حقيقيان. */
LAB.define({
  num: 91,
  cat: 'nosql',
  title: { ar: 'صفوف مقابل مستندات: نفس الطلب', en: 'Rows versus documents: the same order' },
  subtitle: { ar: 'JSON داخل SQLite', en: 'JSON inside SQLite' },
  card: {
    ar: 'طلب واحد مخزّن كصفوف في ثلاثة جداول، وكمستند JSON في عمود واحد. استعلم بالطريقتين.',
    en: 'One order stored as rows in three tables and as a JSON document in one column. Query it both ways.'
  },
  fact: {
    ar: 'النموذج العلائقي بيفصل الكيانات ويربطها بمفاتيح. نموذج المستندات بيخزّن الكل في مستند واحد. الأول أقوى في الاستعلام العابر والاتساق، والتاني أبسط في القراءة الكاملة لكيان واحد. وSQLite بيدعم JSON فعليًا، فتقدر تقارن في نفس المحرّك.',
    en: 'The relational model splits entities and links them by keys. The document model keeps everything in one document. The first is stronger for cross-cutting queries and consistency; the second is simpler for reading one entity whole. SQLite supports JSON natively, so you can compare inside one engine.'
  },
  setup: `CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT NOT NULL, at TEXT NOT NULL);
CREATE TABLE order_lines (order_id INTEGER NOT NULL REFERENCES orders(id), line_no INTEGER NOT NULL, sku TEXT NOT NULL, qty INTEGER NOT NULL, price REAL NOT NULL, PRIMARY KEY (order_id, line_no));
CREATE TABLE order_docs (id INTEGER PRIMARY KEY, doc TEXT NOT NULL);
INSERT INTO orders (id,customer,at) VALUES (1,'منى','2026-12-01'),(2,'علي','2026-12-02');
INSERT INTO order_lines (order_id,line_no,sku,qty,price) VALUES
  (1,1,'KB-1',2,250.0),(1,2,'MS-1',1,120.0),(2,1,'KB-1',1,250.0);
INSERT INTO order_docs (id,doc) VALUES
  (1,'{"customer":"منى","at":"2026-12-01","lines":[{"sku":"KB-1","qty":2,"price":250},{"sku":"MS-1","qty":1,"price":120}]}'),
  (2,'{"customer":"علي","at":"2026-12-02","lines":[{"sku":"KB-1","qty":1,"price":250}]}');`,
  query: 'SELECT o.id, o.customer, sum(l.qty * l.price) AS total\nFROM orders o JOIN order_lines l ON l.order_id = o.id\nGROUP BY o.id;',
  rows: 4,
  task: {
    ar: 'شغّل: إجمالي كل طلب من الجداول العلائقية. بعدين اكتب نفس الإجمالي من المستندات: <code>SELECT id, (SELECT sum(json_extract(value,\'$.qty\') * json_extract(value,\'$.price\')) FROM json_each(doc,\'$.lines\')) AS total FROM order_docs;</code> — نفس الأرقام من نموذج مختلف.',
    en: 'Run it: each order total from relational tables. Then compute the same totals from the documents: <code>SELECT id, (SELECT sum(json_extract(value,\'$.qty\') * json_extract(value,\'$.price\')) FROM json_each(doc,\'$.lines\')) AS total FROM order_docs;</code> — the same numbers from a different model.'
  },
  hint: {
    ar: '`json_each(doc, \'$.lines\')` بيحوّل مصفوفة JSON لصفوف، و`json_extract` بيقرأ حقلًا. ده «تفكيك» المستند في الاستعلام — وهو اللي بتدفع تمنه لو النموذج مستندي بحت.',
    en: '`json_each(doc, \'$.lines\')` turns a JSON array into rows and `json_extract` reads a field. That is unnesting the document inside the query — the price you pay with a pure document model.'
  },
  solution: "SELECT id, (SELECT sum(json_extract(value,'$.qty') * json_extract(value,'$.price')) FROM json_each(doc,'$.lines')) AS total\nFROM order_docs;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || c.set.values.length !== 2) return { ok: false, msg: LAB.t('المطلوب صفان (طلبان).', 'Expected two rows (two orders).') };
    var t = c.set.values.map(function (r) { return Number(r[1]); }).sort(function (a, b) { return a - b; });
    if (t.join(',') === '250,620') return { ok: true, msg: LAB.t('صح: 620 و250 — نفس أرقام الجداول العلائقية. النموذج مختلف، والنتيجة واحدة لأن البيانات واحدة.', 'Correct: 620 and 250 — the same numbers as the relational tables. Different model, same answer, because the data is the same.') };
    return { ok: false, msg: LAB.t('المجاميع: ' + t.join(' / ') + '. المطلوب 250 و620.', 'Totals: ' + t.join(' / ') + '. Expected 250 and 620.') };
  },
  takeaway: {
    ar: 'الاختيار مش «SQL ولا NoSQL»: هو «إيه شكل الاستعلامات اللي عندي». لو بتقرأ كيانًا كاملًا دايمًا (مستند)، النموذج المستندي أسهل. لو بتسأل أسئلة عابرة (كل الطلبات اللي فيها صنف معين في شهر معين)، الجداول بتفوز. وأغلب الأنظمة الحقيقية بتخلط الاتنين.',
    en: 'The choice is not "SQL or NoSQL": it is "what shape are my queries". If you always read one entity whole, a document model is easier. If you ask cross-cutting questions (all orders containing a given item in a given month), tables win. Most real systems mix both.'
  },
  sources: [
    { label: 'SQLite — JSON functions', url: 'https://sqlite.org/json1.html' },
    { label: 'SQLite — json_each', url: 'https://sqlite.org/json1.html#jeach' }
  ]
});
