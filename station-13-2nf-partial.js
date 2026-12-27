/* ---- station-13-2nf-partial.js ----
   المحطة 13: الصورة الطبيعية الثانية (2NF) — الاعتماد الجزئي.
   الدرس: مع مفتاح مركّب، أي عمود بيعتمد على جزء من المفتاح مكانه جدول تاني. */
LAB.define({
  num: 13,
  cat: 'design',
  title: { ar: '2NF: عمود بيعتمد على نص المفتاح', en: '2NF: a column that depends on half the key' },
  subtitle: { ar: 'الاعتماد الجزئي', en: 'partial dependency' },
  card: {
    ar: 'اسم الطالب مكرر مع كل كورس، واسم الكورس مكرر مع كل طالب. الاتنين مش من حقّ جدول التسجيلات.',
    en: 'The student name repeats per course, the course title per student. Neither belongs in the enrolment table.'
  },
  fact: {
    ar: 'لما المفتاح مركّب (طالب، كورس)، العمود اللي بيعتمد على <b>الطالب وحده</b> أو <b>الكورس وحده</b> بيكرّر بياناته مع كل صف. ده الاعتماد الجزئي، وده اللي 2NF بيمنعه.',
    en: 'When the key is composite (student, course), a column depending on <b>the student alone</b> or <b>the course alone</b> repeats its data on every row. That is a partial dependency, and 2NF forbids it.'
  },
  setup: `CREATE TABLE enrollments (
  student_id   INTEGER NOT NULL,
  course_id    INTEGER NOT NULL,
  student_name TEXT NOT NULL,
  course_title TEXT NOT NULL,
  grade        INTEGER,
  PRIMARY KEY (student_id, course_id)
);
INSERT INTO enrollments VALUES
  (1, 10, 'منى',  'SQL',   88),
  (1, 11, 'منى',  'Figma', 75),
  (2, 10, 'علي',  'SQL',   64),
  (3, 11, 'سارة', 'Figma', 91);`,
  query: 'SELECT * FROM enrollments;',
  rows: 4,
  task: {
    ar: 'شوف التكرار: «منى» مكتوبة مرتين، و«SQL» مرتين. افصل جدولين <code>students2</code> و<code>courses2</code> (مفتاح كل واحد رقم)، وجدول <code>grades</code> للتسجيلات، وانقل البيانات، واعرض التسجيلات بالأسماء.',
    en: 'See the repetition: "منى" twice, "SQL" twice. Split out <code>students2</code> and <code>courses2</code> (each keyed by an id) plus a <code>grades</code> table, move the data, and list enrolments by name.'
  },
  hint: {
    ar: 'استخدم `INSERT INTO students2 SELECT DISTINCT student_id, student_name FROM enrollments;` — كلمة DISTINCT هي اللي بتشيل التكرار اللي كان في التصميم القديم.',
    en: 'Use `INSERT INTO students2 SELECT DISTINCT student_id, student_name FROM enrollments;` — the DISTINCT removes the duplication the old design created.'
  },
  solution: "CREATE TABLE students2 (id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nCREATE TABLE courses2  (id INTEGER PRIMARY KEY, title TEXT NOT NULL);\nCREATE TABLE grades (\n  student_id INTEGER NOT NULL REFERENCES students2(id),\n  course_id  INTEGER NOT NULL REFERENCES courses2(id),\n  grade      INTEGER,\n  PRIMARY KEY (student_id, course_id)\n);\nINSERT INTO students2 SELECT DISTINCT student_id, student_name FROM enrollments;\nINSERT INTO courses2  SELECT DISTINCT course_id, course_title FROM enrollments;\nINSERT INTO grades (student_id, course_id, grade) SELECT student_id, course_id, grade FROM enrollments;\nSELECT s.name, c.title, g.grade\nFROM grades g\nJOIN students2 s ON s.id = g.student_id\nJOIN courses2  c ON c.id = g.course_id\nORDER BY s.name, c.title;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var sch = c.session.schema();
    var has = function (n) { return sch.some(function (o) { return o.name === n; }); };
    if (!has('students2') || !has('courses2') || !has('grades')) {
      return { ok: false, msg: LAB.t('ناقص جداول: المطلوب students2 و courses2 و grades.', 'Missing tables: you need students2, courses2 and grades.') };
    }
    var st = sch.filter(function (o) { return o.name === 'students2'; })[0];
    var co = sch.filter(function (o) { return o.name === 'courses2'; })[0];
    var g = sch.filter(function (o) { return o.name === 'grades'; })[0];
    if (st.rows === 3 && co.rows === 2 && g.rows === 4) {
      return { ok: true, msg: LAB.t('تمام: 3 طلبة و2 كورسات و4 تسجيلات. «منى» اتخزّنت مرة واحدة، والربط بالمعرّف.', 'Correct: 3 students, 2 courses, 4 enrolments. "منى" is stored once, joined by id.') };
    }
    return { ok: false, msg: LAB.t('الأعداد: طلبة ' + st.rows + ' (المطلوب 3)، كورسات ' + co.rows + ' (2)، تسجيلات ' + g.rows + ' (4).', 'Counts: students ' + st.rows + ' (need 3), courses ' + co.rows + ' (2), enrolments ' + g.rows + ' (4).') };
  },
  takeaway: {
    ar: 'المفتاح المركّب بيوريك الاعتماد الجزئي فورًا: أي عمود مش بيعتمد على <b>المفتاح كله</b> مكانه جدول تاني. الفايدة مش جمالية: تغيير اسم طالب بقى صف واحد بدل كل تسجيلاته، ومستحيل يبقى عندك اسمين لنفس الطالب.',
    en: 'A composite key exposes partial dependencies immediately: any column that does not depend on <b>the whole key</b> belongs elsewhere. The payoff is not cosmetic: renaming a student is one row instead of all their enrolments, and two different names for one student become impossible.'
  },
  sources: [
    { label: 'Codd — 2NF', url: 'https://dl.acm.org/doi/10.1145/362384.362685' },
    { label: 'SQLite — INSERT ... SELECT', url: 'https://sqlite.org/lang_insert.html' }
  ]
});
