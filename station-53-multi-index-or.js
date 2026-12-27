/* ---- station-53-multi-index-or.js ----
   المحطة 53: OR وIN — لما المحرّك يجمع فهرسين.
   الدرس: MULTI-INDEX OR: المحرّك بيقرأ من فهرسين ويجمع النتائج. */
LAB.define({
  num: 53,
  cat: 'engine',
  title: { ar: 'OR على عمودين: فهرسان في استعلام واحد', en: 'OR across two columns: two indexes, one query' },
  subtitle: { ar: 'MULTI-INDEX OR', en: 'MULTI-INDEX OR' },
  card: {
    ar: 'شرط «أ أو ب» على عمودين مفهرسين. المحرّك بيستخدم الفهرسين ويضم النتائج.',
    en: 'An "a or b" condition over two indexed columns. The engine uses both indexes and unions the results.'
  },
  fact: {
    ar: 'لما شرط `OR` يشير لأعمدة مختلفة مفهرسة، SQLite بيقدر يستخدم <b>عدة فهارس</b> في نفس الاستعلام (MULTI-INDEX OR): يقرأ من كل فهرس المطابق له ثم يدمج. لكن ده بيشتغل بس لو كل جزء من الـOR مفهرس — لو جزء واحد بلا فهرس، بيرجع لمسح كامل.',
    en: 'When an `OR` spans different indexed columns, SQLite can use <b>several indexes</b> in one query (MULTI-INDEX OR): read the matches from each index, then merge. It only works if every branch is indexed — one unindexed branch and it falls back to a full scan.'
  },
  setup: `CREATE TABLE tickets (
  id     INTEGER PRIMARY KEY,
  owner  TEXT NOT NULL,
  tag    TEXT NOT NULL,
  status TEXT NOT NULL,
  body   TEXT NOT NULL
);
INSERT INTO tickets (id,owner,tag,status,body)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 30000)
  SELECT i, 'owner' || (i % 300), 'tag' || (i % 200),
         CASE WHEN i % 10 = 0 THEN 'open' ELSE 'closed' END, 'نص ' || i
  FROM n;
CREATE INDEX idx_tickets_owner ON tickets(owner);
CREATE INDEX idx_tickets_tag   ON tickets(tag);`,
  query: "SELECT id, owner, tag FROM tickets WHERE owner = 'owner42' OR tag = 'tag42';",
  rows: 4,
  task: {
    ar: 'شغّل: الشرط على عمودين مفهرسين. شوف الخطة: فيها أكثر من سطر بحث (MULTI-INDEX OR). بعدين ضيف شرطًا على عمود غير مفهرس داخل نفس الـOR (<code>OR status = \'open\'</code>) وشغّل: المسح الكامل بيرجع.',
    en: 'Run it: the condition spans two indexed columns. Read the plan: more than one seek line (MULTI-INDEX OR). Then add an unindexed column to the same OR (<code>OR status = \'open\'</code>) and run: the full scan returns.'
  },
  hint: {
    ar: 'لو محتاج تجمع OR مع عمود غير مفهرس، إما تفهرنه (لو يستاهل)، أو تفصل الاستعلامين بـ`UNION` وتفلتر كل واحد على حدة.',
    en: 'If you must combine OR with an unindexed column, either index it (if it earns its keep) or split into two queries with `UNION`, each filtering its own column.'
  },
  solution: "SELECT id, owner, tag FROM tickets WHERE owner = 'owner42' OR tag = 'tag42';",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var t = c.tags || {};
    if (t.multi) return { ok: true, msg: LAB.t('MULTI-INDEX OR شغّال: المحرّك بيقرأ من فهرسين ويدمج. لو ضفت عمودًا غير مفهرس في نفس الـOR، الخطة هتتراجع لمسح كامل.', 'MULTI-INDEX OR working: the engine reads both indexes and merges. Add an unindexed column to the same OR and the plan falls back to a full scan.') };
    if (t.search) return { ok: true, msg: LAB.t('فيه بحث بالفهرس. شوف لو ظهر MULTI-INDEX OR في الخطة.', 'There is an index seek. Check whether MULTI-INDEX OR appears.') };
    return { ok: true, msg: LAB.t('راجع الخطة: كام سطر بحث فيها؟', 'Read the plan: how many seek lines are there?') };
  },
  takeaway: {
    ar: '`OR` مش عدوّ الفهارس دايمًا: لو كل فرع مفهرس، المحرّك بيجمعهم. الخطر في الخلط: فرع بلا فهرس بيلغي الاستفادة كلها. والقاعدة العملية: شوف الخطة بعد كل `OR` — مش بعد كل استعلام واحد.',
    en: '`OR` is not always the enemy of indexes: when every branch is indexed the engine merges them. The danger is mixing: one unindexed branch cancels the benefit. Practical rule: read the plan after every `OR`, not just once per query.'
  },
  sources: [
    { label: 'SQLite — OR optimisation / multi-index', url: 'https://sqlite.org/optoverview.html#or_opt' },
    { label: 'SQLite — EXPLAIN QUERY PLAN', url: 'https://sqlite.org/eqp.html' }
  ]
});
