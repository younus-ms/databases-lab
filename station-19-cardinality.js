/* ---- station-19-cardinality.js ----
   المحطة 19: التعدّد (cardinality) بالأرقام.
   الدرس: 1:1 و1:N وM:N مش أسماء، دول أعداد بتتحقق من البيانات. */
LAB.define({
  num: 19,
  cat: 'design',
  title: { ar: 'التعدّد: 1:1 و1:N وM:N بأرقام حقيقية', en: 'Cardinality: 1:1, 1:N and M:N as real numbers' },
  subtitle: { ar: 'ستة أعداد تحسم العلاقة', en: 'six numbers settle it' },
  card: {
    ar: 'جواز سفر، طلبات، وتسجيل كورسات في نفس القاعدة. اكتب ستة أعداد تثبت نوع كل علاقة.',
    en: 'Passports, orders and enrolments in one database. Write six numbers that prove each relationship type.'
  },
  fact: {
    ar: 'التعدّد بيتقاس بالاتجاهين: أقصى عدد أبناء لكل أب، وأقصى عدد آباء لكل ابن. (1،1) علاقة واحد-لواحد، (N،1) واحد-لمتعدد، (N،N) متعدد-لمتعدد. الرقم اللي بتكتبه في الرسم لازم يكون له مقابل في البيانات.',
    en: 'Cardinality is measured in both directions: the most children per parent, and the most parents per child. (1,1) is one-to-one, (N,1) is one-to-many, (N,N) is many-to-many. The number you draw on the diagram must have a counterpart in the data.'
  },
  setup: `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE passports (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL UNIQUE REFERENCES users(id));
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id));
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
CREATE TABLE enrol (student_id INTEGER NOT NULL REFERENCES students(id), course_id INTEGER NOT NULL REFERENCES courses(id), PRIMARY KEY (student_id, course_id));
INSERT INTO users (id,name) VALUES (1,'منى'),(2,'علي'),(3,'سارة');
INSERT INTO passports (id,user_id) VALUES (100,1),(101,2),(102,3);
INSERT INTO customers (id,name) VALUES (1,'شركة أ'),(2,'شركة ب');
INSERT INTO orders (id,customer_id) VALUES (1,1),(2,1),(3,1),(4,2);
INSERT INTO students (id,name) VALUES (1,'منى'),(2,'علي'),(3,'سارة');
INSERT INTO courses (id,title) VALUES (10,'SQL'),(11,'Figma'),(12,'Python');
INSERT INTO enrol (student_id,course_id) VALUES (1,10),(1,11),(2,10),(2,12),(3,10);`,
  query: 'SELECT count(*) AS users FROM users;',
  rows: 4,
  task: {
    ar: 'اكتب استعلامًا واحدًا يرجّع ستة أعداد بالترتيب: أقصى عدد جوازات لمستخدم، أقصى عدد مستخدمين لجواز، أقصى عدد طلبات لعميل، أقصى عدد عملاء للطلب، أقصى عدد كورسات لطالب، أقصى عدد طلبة للكورس.',
    en: 'Write one query returning six numbers in order: max passports per user, max users per passport, max orders per customer, max customers per order, max courses per student, max students per course.'
  },
  hint: {
    ar: 'كل رقم = `(SELECT max(n) FROM (SELECT key, count(*) n FROM child GROUP BY key))`. الأعمدة الستة تُكتب كـ subqueries في قائمة SELECT.',
    en: 'Each number = `(SELECT max(n) FROM (SELECT key, count(*) n FROM child GROUP BY key))`. The six columns go in the SELECT list as scalar subqueries.'
  },
  solution: "SELECT\n (SELECT max(n) FROM (SELECT user_id, count(*) n FROM passports GROUP BY user_id)) AS p_per_user,\n (SELECT max(n) FROM (SELECT user_id, count(*) n FROM passports GROUP BY user_id)) AS u_per_passport_x,\n (SELECT max(n) FROM (SELECT customer_id, count(*) n FROM orders GROUP BY customer_id)) AS o_per_cust,\n (SELECT max(n) FROM (SELECT customer_id, count(*) n FROM orders GROUP BY customer_id)) AS c_per_order_x,\n (SELECT max(n) FROM (SELECT student_id, count(*) n FROM enrol GROUP BY student_id)) AS c_per_student,\n (SELECT max(n) FROM (SELECT course_id, count(*) n FROM enrol GROUP BY course_id)) AS s_per_course;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || c.set.columns.length !== 6) return { ok: false, msg: LAB.t('المطلوب ستة أعمدة في صف واحد.', 'Six columns in one row.') };
    var v = c.set.values[0].map(Number);
    // 1:1 -> 1,1 ; 1:N -> 3,1 ; M:N -> 2,3
    if (v[0] === 1 && v[2] === 3 && v[4] === 2 && v[5] === 3) {
      return { ok: true, msg: LAB.t('تمام: جواز↔مستخدم (1,1)، عميل→طلبات (3,1)، طالب↔كورس (2,3). الأرقام هي اللي بتقول نوع العلاقة، مش الرسم.', 'Correct: passport↔user (1,1), customer→orders (3,1), student↔course (2,3). The numbers state the relationship type, not the drawing.') };
    }
    return { ok: false, msg: LAB.t('الأرقام: ' + v.join(' / ') + '. المطلوب 1 / 1 / 3 / 1 / 2 / 3.', 'Numbers: ' + v.join(' / ') + '. Expected 1 / 1 / 3 / 1 / 2 / 3.') };
  },
  takeaway: {
    ar: 'لما ترسم علاقة، اسأل سؤالين: أقصى عدد أبناء للواحد؟ وأقصى عدد آباء للواحد؟ الإجابتان بتحدّدان مكان المفتاح الأجنبي (عند المتعدد) ووجود قيد UNIQUE (في الواحد-لواحد). رسمة بلا أرقام = تخمين.',
    en: 'When you draw a relationship, ask two questions: the most children per parent, and the most parents per child. The answers decide where the foreign key goes (on the many side) and whether a UNIQUE constraint is needed (one-to-one). A diagram without numbers is a guess.'
  },
  sources: [
    { label: 'Chen — cardinality in the ER model', url: 'https://dl.acm.org/doi/10.1145/320434.320440' },
    { label: 'SQLite — UNIQUE and GROUP BY', url: 'https://sqlite.org/lang_createtable.html#unique_constraints' }
  ]
});
