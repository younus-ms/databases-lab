/* ---- station-49-rowid.js ----
   المحطة 49: rowid — الجدول نفسه شجرة.
   الدرس: مفيش فهرس على id، والبحث به بحثٌ بمفتاح. لأن الجدول مرتبط بالـrowid. */
LAB.define({
  num: 49,
  cat: 'engine',
  title: { ar: 'rowid: الجدول نفسه شجرة B-tree', en: 'rowid: the table itself is a B-tree' },
  subtitle: { ar: 'فهرس واحد مش مكتوب', en: 'an index you never declared' },
  card: {
    ar: 'جدول بلا فهارس، والبحث بالـid بيستخدم «مفتاح الصف». لأنه مفيش جدول منفصل عن شجرته.',
    en: 'A table with no indexes, yet a search by id is a key lookup. Because the table is its own tree.'
  },
  fact: {
    ar: 'في SQLite كل جدول (بلا `WITHOUT ROWID`) هو شجرة B-tree مرتبة بمفتاح صف داخلي اسمه `rowid`. و`INTEGER PRIMARY KEY` بيبقى اسمًا مستعارًا للـrowid نفسه — فمفيش فهرس إضافي، والبحث بالـid بينزل الشجرة مباشرة.',
    en: 'In SQLite every table (without `WITHOUT ROWID`) is a B-tree ordered by an internal row key called `rowid`. An `INTEGER PRIMARY KEY` becomes an alias for that rowid — so there is no extra index, and a search by id descends the table\'s own tree.'
  },
  setup: `CREATE TABLE items (
  id    INTEGER PRIMARY KEY,
  sku   TEXT NOT NULL,
  qty   INTEGER NOT NULL
);
INSERT INTO items (id,sku,qty)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 50000)
  SELECT i, 'SKU-' || printf('%05d', i), i % 100 FROM n;`,
  query: 'SELECT rowid, id, sku FROM items LIMIT 5;',
  rows: 3,
  task: {
    ar: 'شغّل: `rowid` و`id` نفس القيمة. بعدين <code>SELECT * FROM items WHERE id = 31337;</code> وشوف الخطة: `SEARCH items USING INTEGER PRIMARY KEY (rowid=?)` — مع إن مفيش أي `CREATE INDEX` في المحطة. وأخيرًا <code>SELECT * FROM items WHERE sku = \'SKU-03133\';</code>: مسح كامل.',
    en: 'Run it: `rowid` and `id` are the same value. Then <code>SELECT * FROM items WHERE id = 31337;</code> and read the plan: `SEARCH items USING INTEGER PRIMARY KEY (rowid=?)` — even though there is no `CREATE INDEX` anywhere in this station. Finally <code>SELECT * FROM items WHERE sku = \'SKU-03133\';</code>: a full scan.'
  },
  hint: {
    ar: 'عشان تشوف الفرق بوضوح: نفس السؤال على `id` (فهرس مدمج) وعلى `sku` (بلا فهرس). المحرّك مش بيفرّق بينهما في الشكل، لكن الخطة بتفضحه.',
    en: 'To see the contrast: the same question on `id` (built-in key) and on `sku` (no index). The queries look alike; the plan exposes the difference.'
  },
  solution: 'SELECT * FROM items WHERE id = 31337;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var t = c.tags || {};
    if (t.search) return { ok: true, msg: LAB.t('بحث بمفتاح الصف: الجدول نفسه شجرة، والـid اسمه. مفيش فهرس منفصل، ومفيش مسح.', 'Row-key seek: the table is the tree and id is its name. No separate index, no scan.') };
    return { ok: true, msg: LAB.t('راجع الخطة: لو الشرط على id، المفروض تشوف USING INTEGER PRIMARY KEY.', 'Read the plan: a condition on id should show USING INTEGER PRIMARY KEY.') };
  },
  takeaway: {
    ar: 'الجدول مش كومة صفوف: هو شجرة مرتبة بمفتاح. عشان كده `INTEGER PRIMARY KEY` في SQLite رخيص وسريع، و`WITHOUT ROWID` بيخلي الجدول مرتبطًا بالمفتاح الأساسي المعلن بدل الـrowid. وفي محرّكات تانية (InnoDB) ده اسمه «فهرس متفّق» (clustered index) — نفس الفكرة بأسماء مختلفة.',
    en: 'A table is not a heap of rows: it is a tree ordered by a key. That is why `INTEGER PRIMARY KEY` is cheap and fast in SQLite, and `WITHOUT ROWID` orders the table by the declared primary key instead. Other engines (InnoDB) call this a clustered index — the same idea under another name.'
  },
  sources: [
    { label: 'SQLite — rowid tables', url: 'https://sqlite.org/lang_createtable.html#rowid' },
    { label: 'SQLite — WITHOUT ROWID tables', url: 'https://sqlite.org/withoutrowid.html' }
  ]
});
