/* ---- station-95-mongodb.js ----
   المحطة 95: مستندات: الاستعلام المتداخل.
   الدرس: مستندات JSON في SQLite، واستعلام في عمق المستند. حقيقي بمحرّك JSON. */
LAB.define({
  num: 95,
  cat: 'nosql',
  title: { ar: 'المستندات: استعلام في العمق', en: 'Documents: querying inside the depth' },
  subtitle: { ar: 'json_extract وjson_each', en: 'json_extract and json_each' },
  card: {
    ar: 'مستند فيه مصفوفة عناوين. اسأل: مين ساكن في القاهرة؟ ومين عنده أكتر من عنوان؟',
    en: 'A document with an addresses array. Ask: who lives in Cairo? Who has more than one address?'
  },
  fact: {
    ar: 'المستند بيخزّن الكيان كاملًا في قيمة واحدة. الاستعلام بيمشي في المسار (`$.addresses[0].city`) أو بيفكّ المصفوفة لصفوف (`json_each`). الفايدة: قراءة كاملة في خطوة. التكلفة: أي استعلام عابر بيتحوّل لتفكيك في وقت التنفيذ.',
    en: 'A document keeps the whole entity in one value. Queries walk the path (`$.addresses[0].city`) or unnest the array into rows (`json_each`). The gain: one-step full reads. The cost: any cross-cutting query becomes runtime unnesting.'
  },
  setup: `CREATE TABLE customers (id INTEGER PRIMARY KEY, doc TEXT NOT NULL);
INSERT INTO customers (id,doc) VALUES
  (1,'{"name":"منى","city":"القاهرة","addresses":[{"city":"القاهرة","street":"شارع 1"},{"city":"الجيزة","street":"شارع 9"}]}'),
  (2,'{"name":"علي","city":"الجيزة","addresses":[{"city":"الجيزة","street":"شارع 4"}]}'),
  (3,'{"name":"سارة","city":"القاهرة","addresses":[{"city":"القاهرة","street":"شارع 7"},{"city":"القاهرة","street":"شارع 12"},{"city":"أسوان","street":"شارع 2"}]}');`,
  query: "SELECT id, json_extract(doc,'$.name') AS name, json_extract(doc,'$.city') AS city FROM customers;",
  rows: 4,
  task: {
    ar: 'شغّل: الأسماء والمدن من المستندات. بعدين: (1) اعرض كل العناوين مفكوكة (اسم الشخص + مدينة العنوان) بـ<code>json_each</code>، (2) اعرض مين عنده أكتر من عنوان واحد — باستخدام <code>json_array_length</code>.',
    en: 'Run it: names and cities from the documents. Then: (1) list every address unnested (person plus address city) with <code>json_each</code>, (2) list who has more than one address using <code>json_array_length</code>.'
  },
  hint: {
    ar: 'التفكيك: `SELECT c.id, json_extract(a.value,\'$.city\') FROM customers c, json_each(c.doc,\'$.addresses\') a;` — وعدد العناوين: `json_array_length(doc,\'$.addresses\')`.',
    en: 'Unnesting: `SELECT c.id, json_extract(a.value,\'$.city\') FROM customers c, json_each(c.doc,\'$.addresses\') a;` — and the count: `json_array_length(doc,\'$.addresses\')`.'
  },
  solution: "SELECT id, json_extract(doc,'$.name') AS name, json_array_length(doc,'$.addresses') AS address_count\nFROM customers\nWHERE json_array_length(doc,'$.addresses') > 1;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (c.set.values.length === 2) return { ok: true, msg: LAB.t('صح: منى (عنوانان) وسارة (ثلاثة). الاستعلام مشي جوه المستند — وده بالظبط اللي بيبقى أغلى في نموذج مستندي بحت.', 'Correct: منى (two) and سارة (three). The query walked inside the document — exactly what gets expensive in a pure document model.') };
    return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صفًا. المطلوب 2.', 'Returned ' + c.set.values.length + ' rows. Expected 2.') };
  },
  takeaway: {
    ar: 'المستندات ممتازة لقراءة كيان كامل، وضعيفة في «اعرض كل العناوين في القاهرة». لو ده سؤالك المتكرّر، افصل العناوين في جدول (أو مجموعة) مرتبطة — وده نفس قرار التطبيع في محطات 11–15 لكن بنكهة NoSQL.',
    en: 'Documents excel at reading one entity whole and struggle with "list every address in Cairo". If that is your recurring question, split addresses into a related table (or collection) — the same normalisation decision as stations 11–15, in NoSQL dress.'
  },
  sources: [
    { label: 'SQLite — JSON path syntax', url: 'https://sqlite.org/json1.html#path_arguments' },
    { label: 'MongoDB — documents and query on nested fields', url: 'https://www.mongodb.com/docs/manual/tutorial/query-embedded-documents/' }
  ]
});
