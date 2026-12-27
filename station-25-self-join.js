/* ---- station-25-self-join.js ----
   المحطة 25: الربط الذاتي — الشجرة الإدارية.
   الدرس: جدول واحد بيتقرأ مرتين بأسماء مختلفة عشان تربط الموظف بمديره. */
LAB.define({
  num: 25,
  cat: 'query',
  title: { ar: 'الربط الذاتي: مين مدير مين؟', en: 'Self join: who reports to whom?' },
  subtitle: { ar: 'جدول واحد، دورين', en: 'one table, two roles' },
  card: {
    ar: 'كل موظف عنده manager_id بيرجّع لنفس الجدول. المدير الأعلى مالوش مدير.',
    en: 'Each employee has a manager_id pointing back into the same table. The top boss has none.'
  },
  fact: {
    ar: 'الربط الذاتي مش نوع خاص من JOIN: هو نفس الجدول بأسماء مستعارة مختلفة (`e` للموظف و`m` للمدير). والصف اللي مديره NULL لازم LEFT JOIN، وإلا المدير الأعلى هيختفي من التقرير.',
    en: 'A self join is not a special JOIN type: it is the same table under two aliases (`e` for the employee, `m` for the manager). The row with a NULL manager needs a LEFT JOIN, or the top boss disappears from the report.'
  },
  setup: `CREATE TABLE employees (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  manager_id INTEGER REFERENCES employees(id),
  salary     INTEGER NOT NULL
);
INSERT INTO employees (id,name,manager_id,salary) VALUES
  (1,'هدى',   NULL, 40000),
  (2,'منى',   1,    22000),
  (3,'علي',   1,    20000),
  (4,'سارة',  2,    14000),
  (5,'عمر',   2,    13000),
  (6,'ندى',   3,    12000);`,
  query: 'SELECT e.name AS employee, m.name AS manager\nFROM employees e\nJOIN employees m ON m.id = e.manager_id\nORDER BY e.name;',
  rows: 4,
  task: {
    ar: 'الاستعلام الحالي بيرجّع 5 صفوف (كل الموظفين إلا هدى، لأن مديرها NULL). عدّله بحيث يرجّع <b>6 صفوف</b>، وفيها هدى بمدير NULL، مع عمود ثالث: فرق الراتب بين الموظف ومديره (<code>m.salary - e.salary</code>).',
    en: 'The current query returns 5 rows (everyone except هدى, whose manager is NULL). Change it to return <b>6 rows</b> including هدى with a NULL manager, plus a third column: the salary gap to the manager (<code>m.salary - e.salary</code>).'
  },
  hint: {
    ar: '`LEFT JOIN employees m ON m.id = e.manager_id` — الصف اللي مالوش تطابق بيطلع بأعمدة المدير NULL، وده صح للتقرير.',
    en: '`LEFT JOIN employees m ON m.id = e.manager_id` — the unmatched row comes out with NULL manager columns, which is right for the report.'
  },
  solution: 'SELECT e.name AS employee, m.name AS manager, (m.salary - e.salary) AS gap\nFROM employees e\nLEFT JOIN employees m ON m.id = e.manager_id\nORDER BY e.name;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    if (c.set.columns.length < 3) return { ok: false, msg: LAB.t('المطلوب 3 أعمدة: الموظف، المدير، فرق الراتب.', 'Three columns: employee, manager, salary gap.') };
    if (c.set.values.length !== 6) return { ok: false, msg: LAB.t('رجّع ' + c.set.values.length + ' صف. المطلوب 6.', 'Returned ' + c.set.values.length + ' rows. Expected 6.') };
    var boss = c.set.values.filter(function (r) { return r[0] === 'هدى'; })[0];
    if (boss && boss[1] === null) return { ok: true, msg: LAB.t('تمام: 6 صفوف، وهدى بمدير NULL وفرق راتب NULL. جرّب تضيف عمود مستوى: `(SELECT count(*) FROM employees x WHERE x.manager_id = e.id)` — كده تبدأ تشوف الشجرة.', 'Correct: 6 rows, هدى with NULL manager and NULL gap. Try adding a direct-reports count: `(SELECT count(*) FROM employees x WHERE x.manager_id = e.id)`.') };
    return { ok: false, msg: LAB.t('هدى مش ظاهرة بمدير NULL.', 'هدى is not showing with a NULL manager.') };
  },
  takeaway: {
    ar: 'التسلسل الهرمي بيتخزّن في جدول واحد بمفتاح أجنبي بيشير لنفسه. أي مستوى تاني محتاج قراءة إضافية (أو CTE متكرّرة، في محطة لاحقة). والقاعدة: المدير الأعلى دايمًا صف بـNULL — لو استخدمت JOIN عادي هتخسره.',
    en: 'A hierarchy lives in one table with a self-referencing foreign key. Each extra level needs another read (or a recursive CTE, later). And the rule: the top of the tree always has a NULL parent — an inner JOIN loses it.'
  },
  sources: [
    { label: 'SQLite — self join with aliases', url: 'https://sqlite.org/lang_select.html#from' },
    { label: 'SQLite — recursive CTEs (hierarchies)', url: 'https://sqlite.org/lang_with.html' }
  ]
});
