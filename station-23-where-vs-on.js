/* ---- station-23-where-vs-on.js ----
   المحطة 23: الفلتر في WHERE ولا في ON؟ (في LEFT JOIN)
   الدرس: شرط في WHERE بيحوّل LEFT JOIN لـINNER من غير ما تحس. */
LAB.define({
  num: 23,
  cat: 'query',
  title: { ar: 'WHERE مقابل ON في LEFT JOIN', en: 'WHERE vs ON in a LEFT JOIN' },
  subtitle: { ar: 'الغلطة الكلاسيكية', en: 'the classic mistake' },
  card: {
    ar: 'نفس الشرط في مكانين: في ON بيسيب كل العملاء، وفي WHERE بيحوّل الاستعلام لـINNER.',
    en: 'The same condition in two places: in ON it keeps every customer, in WHERE it turns the query into an INNER join.'
  },
  fact: {
    ar: 'في `LEFT JOIN`، شرط `ON` بيحدّد <b>إيه اللي يتطابق</b> بس؛ الصفوف اللي مالهاش تطابق بتفضل موجودة بـNULL. أما شرط في `WHERE` فبيتطبّق <b>بعد</b> الربط، فبيرمي صفوف الـNULL دي — وده بيرجّعك لسلوك INNER.',
    en: 'In a `LEFT JOIN`, an `ON` condition only decides <b>what matches</b>; unmatched rows survive with NULLs. A `WHERE` condition is applied <b>after</b> the join, so it throws those NULL rows away — which silently gives you INNER behaviour.'
  },
  setup: `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, total REAL NOT NULL);
INSERT INTO customers (id,name) VALUES (1,'منى'),(2,'علي'),(3,'سارة');
INSERT INTO orders (id,customer_id,total) VALUES
  (1,1,120.0),(2,1,40.0),(3,2,300.0);`,
  query: 'SELECT c.name, o.id, o.total\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id AND o.total > 100;',
  rows: 4,
  task: {
    ar: 'الاستعلام الحالي بيحط الشرط في <code>ON</code>: يرجّع 3 صفوف (منى بطلب 120، علي بطلب 300، وسارة بلا طلبات). انقل نفس الشرط إلى <code>WHERE</code> وشوف النتيجة: صف واحد بس. المطلوب في الآخر: ترجّع <b>كل العملاء</b> مع الطلبات الكبيرة بس (3 صفوف).',
    en: 'The current query puts the condition in <code>ON</code>: 3 rows (منى with 120, علي with 300, سارة with nothing). Move the same condition into <code>WHERE</code> and look: a single row. The target: return <b>every customer</b> with only the large orders (3 rows).'
  },
  hint: {
    ar: 'الشكل الصح: `LEFT JOIN orders o ON o.customer_id = c.id AND o.total > 100`. لو حطيت `WHERE o.total > 100`، صفوف العملاء اللي مالهاش طلبات كبيرة (total = NULL) هتتشال.',
    en: 'The right shape: `LEFT JOIN orders o ON o.customer_id = c.id AND o.total > 100`. With `WHERE o.total > 100`, the customers whose large-order side is NULL get removed.'
  },
  solution: 'SELECT c.name, o.id, o.total\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id AND o.total > 100\nORDER BY c.name;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (c.set.values.length === 3) return { ok: true, msg: LAB.t('تمام: 3 صفوف — كل العملاء موجودين، والطلبات الصغيرة مش ظاهرة لكن أصحابها لسه موجودين.', 'Correct: 3 rows — every customer is present; small orders are hidden but their owners remain.') };
    if (c.set.values.length === 1) return { ok: false, msg: LAB.t('ده شرط WHERE: بيرمي العملاء اللي مالهاش طلبات كبيرة. رجّعه في ON.', 'That is a WHERE condition: it discards customers with no large order. Put it back in ON.') };
    return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 3.', 'Returned ' + c.set.values.length + ' rows. Expected 3.') };
  },
  takeaway: {
    ar: 'القاعدة: شروط الطرف الثاني في LEFT JOIN مكانها `ON`. أي شرط على عمود من الطرف الثاني في `WHERE` بيلغي الـLEFT بصمت. لو عايز تستبعد الصفوف اللي مالهاش تطابق، اكتبها صريحة: `WHERE o.id IS NULL`.',
    en: 'The rule: conditions on the right side of a LEFT JOIN belong in `ON`. Any `WHERE` condition on a right-side column silently cancels the LEFT. If you want to keep only the unmatched rows, say so explicitly: `WHERE o.id IS NULL`.'
  },
  sources: [
    { label: 'SQLite — LEFT JOIN and ON', url: 'https://sqlite.org/lang_select.html#from' },
    { label: 'PostgreSQL docs — join conditions vs WHERE', url: 'https://www.postgresql.org/docs/current/queries-table-expressions.html' }
  ]
});
