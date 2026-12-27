/* ---- station-16-fd-discovery.js ----
   المحطة 16: اكتشاف الاعتماد الوظيفي من البيانات.
   الدرس: «أ بيحدد ب» تُختبر باستعلام: لكل قيمة أ، كام قيمة مختلفة ب؟ */
LAB.define({
  num: 16,
  cat: 'design',
  title: { ar: 'الاعتماد الوظيفي: اختبره بالبيانات', en: 'Functional dependency: test it with data' },
  subtitle: { ar: 'max(count(DISTINCT))', en: 'max(count(DISTINCT))' },
  card: {
    ar: 'أربع علاقات مرشّحة بين ثلاثة أعمدة. المحرّك بيقولك أيها صحيح وأيها مكسور.',
    en: 'Four candidate relationships among three columns. The engine tells you which hold and which break.'
  },
  fact: {
    ar: '`X → Y` معناها: كل قيمة لـX ليها قيمة واحدة لـY. الاختبار: `SELECT max(n) FROM (SELECT X, count(DISTINCT Y) n FROM t GROUP BY X)` — لو النتيجة 1 يبقى العلاقة صحيحة على البيانات دي، ولو أكبر يبقى مكسورة.',
    en: '`X → Y` means each X value has exactly one Y value. The test: `SELECT max(n) FROM (SELECT X, count(DISTINCT Y) n FROM t GROUP BY X)` — 1 means the dependency holds on this data, more than 1 means it is broken.'
  },
  setup: `CREATE TABLE enrol (
  student TEXT NOT NULL,
  course  TEXT NOT NULL,
  teacher TEXT NOT NULL
);
INSERT INTO enrol (student, course, teacher) VALUES
  ('منى',  'SQL',   'أ.خالد'),
  ('علي',  'SQL',   'أ.خالد'),
  ('سارة', 'Figma', 'أ.هند'),
  ('عمر',  'Figma', 'أ.هند'),
  ('منى',  'Figma', 'أ.هند');`,
  query: 'SELECT student, course, teacher FROM enrol;',
  rows: 4,
  task: {
    ar: 'اختبر أربع علاقات في استعلام واحد: <code>student→course</code>، <code>course→teacher</code>، <code>teacher→course</code>، <code>course→student</code>. المطلوب 4 صفوف، كل صف: اسم العلاقة وأسوأ عدّاد (أكبر عدد قيم مختلفة). اللي عدّاده 1 علاقة صحيحة.',
    en: 'Test four dependencies in one query: <code>student→course</code>, <code>course→teacher</code>, <code>teacher→course</code>, <code>course→student</code>. Return 4 rows: the dependency name and its worst counter (largest distinct count). A counter of 1 means the dependency holds.'
  },
  hint: {
    ar: 'كل جزء: `SELECT \'course→teacher\', max(n) FROM (SELECT course, count(DISTINCT teacher) n FROM enrol GROUP BY course)` — واربط الأجزاء بـ`UNION ALL`.',
    en: 'Each part: `SELECT \'course→teacher\', max(n) FROM (SELECT course, count(DISTINCT teacher) n FROM enrol GROUP BY course)` — join the parts with `UNION ALL`.'
  },
  solution: "SELECT 'student→course' AS fd, max(n) AS worst\nFROM (SELECT student, count(DISTINCT course) n FROM enrol GROUP BY student)\nUNION ALL\nSELECT 'course→teacher', max(n)\nFROM (SELECT course, count(DISTINCT teacher) n FROM enrol GROUP BY course)\nUNION ALL\nSELECT 'teacher→course', max(n)\nFROM (SELECT teacher, count(DISTINCT course) n FROM enrol GROUP BY teacher)\nUNION ALL\nSELECT 'course→student', max(n)\nFROM (SELECT course, count(DISTINCT student) n FROM enrol GROUP BY course);",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    var nums = c.set.values.map(function (r) { return Number(r[1]); });
    if (nums.length === 4 && nums.join(',') === '2,1,1,3') {
      return { ok: true, msg: LAB.t('صح: student→course مكسورة (2)، وcourse↔teacher صحيحة (1، 1)، وcourse→student مكسورة (3). الطالب بياخد أكتر من كورس، والكورس بيدرّسه مدرّس واحد.', 'Correct: student→course breaks (2), course↔teacher hold (1, 1), course→student breaks (3). A student takes several courses; a course has one teacher.') };
    }
    return { ok: false, msg: LAB.t('العدّادات: ' + nums.join(' / ') + '. المطلوب 2 / 1 / 1 / 3 بالترتيب.', 'Counters: ' + nums.join(' / ') + '. Expected 2 / 1 / 1 / 3 in that order.') };
  },
  takeaway: {
    ar: 'الاعتماد الوظيفي مش رأي: هو خاصية للبيانات، وله اختبار. والاختبار ده هو نفس الأداة اللي بتستخدمها قبل ما تحط مفتاحًا أو تفصل جدولًا. لكن انتبه: البيانات بتثبت الكسر ولا بتثبت الصحة — عمود «صادف» إنه مميز النهاردة ممكن يكسر بكرة.',
    en: 'A functional dependency is not an opinion: it is a property of the data, and it has a test. The same test is what you use before declaring a key or splitting a table. But note: data can prove a dependency broken, never prove it holds forever — a column that happens to be unique today can break tomorrow.'
  },
  sources: [
    { label: 'SQLite — aggregate functions', url: 'https://sqlite.org/lang_aggfunc.html' },
    { label: 'Elmasri & Navathe — functional dependencies', url: 'https://www.pearson.com/store/p/fundamentals-of-database-systems/P100000857483' }
  ]
});
