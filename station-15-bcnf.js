/* ---- station-15-bcnf.js ----
   المحطة 15: BCNF — الحالة اللي 3NF بيفشل فيها.
   الدرس: مفاتيح مرشّحة متداخلة، واعتماد على عمود مش مفتاح. */
LAB.define({
  num: 15,
  cat: 'design',
  title: { ar: 'BCNF: لما 3NF مش كفاية', en: 'BCNF: when 3NF is not enough' },
  subtitle: { ar: 'مفاتيح مرشّحة متداخلة', en: 'overlapping candidate keys' },
  card: {
    ar: 'كل مدرّس بيدرّس مادة واحدة، فالمادة بتتكرّر مع كل طالب. الاعتماد هنا على المدرّس مش على المفتاح.',
    en: 'Each teacher teaches one subject, so the subject repeats per student. The dependency is on the teacher, not the key.'
  },
  fact: {
    ar: 'في جدول `teaching(student, subject, teacher)` المفتاحان المرشّحان هما (student, subject) و(student, teacher). القاعدة `teacher → subject` صحيحة، والمدرّس مش مفتاح فائق، فالجَدول في 3NF ومش في BCNF.',
    en: 'In `teaching(student, subject, teacher)` the candidate keys are (student, subject) and (student, teacher). The rule `teacher → subject` holds and teacher is not a superkey, so the table is in 3NF but not BCNF.'
  },
  setup: `CREATE TABLE teaching (
  student TEXT NOT NULL,
  subject TEXT NOT NULL,
  teacher TEXT NOT NULL,
  PRIMARY KEY (student, subject)
);
INSERT INTO teaching VALUES
  ('منى','SQL','أ.خالد'),
  ('علي','SQL','أ.خالد'),
  ('سارة','Figma','أ.هند'),
  ('عمر','Figma','أ.هند'),
  ('منى','Figma','أ.هند');`,
  query: 'SELECT * FROM teaching;',
  rows: 4,
  task: {
    ar: 'شوف: «SQL» متكرّرة مع كل طالب في نفس المدرّس. لو أ.خالد غيّر مادّته، لازم تعدّل صفوف كتير وتقدر تخلق تناقض. حلّل الجدول إلى <code>teacher_subject(teacher, subject)</code> و<code>student_teacher(student, teacher)</code>، ثم أعد بناء نفس المعلومة بربط الجدولين.',
    en: 'Notice: "SQL" repeats for every student of the same teacher. If that teacher switches subject, you edit many rows and can create a contradiction. Decompose into <code>teacher_subject(teacher, subject)</code> and <code>student_teacher(student, teacher)</code>, then rebuild the same information by joining them.'
  },
  hint: {
    ar: 'الجدولان مع بعض بيحافظوا على المعلومة: أي (طالب، مادة) بتتوصّل عبر المدرّس. والنتيجة النهائية لازم تكون 5 صفوف زي الأصل بالظبط.',
    en: 'The two tables together preserve the information: any (student, subject) pair is reached through the teacher. The final result must be exactly 5 rows, like the original.'
  },
  solution: "CREATE TABLE teacher_subject (\n  teacher TEXT PRIMARY KEY,\n  subject TEXT NOT NULL\n);\nCREATE TABLE student_teacher (\n  student TEXT NOT NULL,\n  teacher TEXT NOT NULL,\n  PRIMARY KEY (student, teacher)\n);\nINSERT INTO teacher_subject (teacher, subject)\n  SELECT DISTINCT teacher, subject FROM teaching;\nINSERT INTO student_teacher (student, teacher)\n  SELECT student, teacher FROM teaching;\nSELECT st.student, ts.subject, st.teacher\nFROM student_teacher st\nJOIN teacher_subject ts ON ts.teacher = st.teacher\nORDER BY st.student, ts.subject;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var sch = c.session.schema();
    var ts = sch.filter(function (o) { return o.name === 'teacher_subject'; })[0];
    var st = sch.filter(function (o) { return o.name === 'student_teacher'; })[0];
    if (!ts || !st) return { ok: false, msg: LAB.t('محتاج جدولين: teacher_subject و student_teacher.', 'Need two tables: teacher_subject and student_teacher.') };
    if (ts.rows === 2 && st.rows === 5) return { ok: true, msg: LAB.t('صح: مدرّسان في جدول المواد، و5 ارتباطات في جدول الطلبة. المادة بقت مخزّنة مرة واحدة لكل مدرّس.', 'Correct: two teachers in the subject table, five links in the student table. Each subject is now stored once per teacher.') };
    return { ok: false, msg: LAB.t('الأعداد: teacher_subject=' + ts.rows + ' (المطلوب 2)، student_teacher=' + st.rows + ' (5).', 'Counts: teacher_subject=' + ts.rows + ' (need 2), student_teacher=' + st.rows + ' (5).') };
  },
  takeaway: {
    ar: '3NF بيقول «مفيش اعتماد متعدّد على مفتاح»، لكنه بيسمح باعتماد على عمود غير مفتاح لو ده العمود جزء من مفتاح مرشّح تاني. BCNF بيشترط إن كل محدِّد (determinant) يبقى مفتاحًا مرشّحًا. في التطبيق: لو عندك جدولين مرشّحين متداخلين، افصل الاعتماد في جدول صغير مستقل.',
    en: '3NF says "no transitive dependency on the key", but it allows a dependency on a non-key column when that column is part of another candidate key. BCNF requires every determinant to be a candidate key. In practice: when two candidate keys overlap, move the dependency into its own small table.'
  },
  sources: [
    { label: 'Codd — BCNF / Boyce–Codd', url: 'https://dl.acm.org/doi/10.1145/362384.362685' },
    { label: 'Elmasri & Navathe — BCNF decomposition', url: 'https://www.pearson.com/store/p/fundamentals-of-database-systems/P100000857483' }
  ]
});
