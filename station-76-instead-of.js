/* ---- station-76-instead-of.js ----
   المحطة 76: عرض قابل للتحديث بـINSTEAD OF.
   الدرس: العرض مش جدول، فالإدراج فيه محتاج trigger بيترجمه لعمليات على الجداول. */
LAB.define({
  num: 76,
  cat: 'program',
  title: { ar: 'الإدراج في عرض: INSTEAD OF', en: 'Inserting into a view: INSTEAD OF' },
  subtitle: { ar: 'trigger بيترجم العملية', en: 'a trigger that translates the write' },
  card: {
    ar: 'عرض فوق جدولين. الإدراج فيه مرفوض عادةً — إلا لو فيه trigger بيوزّع العملية.',
    en: 'A view over two tables. Inserting is normally refused — unless a trigger distributes the write.'
  },
  fact: {
    ar: 'العرض بلا trigger مش قابل للتحديث لو بيجمع جداول. `CREATE TRIGGER ... INSTEAD OF INSERT ON view` بيخلي المحرّك ينفّذ جسم الـtrigger بدل عملية الإدراج، فتقدر تكتب في العرض وتوزّع الكتابة على الجداول الحقيقية.',
    en: 'A view over multiple tables is not updatable without a trigger. `CREATE TRIGGER ... INSTEAD OF INSERT ON view` makes the engine run the trigger body instead of the insert, so you can write to the view and have it distributed to the real tables.'
  },
  setup: `CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL);
CREATE TABLE contacts (id INTEGER PRIMARY KEY, person_id INTEGER NOT NULL REFERENCES people(id), email TEXT NOT NULL UNIQUE);
INSERT INTO people (id,name,city) VALUES (1,'منى','القاهرة');
INSERT INTO contacts (id,person_id,email) VALUES (1,1,'mona@example.com');
CREATE VIEW v_people AS
SELECT p.id, p.name, p.city, c.email
FROM people p LEFT JOIN contacts c ON c.person_id = p.id;`,
  query: "INSERT INTO v_people (id,name,city,email) VALUES (2,'علي','الجيزة','ali@example.com');",
  rows: 4,
  task: {
    ar: 'أول محاولة إدراج في العرض هترفض (العرض بيجمع جدولين). بعدين أنشئ trigger من نوع <code>INSTEAD OF INSERT</code> على v_people بيكتب في people وcontacts، وجرّب الإدراج تاني: هينجح، و<code>SELECT * FROM v_people;</code> هيرجّع صفين.',
    en: 'The first insert into the view is refused (the view joins two tables). Then create an <code>INSTEAD OF INSERT</code> trigger on v_people that writes to people and contacts, and retry: it succeeds, and <code>SELECT * FROM v_people;</code> returns two rows.'
  },
  hint: {
    ar: 'جسم الـtrigger: `INSERT INTO people(id,name,city) VALUES (NEW.id, NEW.name, NEW.city); INSERT INTO contacts(person_id,email) VALUES (NEW.id, NEW.email);`',
    en: 'Trigger body: `INSERT INTO people(id,name,city) VALUES (NEW.id, NEW.name, NEW.city); INSERT INTO contacts(person_id,email) VALUES (NEW.id, NEW.email);`'
  },
  solution: "CREATE TRIGGER trg_v_people_ins INSTEAD OF INSERT ON v_people\nBEGIN\n  INSERT INTO people (id,name,city) VALUES (NEW.id, NEW.name, NEW.city);\n  INSERT INTO contacts (person_id,email) VALUES (NEW.id, NEW.email);\nEND;\nINSERT INTO v_people (id,name,city,email) VALUES (2,'علي','الجيزة','ali@example.com');\nSELECT * FROM v_people;",
  runEach: true,
  check: function (c) {
    if (c.error && /cannot modify .* because it is a view|is a view/i.test(c.error)) return { ok: false, msg: LAB.t('العرض مش قابل للتحديث من غير trigger — وده المتوقع. أنشئ trigger من نوع INSTEAD OF INSERT الأول.', 'The view is not updatable without a trigger — as expected. Create an INSTEAD OF INSERT trigger first.') };
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var n = c.session.db.exec('SELECT count(*) FROM people');
    var m = c.session.db.exec('SELECT count(*) FROM contacts');
    if (n[0].values[0][0] === 2 && m[0].values[0][0] === 2) return { ok: true, msg: LAB.t('تمام: صف واحد في العرض أنتج صفًا في people وصفًا في contacts. الـINSTEAD OF هو المترجم بين العرض والجداول.', 'Correct: one write to the view produced a row in people and a row in contacts. The INSTEAD OF trigger is the translator.') };
    return { ok: false, msg: LAB.t('people=' + n[0].values[0][0] + '، contacts=' + m[0].values[0][0] + '. المطلوب 2 و2.', 'people=' + n[0].values[0][0] + ', contacts=' + m[0].values[0][0] + '. Expected 2 and 2.') };
  },
  takeaway: {
    ar: 'العرض الوهمي (بيجمع جداول) بيبقى قابلًا للكتابة بقرار صريح منك: trigger بيحدّد معنى الإدراج. الفايدة: التطبيق بيكتب في مكان واحد منطقي، والقاعدة بتحافظ على التوزيع. التكلفة: منطق مخفي لازم توثّقه.',
    en: 'A virtual view (joining tables) becomes writable only by your explicit decision: a trigger defines what an insert means. The gain: the app writes to one logical place while the database keeps the distribution. The cost: hidden logic you must document.'
  },
  sources: [
    { label: 'SQLite — INSTEAD OF triggers', url: 'https://sqlite.org/lang_createtrigger.html' },
    { label: 'SQLite — CREATE VIEW', url: 'https://sqlite.org/lang_createview.html' }
  ]
});
