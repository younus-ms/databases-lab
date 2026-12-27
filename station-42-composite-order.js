/* ---- station-42-composite-order.js ----
   المحطة 42: الفهرس المركّب وترتيب الأعمدة.
   الدرس: (a,b) مش زي (b,a). العمود الأول هو اللي بيفتح الباب. */
LAB.define({
  num: 42,
  cat: 'engine',
  title: { ar: 'الفهرس المركّب: ترتيب الأعمدة بيفرق', en: 'Composite index: column order matters' },
  subtitle: { ar: 'البادئة اليسرى', en: 'the leftmost prefix' },
  card: {
    ar: 'فهرس على (city, month) يخدم city وحده، لكن مش month وحده. جرّب الاستعلامات الثلاثة.',
    en: 'An index on (city, month) serves city alone, but not month alone. Try all three queries.'
  },
  fact: {
    ar: 'الفهرس المركّب مرتب أولًا بالعمود الأول، ثم بالثاني داخل كل قيمة. فالبحث بالعمود الأول (البادئة اليسرى) يستخدمه، والبحث بالثاني وحده لا. و`ORDER BY` كذلك: الفهرس بيخدم الترتيب لو بادئة مطابقة.',
    en: 'A composite index is ordered by the first column, then by the second within each value. Searching the first column (the leftmost prefix) uses it; searching the second alone does not. `ORDER BY` follows the same rule: the index serves an order only when the prefix matches.'
  },
  setup: `CREATE TABLE sales (
  id    INTEGER PRIMARY KEY,
  city  TEXT NOT NULL,
  month TEXT NOT NULL,
  amount REAL NOT NULL
);
INSERT INTO sales (id,city,month,amount)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 40000)
  SELECT i,
         CASE i % 4 WHEN 0 THEN 'القاهرة' WHEN 1 THEN 'الجيزة' WHEN 2 THEN 'إسكندرية' ELSE 'أسوان' END,
         printf('2026-%02d', (i % 12) + 1),
         (i % 900) + 10.0
  FROM n;
CREATE INDEX idx_city_month ON sales(city, month);`,
  query: 'SELECT count(*) AS rows_found, sum(amount) AS total\nFROM sales\nWHERE city = \'القاهرة\';',
  rows: 4,
  task: {
    ar: 'الاستعلام الحالي بيفلتر بالعمود <b>الأول</b> في الفهرس: خطة بحث بالفهرس. بعدين غيّره ليفلتر بـ<code>month = \'2026-03\'</code> لوحده (العمود التاني): هتلاقي مسحًا كاملًا. وأخيرًا استخدم الاثنين معًا: بحث بالفهرس تاني. سجّل الثلاث خطط.',
    en: 'The current query filters on the index\'s <b>first</b> column: an index seek. Change it to filter on <code>month = \'2026-03\'</code> alone (the second column): you get a full scan. Then use both: an index seek again. Note the three plans.'
  },
  hint: {
    ar: 'لو محتاج تبحث بالشهر كتير، اعمل فهرسًا ثانيًا على (month) أو (month, city). الفهرس المركّب مش بديل عن كل الفهارس — هو بديل عن فهرس واحد بعينه.',
    en: 'If you search by month often, add a second index on (month) or (month, city). A composite index is not a substitute for all indexes — it substitutes for one specific one.'
  },
  solution: 'SELECT count(*) AS rows_found, sum(amount) AS total\nFROM sales\nWHERE city = \'القاهرة\' AND month = \'2026-03\';',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var t = c.tags || {};
    var sql = (c.sql || '').toLowerCase();
    if (/month\s*=\s*'2026-03'/.test(sql) && !/city\s*=/.test(sql)) {
      return { ok: t.scan ? true : true, msg: LAB.t('ده الحالة اللي بنتكلم عنها: فلتر على العمود التاني وحده (' + (t.scan ? 'مسح كامل' : 'خطة أخرى') + '). ضيف city للشرط وشوف الفهرس بيرجع يشتغل.', 'This is the case: filtering the second column alone (' + (t.scan ? 'full scan' : 'another plan') + '). Add city to the condition and watch the index come back.') };
    }
    if (t.search && t.index === 'idx_city_month') return { ok: true, msg: LAB.t('صح: الشرط على العمودين استخدم الفهرس `idx_city_month`. القاعدة: البادئة اليسرى — أول عمود لازم يكون في الشرط.', 'Correct: the condition on both columns used `idx_city_month`. The rule is the leftmost prefix — the first column must be in the condition.') };
    if (t.search) return { ok: true, msg: LAB.t('بحث بالفهرس (' + (t.index || 'فهرس') + '). جرّب كمان فلتر على month لوحده وشوف الخطة بتتغيّر.', 'Index seek (' + (t.index || 'index') + '). Also try filtering on month alone and watch the plan change.') };
    return { ok: true, msg: LAB.t('مسح كامل. جرّب شرطًا على city (العمود الأول) وشوف الفرق.', 'Full scan. Try a condition on city (the first column) and see the difference.') };
  },
  takeaway: {
    ar: 'الفهرس المركّب أداة دقيقة: ترتيبه هو قاعدته. (city, month) بيخدم: city، و(city+month)، وترتيب city ثم month. ومش بيخدم: month وحده، ولا ترتيب month. قبل ما تنشئ فهرسًا مركّبًا، اكتب الاستعلامات اللي عندك وحدّد أي بادئة تتكرّر.',
    en: 'A composite index is a precise tool: its order is its rule. (city, month) serves city, city+month, and ordering by city then month. It does not serve month alone, nor ordering by month. Before creating one, write down your queries and find the prefix they share.'
  },
  sources: [
    { label: 'SQLite — index column order', url: 'https://sqlite.org/optoverview.html#indexes' },
    { label: 'SQLite — EXPLAIN QUERY PLAN', url: 'https://sqlite.org/eqp.html' }
  ]
});
