/* ---- station-44-partial-expression.js ----
   المحطة 44: الفهرس الجزئي والتعبيري.
   الدرس: فهرس على جزء من الجدول، وفهرس على تعبير (lower(email)) — الاثنان حقيقيان في SQLite. */
LAB.define({
  num: 44,
  cat: 'engine',
  title: { ar: 'فهرس جزئي وفهرس على تعبير', en: 'Partial index and expression index' },
  subtitle: { ar: 'WHERE في الفهرس، وlower() في الفهرس', en: 'a WHERE inside the index, lower() inside the index' }
  ,
  card: {
    ar: 'لو بتسأل دايمًا عن الطلبات المفتوحة، افهرس المفتوحة بس. ولو بتدوّر بحروف صغيرة، افهرس lower().',
    en: 'If you always ask for open orders, index only those. If you search lowercase, index lower().'
  },
  fact: {
    ar: 'الفهرس الجزئي (`CREATE INDEX ... WHERE status = \'open\'`) بيغطي صفوفًا محدّدة فقط: أصغر، وأسرع في الكتابة. والفهرس التعبيري (`CREATE INDEX ... ON t(lower(email))`) بيخلي البحث بـ`lower(email) = ?` يستخدم فهرسًا — لكنه مش هيتستخدم لو كتبت `email = ?`.',
    en: 'A partial index (`CREATE INDEX ... WHERE status = \'open\'`) covers only some rows: smaller and cheaper to maintain. An expression index (`CREATE INDEX ... ON t(lower(email))`) lets `lower(email) = ?` use an index — but it will not be used for `email = ?`.'
  },
  setup: `CREATE TABLE tickets (
  id     INTEGER PRIMARY KEY,
  email  TEXT NOT NULL,
  status TEXT NOT NULL,
  body   TEXT NOT NULL
);
INSERT INTO tickets (id,email,status,body)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 30000)
  SELECT i,
         'User' || i || '@Example.COM',
         CASE WHEN i % 20 = 0 THEN 'open' ELSE 'closed' END,
         'نص التذكرة رقم ' || i
  FROM n;`,
  query: 'SELECT id, email FROM tickets WHERE status = \'open\' AND lower(email) = \'user777@example.com\';',
  rows: 4,
  task: {
    ar: 'شغّل الاستعلام: مسح كامل على 30,000 صف. أنشئ فهرسين: واحد جزئي على <code>status</code> بشرط <code>WHERE status = \'open\'</code>، وواحد على <code>lower(email)</code>. شغّل تاني وشوف الخطة: بحث بالفهرس الجزئي (الجدول كله 30,000 صف، والمفتوحة 1,500 بس).',
    en: 'Run it: a full scan over 30,000 rows. Create two indexes: a partial one on <code>status</code> with <code>WHERE status = \'open\'</code>, and one on <code>lower(email)</code>. Run again and read the plan: a seek into the partial index (30,000 rows total, only 1,500 open).'
  },
  hint: {
    ar: '`CREATE INDEX idx_open ON tickets(status) WHERE status = \'open\';` و`CREATE INDEX idx_email_lower ON tickets(lower(email));` — الشرط في الاستعلام لازم يطابق شرط الفهرس الجزئي حرفيًا عشان يُستخدم.',
    en: '`CREATE INDEX idx_open ON tickets(status) WHERE status = \'open\';` and `CREATE INDEX idx_email_lower ON tickets(lower(email));` — the query predicate must match the partial index condition for it to be used.'
  },
  solution: 'CREATE INDEX IF NOT EXISTS idx_open ON tickets(status) WHERE status = \'open\';\nCREATE INDEX IF NOT EXISTS idx_email_lower ON tickets(lower(email));\nSELECT id, email FROM tickets WHERE status = \'open\' AND lower(email) = \'user777@example.com\';',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var t = c.tags || {};
    if (t.search) return { ok: true, msg: LAB.t('الخطة بقت بحثًا بالفهرس (`' + (t.index || 'فهرس') + '`) بدل المسح. الفهرس الجزئي أصغر لأن فيه 1,500 صف بدل 30,000.', 'The plan is an index seek (`' + (t.index || 'index') + '`) instead of a scan. The partial index is smaller: 1,500 rows instead of 30,000.') };
    return { ok: true, msg: LAB.t('لسه مسح كامل. راجع إن شرط الاستعلام مطابق لشرط الفهرس الجزئي.', 'Still a full scan. Check that the query predicate matches the partial index condition.') };
  },
  takeaway: {
    ar: 'الفهرس مش لازم يغطي الجدول كله: لو 95% من الاستعلامات على «المفتوحة» بس، فهرسة المفتوحة أذكى من فهرسة الكل. والفهرس التعبيري بيحرّر المحرّك من الدالة: بدون `lower(email)` في الفهرس، `lower(email) = ?` بتمنع استخدام الفهرس تمامًا (محطة 47).',
    en: 'An index need not cover the whole table: if 95% of queries ask for "open" only, indexing just those is smarter. And an expression index frees the engine from the function: without `lower(email)` in the index, `lower(email) = ?` blocks index use entirely (station 47).'
  },
  sources: [
    { label: 'SQLite — partial indexes', url: 'https://sqlite.org/partialindex.html' },
    { label: 'SQLite — indexes on expressions', url: 'https://sqlite.org/expridx.html' }
  ]
});
