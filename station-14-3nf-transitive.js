/* ---- station-14-3nf-transitive.js ----
   المحطة 14: الصورة الطبيعية الثالثة (3NF) — الاعتماد المتعدّي.
   الدرس: dept_name بيعتمد على dept_id اللي بيعتمد على المفتاح: سلسلة لازم تتقطع. */
LAB.define({
  num: 14,
  cat: 'design',
  title: { ar: '3NF: اسم القسم بيعتمد على حاجة تانية', en: '3NF: the department name depends on something else' },
  subtitle: { ar: 'الاعتماد المتعدّي', en: 'transitive dependency' },
  card: {
    ar: 'غيّر اسم القسم في صف واحد وشوف البيانات تتناقض. الحل: جدول أقسام مستقل.',
    en: 'Rename the department on one row and watch the data contradict itself. Fix: a separate departments table.'
  },
  fact: {
    ar: 'الاعتماد المتعدّي: `id → dept_id → dept_name`. الاسم مش بيعتمد على الموظف، بيعتمد على قسمه. وده بيخلي نفس الاسم متكرّر وقابل للتناقض مع نفسه.',
    en: 'A transitive dependency: `id → dept_id → dept_name`. The name does not depend on the employee, it depends on their department. That duplicates the name and lets it contradict itself.'
  },
  setup: `CREATE TABLE employees (
  id        INTEGER PRIMARY KEY,
  name      TEXT NOT NULL,
  dept_id   INTEGER NOT NULL,
  dept_name TEXT NOT NULL
);
INSERT INTO employees (id, name, dept_id, dept_name) VALUES
  (1, 'منى',  10, 'تقنية'),
  (2, 'علي',  10, 'تقنية'),
  (3, 'سارة', 20, 'مالية'),
  (4, 'هدى',  20, 'مالية');`,
  query: 'SELECT * FROM employees;',
  rows: 4,
  task: {
    ar: 'جرّب أول حاجة: <code>UPDATE employees SET dept_name=\'تقنية المعلومات\' WHERE id=1;</code> — قسم واحد بقى له اسمين. بعدين أصلح التصميم: جدول <code>departments</code>، وانقل الأسماء، وامسح العمود المكرّر من <code>employees</code>، واعرض الموظفين بأسماء أقسامهم.',
    en: 'First try <code>UPDATE employees SET dept_name=\'تقنية المعلومات\' WHERE id=1;</code> — one department now has two names. Then fix the design: a <code>departments</code> table, move the names, drop the duplicated column from <code>employees</code>, and list employees with their department names.'
  },
  hint: {
    ar: 'الخطوات: `CREATE TABLE departments`، `INSERT ... SELECT DISTINCT dept_id, dept_name`، ثم `ALTER TABLE employees DROP COLUMN dept_name;` (مدعوم في SQLite 3.35+)، وأخيرًا ربط بـJOIN.',
    en: 'Steps: `CREATE TABLE departments`, `INSERT ... SELECT DISTINCT dept_id, dept_name`, then `ALTER TABLE employees DROP COLUMN dept_name;` (supported in SQLite 3.35+), and finally a JOIN.'
  },
  solution: "CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nINSERT INTO departments (id, name) SELECT DISTINCT dept_id, dept_name FROM employees;\nALTER TABLE employees DROP COLUMN dept_name;\nSELECT e.name, d.name AS dept\nFROM employees e JOIN departments d ON d.id = e.dept_id\nORDER BY e.name;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var sch = c.session.schema();
    var dep = sch.filter(function (o) { return o.name === 'departments'; })[0];
    var emp = sch.filter(function (o) { return o.name === 'employees'; })[0];
    if (!dep) return { ok: false, msg: LAB.t('لسه مفيش جدول departments.', 'No departments table yet.') };
    var stillHas = emp && emp.cols.some(function (x) { return x.name === 'dept_name'; });
    if (stillHas) return { ok: false, msg: LAB.t('جدول departments موجود، لكن employees لسه فيه dept_name — ده اللي بيخلي الاسم يتكرّر.', 'departments exists, but employees still has dept_name — that is what keeps duplicating the name.') };
    if (dep.rows === 2) return { ok: true, msg: LAB.t('تمام: قسمان فقط، والاسم موجود في مكان واحد. تغيير اسم قسم بقى صف واحد.', 'Correct: two departments, the name stored once. Renaming a department is now one row.') };
    return { ok: false, msg: LAB.t('departments فيه ' + dep.rows + ' صف. المطلوب 2 (تقنية ومالية).', 'departments has ' + dep.rows + ' rows. Expected 2.') };
  },
  takeaway: {
    ar: 'لو تقدر توصل لقيمة بسلسلة اعتمادات (موظف ← قسم ← اسم القسم)، يبقى فيه تكرار مستخبّي. القطع بيحصل بجدول للكيان اللي في النص. وبعد كده، تحديث اسم القسم بيحصل في مكان واحد، ومستحيل تلاقي قسمين بنفس الرقم وأسماء مختلفة.',
    en: 'If you can reach a value through a chain of dependencies (employee → department → department name), there is hidden duplication. Break it with a table for the entity in the middle. Afterwards a rename happens in one place, and two names for one department id become impossible.'
  },
  sources: [
    { label: 'Codd — 3NF', url: 'https://dl.acm.org/doi/10.1145/362384.362685' },
    { label: 'SQLite — ALTER TABLE DROP COLUMN', url: 'https://sqlite.org/lang_altertable.html' }
  ]
});
