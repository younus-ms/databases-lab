/* ---- station-12-1nf-atomic.js ----
   المحطة 12: 1NF — القيم الذرّية.
   الدرس: قائمة مفصولة بفواصل بتخلي البحث بـLIKE يرجّع نتائج غلط. الأرقام من المحرّك. */
LAB.define({
  num: 12,
  cat: 'design',
  title: { ar: '1NF: قائمة داخل خلية واحدة', en: '1NF: a list inside one cell' },
  subtitle: { ar: 'لماذا LIKE بتكدب', en: 'why LIKE lies' },
  card: {
    ar: 'الوسوم "sql,index,plan" في خلية. البحث عن sql بـLIKE بيرجّع nosql كمان.',
    en: 'Tags "sql,index,plan" in one cell. Searching for sql with LIKE also returns nosql.'
  },
  fact: {
    ar: 'خلية فيها قائمة مش قيمة ذرّية: المحرّك مش شايف «وسوم»، شايف <b>نص واحد</b>. فالبحث بيتحوّل لمطابقة نص جزئي، والفلترة والعدّ والفرز على الوسم الواحد بتبقى تخمين.',
    en: 'A cell holding a list is not an atomic value: the engine does not see "tags", it sees <b>one string</b>. So search becomes substring matching, and filtering, counting or sorting by a single tag becomes guesswork.'
  },
  setup: `CREATE TABLE articles (
  id    INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  tags  TEXT NOT NULL
);
INSERT INTO articles (id, title, tags) VALUES
  (1, 'الفهارس في SQL',      'sql,index,plan'),
  (2, 'NoSQL مقابل SQL',     'nosql,mongo'),
  (3, 'قراءة خطة التنفيذ',   'sql,explain');`,
  query: "SELECT id, title, tags FROM articles WHERE tags LIKE '%sql%';",
  rows: 4,
  task: {
    ar: 'الاستعلام الحالي بيدوّر عن وسم <b>sql</b> بـ`LIKE`. شغّله: هيرجّع 3 صفوف، منهم مقال NoSQL اللي وسومه <code>nosql,mongo</code> ومفيهوش وسم sql خالص. أصلح التصميم: جدول وسوم منفصل، وبعدها ابحث فيه.',
    en: 'The current query searches for the tag <b>sql</b> with `LIKE`. Run it: 3 rows come back, including the NoSQL article whose tags are <code>nosql,mongo</code> and has no sql tag at all. Fix the design: a separate tags table, then query that.'
  },
  hint: {
    ar: 'الخطأ هنا مش في صياغة LIKE: `%sql%` بتطابق أي نص فيه الحروف s-q-l. الحل جدول `article_tags(article_id, tag)` بمفتاح مركّب، ومقارنة تساوي `t.tag = \'sql\'`.',
    en: 'The bug is not the LIKE syntax: `%sql%` matches any string containing s-q-l. The fix is an `article_tags(article_id, tag)` table with a composite key and an equality test `t.tag = \'sql\'`.'
  },
  solution: "CREATE TABLE article_tags (\n  article_id INTEGER NOT NULL REFERENCES articles(id),\n  tag        TEXT NOT NULL,\n  PRIMARY KEY (article_id, tag)\n);\nINSERT INTO article_tags (article_id, tag) VALUES\n  (1,'sql'),(1,'index'),(1,'plan'),\n  (2,'nosql'),(2,'mongo'),\n  (3,'sql'),(3,'explain');\nSELECT a.title\nFROM articles a JOIN article_tags t ON t.article_id = a.id\nWHERE t.tag = 'sql';",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (c.set.values.length === 2) return { ok: true, msg: LAB.t('صح: مقالان فقط. nosql مش sql لأن المقارنة بقت تساوي على قيمة كاملة، مش بحث نصي.', 'Correct: only two articles. nosql is not sql because the comparison is now equality on a whole value, not a substring search.') };
    return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 2.', 'Returned ' + c.set.values.length + ' rows. Expected 2.') };
  },
  takeaway: {
    ar: 'القيمة الذرّية مش ترف فكري: هي اللي بتخلي المقارنة والتجميع والفرز معنى. أي حقل فيه أكثر من قيمة (وسوم، أدوار، صلاحيات) مكانه جدول مرتبط، والبحث بيبقى تساوي على قيمة واحدة بدل تخمين نصي.',
    en: 'Atomic values are not academic purity: they are what make comparison, aggregation and sorting meaningful. Any field holding more than one value (tags, roles, permissions) belongs in a related table, where search becomes equality on one value instead of a substring guess.'
  },
  sources: [
    { label: 'Codd — 1NF and atomic values', url: 'https://dl.acm.org/doi/10.1145/362384.362685' },
    { label: 'SQLite — LIKE (pattern matching)', url: 'https://sqlite.org/lang_expr.html#like' }
  ]
});
