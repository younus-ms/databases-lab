/* ---- station-18-er-to-ddl.js ----
   المحطة 18: من مخطّط ER إلى DDL.
   الدرس: علاقة متعدد-لمتعدد في الرسم بتبقى جدولًا وسيطًا بمفتاح مركّب في قاعدة البيانات. */
LAB.define({
  num: 18,
  cat: 'design',
  title: { ar: 'ER: من الرسم إلى جداول', en: 'ER: from the diagram to tables' },
  subtitle: { ar: 'علاقة M:N', en: 'a many-to-many relationship' },
  card: {
    ar: 'مدرّس ← يدرّس ← كورس: علاقة متعدد-لمتعدد. اكتب الـDDL اللي بيحقّقها واختبره.',
    en: 'Teacher — teaches — course: many-to-many. Write the DDL that implements it and test it.'
  },
  fact: {
    ar: 'كل علاقة متعدد-لمتعدد في مخطّط ER بتحتاج جدولًا ثالثًا، مفتاحه المركّب من مفتاحي الطرفين، ومفتاحان أجنبيان يرجعان للطرفين. من غير الجدول ده، العلاقة مش قابلة للتخزين.',
    en: 'Every many-to-many relationship in an ER diagram needs a third table whose key is the pair of both sides\' keys, with foreign keys back to each side. Without that table the relationship cannot be stored.'
  },
  setup: `-- الطرفان موجودان بالفعل:
CREATE TABLE teachers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE courses  (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
INSERT INTO teachers (id,name) VALUES (1,'أ.خالد'),(2,'أ.هند');
INSERT INTO courses  (id,title) VALUES (10,'SQL'),(11,'Figma');`,
  query: 'SELECT t.name AS teacher, c.title AS course\nFROM teachers t CROSS JOIN courses c;',
  rows: 3,
  task: {
    ar: 'أنشئ جدول العلاقة <code>teaches</code> بمفتاح مركّب <code>(teacher_id, course_id)</code> ومفتاحين أجنبيين، واملأه بحيث أ.خالد يدرّس SQL، وأ.هند تدرّس Figma وSQL، ثم اعرض العلاقة بأسماء مفهومة.',
    en: 'Create the relationship table <code>teaches</code> with the composite key <code>(teacher_id, course_id)</code> and two foreign keys, fill it so that خالد teaches SQL and هند teaches Figma and SQL, then list the relationship with readable names.'
  },
  hint: {
    ar: 'الشكل: `CREATE TABLE teaches (teacher_id INTEGER NOT NULL REFERENCES teachers(id), course_id INTEGER NOT NULL REFERENCES courses(id), PRIMARY KEY (teacher_id, course_id));` — وبعدها `INSERT` بـ3 صفوف.',
    en: 'Shape: `CREATE TABLE teaches (teacher_id INTEGER NOT NULL REFERENCES teachers(id), course_id INTEGER NOT NULL REFERENCES courses(id), PRIMARY KEY (teacher_id, course_id));` then insert 3 rows.'
  },
  solution: "CREATE TABLE teaches (\n  teacher_id INTEGER NOT NULL REFERENCES teachers(id),\n  course_id  INTEGER NOT NULL REFERENCES courses(id),\n  PRIMARY KEY (teacher_id, course_id)\n);\nINSERT INTO teaches (teacher_id, course_id) VALUES (1,10),(2,10),(2,11);\nSELECT t.name AS teacher, c.title AS course\nFROM teaches x\nJOIN teachers t ON t.id = x.teacher_id\nJOIN courses  c ON c.id = x.course_id\nORDER BY t.name, c.title;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var sch = c.session.schema();
    var t = sch.filter(function (o) { return o.name === 'teaches'; })[0];
    if (!t) return { ok: false, msg: LAB.t('لسه مفيش جدول teaches.', 'No teaches table yet.') };
    var pkCols = t.cols.filter(function (x) { return x.pk; }).map(function (x) { return x.name; });
    if (pkCols.length !== 2) return { ok: false, msg: LAB.t('المفتاح لازم يكون مركّبًا من العمودين معًا (PRIMARY KEY (teacher_id, course_id)).', 'The key must be the pair together (PRIMARY KEY (teacher_id, course_id)).') };
    if (t.rows === 3) return { ok: true, msg: LAB.t('تمام: جدول علاقة بمفتاح مركّب و3 ارتباطات. لو حاولت تسجّل نفس المدرّس مع نفس الكورس مرتين، المفتاح هيرفض.', 'Correct: a relationship table with a composite key and 3 links. Repeating the same teacher-course pair is refused by the key.') };
    return { ok: false, msg: LAB.t('teaches فيه ' + t.rows + ' صف. المطلوب 3 ارتباطات.', 'teaches has ' + t.rows + ' rows. Expected 3 links.') };
  },
  takeaway: {
    ar: 'الرسم مش ديكور: كل شكل في مخطّط ER له ترجمة محدّدة. المستطيل جدول، والمعيّن جدول (لو متعدد-لمتعدد)، والخط الواحد مفتاح أجنبي. لو العلاقة في الرسم مالهاش مكان في الجداول، يبقى الرسم بيوعد بحاجة قاعدة البيانات مش قادرة تخزّنها.',
    en: 'A diagram is not decoration: every shape in an ER model has a fixed translation. A rectangle is a table, a diamond is a table (if many-to-many), a line is a foreign key. If a relationship on the diagram has nowhere to live in the tables, the diagram promises something the database cannot store.'
  },
  sources: [
    { label: 'Chen — The Entity-Relationship Model (1976)', url: 'https://dl.acm.org/doi/10.1145/320434.320440' },
    { label: 'SQLite — composite primary keys and foreign keys', url: 'https://sqlite.org/foreignkeys.html' }
  ]
});
