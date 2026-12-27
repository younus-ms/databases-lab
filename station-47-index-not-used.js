/* ---- station-47-index-not-used.js ----
   المحطة 47: ليه المحرّك مش بيستخدم الفهارس؟
   الدرس: دالة على العمود، أو % في أول النمط، أو نوع مختلف — كلها بتلغي الفهرس. */
LAB.define({
  num: 47,
  cat: 'engine',
  title: { ar: 'ليه المحرّك مش بيستخدم الفهرسة؟', en: 'Why is the engine ignoring the index?' },
  subtitle: { ar: 'ثلاثة أسباب حقيقية', en: 'three real reasons' },
  card: {
    ar: 'الفهرس موجود، والخطة مسح كامل. السبب في شكل الشرط نفسه: substr، LIKE \'%..\'، أو نوع مختلف.',
    en: 'The index exists and the plan is a full scan. The reason is the shape of the predicate: substr, a leading %, or a type mismatch.'
  },
  fact: {
    ar: 'الفهرس مرتب بقيم العمود كما هي. فأي تعبير على العمود (`substr(code,1,3)`) أو مطابقة تبدأ بـ`%` أو مقارنة بنوع مختلف (نص مقابل رقم) بتكسر الترتيب، والمحرّك مش بيقدر يستخدمه — بيسيب الفهرس ويمسح.',
    en: 'The index is ordered by the column\'s own values. Any expression on the column (`substr(code,1,3)`), any pattern starting with `%`, or a comparison against a different type (text vs number) breaks that order, so the engine cannot use it — it drops the index and scans.'
  },
  setup: `CREATE TABLE parts (
  id   INTEGER PRIMARY KEY,
  code TEXT NOT NULL,
  num  INTEGER NOT NULL,
  name TEXT NOT NULL
);
INSERT INTO parts (id,code,num,name)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 50000)
  SELECT i, 'ABC-' || printf('%05d', i), i, 'قطعة ' || i FROM n;
CREATE INDEX idx_parts_code ON parts(code);
CREATE INDEX idx_parts_num  ON parts(num);`,
  query: 'SELECT count(*) FROM parts WHERE substr(code,1,3) = \'ABC\';',
  rows: 4,
  task: {
    ar: 'ثلاث محاولات: (1) <code>substr(code,1,3)=\'ABC\'</code> — مسح كامل. (2) <code>code LIKE \'%00042\'</code> — مسح كامل. (3) <code>num = \'42\'</code> — قارنها بـ<code>num = 42</code>: الأولى بتمنع الفهرس. أصلح الأولى لتصبح بحثًا بالفهرس.',
    en: 'Three attempts: (1) <code>substr(code,1,3)=\'ABC\'</code> — full scan. (2) <code>code LIKE \'%00042\'</code> — full scan. (3) <code>num = \'42\'</code> versus <code>num = 42</code>: the first defeats the index. Fix the first one so it becomes an index seek.'
  },
  hint: {
    ar: 'الإصلاح: استبدل الدالة بشرط على البادئة نفسها: `code LIKE \'ABC-%\'` (النمط بيبدأ بحرف ثابت فالفهرس بيشتغل)، أو `code >= \'ABC-\' AND code < \'ABD\'`.',
    en: 'The fix: replace the function with a condition on the prefix itself: `code LIKE \'ABC-%\'` (a pattern with a fixed prefix can use the index), or `code >= \'ABC-\' AND code < \'ABD\'`.'
  },
  solution: "SELECT count(*) FROM parts WHERE code LIKE 'ABC-%';",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var t = c.tags || {};
    if (t.search) return { ok: true, msg: LAB.t('دلوقتي الخطة بحث بالفهرس: النمط بيبدأ بحروف ثابتة، فالمحرّك يقدر ينزل الشجرة للبادئة. نفس السؤال، وطريق مختلف.', 'Now the plan is an index seek: the pattern starts with fixed characters, so the engine can descend to the prefix. Same question, different road.') };
    return { ok: true, msg: LAB.t('لسه مسح كامل. جرّب `code LIKE \'ABC-%\'` أو مقارنة نطاق على البادئة.', 'Still a full scan. Try `code LIKE \'ABC-%\'` or a range comparison on the prefix.') };
  },
  takeaway: {
    ar: 'الفهرس بيشتغل على القيمة نفسها، مش على أي حساب عليها. عشان كده: متغلّفش العمود في دالة، متبدأش النمط بـ%، وطابق النوع الصح. ولو محتاج فعلًا تبحث بتعبير، فهرسه صريحًا (`CREATE INDEX ... ON t(lower(email))`) بدل ما تلوم المحرّك.',
    en: 'An index works on the value itself, not on a computation over it. So: do not wrap the column in a function, do not start a pattern with %, and compare with the right type. If you genuinely need to search by an expression, index the expression explicitly (`CREATE INDEX ... ON t(lower(email))`) instead of blaming the engine.'
  },
  sources: [
    { label: 'SQLite — when indexes cannot be used', url: 'https://sqlite.org/optoverview.html#indexes' },
    { label: 'SQLite — LIKE optimisation', url: 'https://sqlite.org/optoverview.html#like_opt' }
  ]
});
