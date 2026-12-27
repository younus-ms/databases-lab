/* ---- station-83-sharding.js ----
   المحطة 83: التجزئة (sharding) بين قاعدتين.
   الدرس: قاعدتان منفصلتان حقيقيًا بـATTACH: كل استعلام داخل شارد، والاستعلام العابر يدوي. */
LAB.define({
  num: 83,
  cat: 'ops',
  title: { ar: 'التجزئة: قاعدتان، ومفتاح واحد', en: 'Sharding: two databases, one key' },
  subtitle: { ar: 'ATTACH DATABASE', en: 'ATTACH DATABASE' },
  card: {
    ar: 'قاعدتان حقيقيتان في نفس الاتصال. المستخدم 10 في الشارد A، والمستخدم 11 في B.',
    en: 'Two real databases in one connection. User 10 lives in shard A, user 11 in B.'
  },
  fact: {
    ar: 'التجزئة بتقسّم البيانات أفقيًا على قواعد منفصلة (شاردات) بمفتاح (hash للمستخدم مثلًا). الفايدة: كل شارد بيتحمّل جزءًا من الحمل. التكلفة الحقيقية: الاستعلام العابر للشاردات مش استعلامًا واحدًا — لازم تجمعه في التطبيق، ومفيش معاملة واحدة تضم الشاردين.',
    en: 'Sharding splits data horizontally across separate databases by a key (say a hash of user id). The gain: each shard carries part of the load. The real cost: a cross-shard query is not one query — the application must combine results, and no single transaction spans two shards.'
  },
  setup: `ATTACH DATABASE ':memory:' AS shard_b;
CREATE TABLE main.users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, balance REAL NOT NULL);
CREATE TABLE shard_b.users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, balance REAL NOT NULL);
INSERT INTO main.users (id,name,balance) VALUES (10,'منى',500.0),(12,'سارة',300.0),(14,'هدى',120.0);
INSERT INTO shard_b.users (id,name,balance) VALUES (11,'علي',400.0),(13,'عمر',250.0),(15,'ندى',90.0);`,
  query: 'SELECT * FROM main.users;',
  rows: 4,
  task: {
    ar: 'شغّل: شارد A فيه ثلاثة مستخدمين. جرّب <code>SELECT * FROM shard_b.users;</code> وشوف شارد B. بعدين اكتب الاستعلام العابر: مجموع الأرصدة في الشاردين (بـ<code>UNION ALL</code>). وأخيرًا جرّب معاملة تعدّل الصفين في الشاردين معًا: هتلاقي إن الالتزام بيتعامل مع كل قاعدة لوحدها.',
    en: 'Run it: shard A holds three users. Try <code>SELECT * FROM shard_b.users;</code> to see shard B. Then write the cross-shard query: the balance total across both shards (with <code>UNION ALL</code>). Finally try one transaction that updates a row in each shard: the commit is handled per database.'
  },
  hint: {
    ar: '`SELECT sum(balance) FROM (SELECT balance FROM main.users UNION ALL SELECT balance FROM shard_b.users);` — والنتيجة 1,660. لاحظ إن ده شغل التطبيق، مش وظيفة القاعدة.',
    en: '`SELECT sum(balance) FROM (SELECT balance FROM main.users UNION ALL SELECT balance FROM shard_b.users);` — the answer is 1,660. Note this is application work, not a database feature.'
  },
  solution: 'SELECT sum(balance) AS total\nFROM (SELECT balance FROM main.users UNION ALL SELECT balance FROM shard_b.users);',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || !c.set.values.length) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (Number(c.set.values[0][0]) === 1660) return { ok: true, msg: LAB.t('تمام: 1,660 مجموع الشاردين. في التطبيق الحقيقي ده بيتطلب من كل شارد على حدة ثم يُجمع — ومفيش ضمان اتساق لحظي بينهم.', 'Correct: 1,660 across both shards. In a real application you ask each shard separately and combine — with no instantaneous consistency between them.') };
    return { ok: false, msg: LAB.t('المجموع: ' + c.set.values[0][0] + '. المطلوب 1,660.', 'Total: ' + c.set.values[0][0] + '. Expected 1,660.') };
  },
  takeaway: {
    ar: 'التجزئة آخر حل، مش أول حل: بتشتري قابلية توسّع بسعر فقدان المعاملات العابرة والاستعلامات الموحّدة. قبلها: فهارس، ثم تقسيم داخل نفس القاعدة، ثم نسخة قراءة. ولو لازم تجزئة، اختار مفتاحًا بيخلي 95% من الاستعلامات داخل شارد واحد.',
    en: 'Sharding is a last resort, not a first: you buy scalability at the price of losing cross-shard transactions and unified queries. Before it: indexes, then partitioning inside one database, then a read replica. If you must shard, pick a key that keeps 95% of queries inside one shard.'
  },
  sources: [
    { label: 'SQLite — ATTACH DATABASE', url: 'https://sqlite.org/lang_attach.html' },
    { label: 'SQLite — limits on attached databases', url: 'https://sqlite.org/limits.html' }
  ]
});
