/* ---- station-04-composite-key.js ----
   المحطة 4: المفتاح المركّب.
   الدرس: الهوية أحيانًا مش في عمود واحد: الطالب لوحده مش تسجيل، والكورس لوحده مش تسجيل. */
LAB.define({
  num: 4,
  cat: 'relational',
  title: { ar: 'المفتاح المركّب: الهوية من عمودين', en: 'Composite key: identity from two columns' },
  subtitle: { ar: 'جدول الوصل', en: 'the junction table' },
  card: {
    ar: 'تسجيل طالب في كورس: التكرار ممنوع على (الطالب، الكورس) مش على أي واحد لوحده.',
    en: 'A course enrolment: duplicates are banned on (student, course), not on either alone.'
  },
  fact: {
    ar: 'المفتاح المركّب `PRIMARY KEY (student_id, course_id)` بيمنع تسجيل نفس الطالب في نفس الكورس مرتين، وبيسمح للطالب نفسه يتسجّل في كورسات تانية وللكورس نفسه يستقبل طلبة تانيين.',
    en: 'A composite `PRIMARY KEY (student_id, course_id)` blocks the same student taking the same course twice, while still allowing that student other courses and that course other students.'
  },
  setup: `CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE courses  (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
CREATE TABLE enrollments (
  student_id INTEGER NOT NULL REFERENCES students(id),
  course_id  INTEGER NOT NULL REFERENCES courses(id),
  grade      INTEGER,
  PRIMARY KEY (student_id, course_id)
);
INSERT INTO students (id,name) VALUES (1,'منى'),(2,'علي'),(3,'سارة');
INSERT INTO courses  (id,title) VALUES (10,'SQL'),(11,'Figma');
INSERT INTO enrollments (student_id,course_id,grade) VALUES
  (1,10,88),(1,11,75),(2,10,64),(3,11,91);`,
  query: 'SELECT s.name, c.title, e.grade\nFROM enrollments e\nJOIN students s ON s.id = e.student_id\nJOIN courses  c ON c.id = e.course_id\nORDER BY s.name, c.title;',
  rows: 4,
  task: {
    ar: 'شغّل القائمة (4 تسجيلات). جرّب تسجيل منى في SQL مرة تانية بنفس المفتاح — المحرّك هيرفض ويسمّي <b>العمودين</b>. وبعدين سجّل منى في كورس تالت (id 12) لو أضفته، وشوف إن ده مسموح.',
    en: 'Run the list (4 enrolments). Try enrolling Mona in SQL again with the same key — the engine refuses and names <b>both columns</b>. Then enrol her in a third course (id 12) and see that it is allowed.'
  },
  hint: {
    ar: 'الرفض بيقول: `UNIQUE constraint failed: enrollments.student_id, enrollments.course_id` — الاتنين مع بعض هو المفتاح.',
    en: 'The refusal reads `UNIQUE constraint failed: enrollments.student_id, enrollments.course_id` — the pair together is the key.'
  },
  solution: 'INSERT INTO enrollments (student_id, course_id, grade) VALUES (1, 10, 90);',
  expectError: true,
  check: function (c) {
    if (c.error && /UNIQUE constraint failed: enrollments\.student_id, enrollments\.course_id/.test(c.error)) {
      return { ok: true, msg: LAB.t('المفتاح المركّب اشتغل: رفض (1,10) مكرر وسمّى العمودين.', 'The composite key fired: it refused a duplicate (1,10) and named both columns.') };
    }
    if (c.error) return { ok: false, msg: LAB.t('خطأ تاني: ' + LAB.h.esc(c.error), 'Different error: ' + LAB.h.esc(c.error)) };
    return { ok: false, msg: LAB.t('جرّب تسجيل (1,10) تاني عشان تشوف رفض المفتاح المركّب.', 'Try enrolling (1,10) again to see the composite key refuse it.') };
  },
  takeaway: {
    ar: 'في علاقة متعدد-لمتعدد، المفتاح الطبيعي هو <b>الزوج</b>، مش رقم تسجيل منفصل. ولو ضفت رقم تسجيل كبديل، لازم تحافظ على قيد UNIQUE على الزوج كمان، وإلا تقدر تسجّل نفس الطالب مرتين وتفتكر إنك حميت الجدول.',
    en: 'In a many-to-many relationship the natural key is the <b>pair</b>, not a separate enrolment id. If you add a surrogate id, you still need a UNIQUE constraint on the pair, or the same student can enrol twice while you think the table is protected.'
  },
  sources: [
    { label: 'SQLite — composite primary keys', url: 'https://sqlite.org/lang_createtable.html' },
    { label: 'Elmasri & Navathe — relationship sets', url: 'https://www.pearson.com/store/p/fundamentals-of-database-systems/P100000857483' }
  ]
});
