/* ---- station-35-recursive-cte.js ----
   المحطة 35: CTE متكرّرة — الشجرة كلها بقراءة واحدة.
   الدرس: الاتصال الذاتي بيجيب مستوى واحد. المتكرّرة بتنزل لآخر الشجرة. */
LAB.define({
  num: 35,
  cat: 'query',
  title: { ar: 'CTE متكرّرة: مستويات الشجرة كلها', en: 'Recursive CTE: every level of the tree' },
  subtitle: { ar: 'WITH RECURSIVE', en: 'WITH RECURSIVE' },
  card: {
    ar: 'شجرة إدارة من 4 مستويات. الربط الذاتي بيجيب مستوى واحد، والمتكرّرة بتنزل كلها وتعدّ العمق.',
    en: 'A four-level management tree. A self join gets one level; a recursive CTE walks them all and counts the depth.'
  },
  fact: {
    ar: '`WITH RECURSIVE` بيشتغل على مرحلتين: حالة البداية (الجذر)، ثم خطوة بتتكرّر وبتضيف صفوفًا جديدة لحد ما مايبقاش فيه جديد. ده اللي بيخلي التسلسلات الهرمية والمواعيد المتكرّرة ممكنة في استعلام واحد.',
    en: '`WITH RECURSIVE` works in two parts: the anchor (the root), then a repeated step that adds new rows until nothing new appears. That is what makes hierarchies and recurring schedules possible in a single query.'
  },
  setup: `CREATE TABLE employees (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  manager_id INTEGER REFERENCES employees(id)
);
INSERT INTO employees (id,name,manager_id) VALUES
  (1,'هدى', NULL),
  (2,'منى', 1),
  (3,'علي', 1),
  (4,'سارة',2),
  (5,'عمر', 2),
  (6,'ندى', 3),
  (7,'طارق',4);`,
  query: 'SELECT id, name, manager_id FROM employees;',
  rows: 4,
  task: {
    ar: 'اكتب CTE متكرّرة تبدأ من هدى (المدير الأعلى) وتنزل لكل مرؤوسيها، وترجّع <b>7 صفوف</b> فيها: الاسم، واسم المدير، والعمق (هدى = 0)، والمسار الكامل (مثل <code>هدى › منى › سارة › طارق</code>).',
    en: 'Write a recursive CTE starting from هدى (the top) and walking down to every report, returning <b>7 rows</b> with: name, manager name, depth (هدى = 0) and the full path (like <code>هدى › منى › سارة › طارق</code>).'
  },
  hint: {
    ar: 'الحالة الأولى: `SELECT id, name, manager_id, 0 AS depth, name AS path FROM employees WHERE manager_id IS NULL`. الخطوة: `JOIN employees e ON e.manager_id = t.id` مع `depth+1` و`t.path || \' › \' || e.name`.',
    en: 'Anchor: `SELECT id, name, manager_id, 0 AS depth, name AS path FROM employees WHERE manager_id IS NULL`. Step: `JOIN employees e ON e.manager_id = t.id` with `depth+1` and `t.path || \' › \' || e.name`.'
  },
  solution: "WITH RECURSIVE tree(id, name, manager_id, depth, path) AS (\n  SELECT id, name, manager_id, 0, name FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.id, e.name, e.manager_id, t.depth + 1, t.path || ' › ' || e.name\n  FROM employees e JOIN tree t ON e.manager_id = t.id\n)\nSELECT name, manager_id, depth, path\nFROM tree\nORDER BY depth, name;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (c.set.values.length !== 7) return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 7 موظفين.', 'Returned ' + c.set.values.length + ' rows. Expected 7 employees.') };
    var maxDepth = Math.max.apply(null, c.set.values.map(function (r) { return Number(r[2]); }));
    if (maxDepth === 3) return { ok: true, msg: LAB.t('تمام: 7 صفوف، وأقصى عمق 3 (هدى › منى › سارة › طارق). قراءة واحدة بدل 4 استعلامات.', 'Correct: 7 rows, maximum depth 3 (هدى › منى › سارة › طارق). One read instead of four queries.') };
    return { ok: false, msg: LAB.t('أقصى عمق ظهر ' + maxDepth + '. المطلوب 3.', 'Maximum depth came out ' + maxDepth + '. Expected 3.') };
  },
  takeaway: {
    ar: 'الشجرة مش مستوى واحد: أي تقرير بيربط الموظف بمديره بيجيب الأب المباشر بس. الـCTE المتكرّرة بتجيب كل المستويات، وبتديك العمق والمسار. نفس النمط بيستخدم في تقويم (توليد تواريخ) وفي فحص دورات (لو المسار رجع لنفسه يبقى فيه حلقة).',
    en: 'A tree is not one level: any query joining employee to manager gets the direct parent only. A recursive CTE gets every level, plus depth and path. The same pattern builds calendars (generating dates) and detects cycles (a path that returns to its own start).'
  },
  sources: [
    { label: 'SQLite — recursive CTEs', url: 'https://sqlite.org/lang_with.html#recursivecte' },
    { label: 'SQLite — LIMIT and cycle protection', url: 'https://sqlite.org/lang_with.html' }
  ]
});
