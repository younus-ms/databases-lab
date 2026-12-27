/* ---- station-08-fk-actions.js ----
   المحطة 8: المفتاح الأجنبي وسلوك الحذف.
   الدرس: CASCADE / RESTRICT / SET NULL بيغيّروا شكل البيانات بعد جملة حذف واحدة. */
LAB.define({
  num: 8,
  cat: 'relational',
  title: { ar: 'المفتاح الأجنبي: إيه اللي يحصل لصفوف الأبناء؟', en: 'Foreign keys: what happens to the child rows?' },
  subtitle: { ar: 'CASCADE / RESTRICT / SET NULL', en: 'CASCADE / RESTRICT / SET NULL' },
  card: {
    ar: 'جملة حذف واحدة، وثلاث جداول أبناء بتتصرف بشكل مختلف. الأرقام من المحرّك بعد كل حذف.',
    en: 'One delete, three child tables reacting differently. The counts come from the engine after each delete.'
  },
  fact: {
    ar: '`ON DELETE CASCADE` بيمسح الأبناء، و`RESTRICT` بيمنع الحذف كله، و`SET NULL` بيفضّي المفتاح. نفس الجملة، وثلاث نتائج مختلفة تمامًا — والقرار بيتاخد وقت التصميم.',
    en: '`ON DELETE CASCADE` deletes the children, `RESTRICT` blocks the delete entirely, and `SET NULL` blanks the key. Same statement, three very different outcomes — and the decision is made at design time.'
  },
  setup: `PRAGMA foreign_keys = ON;
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE ord_cascade  (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,  note TEXT);
CREATE TABLE ord_restrict (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT, note TEXT);
CREATE TABLE ord_setnull  (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL, note TEXT);
INSERT INTO customers (id,name) VALUES (1,'منى'),(2,'علي'),(3,'سارة');
INSERT INTO ord_cascade  (customer_id,note) VALUES (1,'أ'),(1,'ب');
INSERT INTO ord_restrict (customer_id,note) VALUES (2,'ج');
INSERT INTO ord_setnull  (customer_id,note) VALUES (3,'د'),(3,'هـ');`,
  query: 'SELECT (SELECT count(*) FROM ord_cascade)  AS cascade_rows,\n       (SELECT count(*) FROM ord_restrict) AS restrict_rows,\n       (SELECT count(*) FROM ord_setnull)  AS setnull_rows;',
  rows: 4,
  task: {
    ar: 'شغّل العدّادات (2 / 1 / 2). بعدين نفّذ ثلاث جمل حذف بالترتيب: <code>DELETE FROM customers WHERE id=1;</code> ثم <code>... id=3;</code> ثم <code>... id=2;</code>. بعد كل واحدة شغّل العدّادات تاني وشوف مين اتأثر.',
    en: 'Run the counters (2 / 1 / 2). Then run three deletes in order: <code>DELETE FROM customers WHERE id=1;</code>, then <code>id=3</code>, then <code>id=2</code>. Re-run the counters after each and see who was affected.'
  },
  hint: {
    ar: 'الحذف الثالث (id=2) هيفشل برسالة `FOREIGN KEY constraint failed` — ده RESTRICT شغّال. لو عايز تمسح العميل ده، لازم تحدد مصير طلباته الأول.',
    en: 'The third delete (id=2) fails with `FOREIGN KEY constraint failed` — that is RESTRICT working. To delete that customer you must decide the fate of its orders first.'
  },
  solution: 'DELETE FROM customers WHERE id = 1;',
  check: function (c) {
    if (c.error && /FOREIGN KEY constraint failed/.test(c.error)) {
      return { ok: true, msg: LAB.t('ده RESTRICT: الحذف اتلغى كله ومفيش صف اتغيّر. CASCADE كان هيمسح، وSET NULL كان هيفضّي المفتاح.', 'That is RESTRICT: the whole delete was cancelled and nothing changed. CASCADE would have deleted, SET NULL would have blanked the key.') };
    }
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (c.set && c.set.columns.length === 3) {
      return { ok: true, msg: LAB.t('العدّادات دلوقتي: ' + c.set.values[0].join(' / ') + '. كمل الحذف بالترتيب 1 ثم 3 ثم 2.', 'Counters now: ' + c.set.values[0].join(' / ') + '. Continue with 1, then 3, then 2.') };
    }
    return { ok: true, msg: LAB.t('نفّذت الحذف. شغّل العدّادات تاني عشان تشوف أثره.', 'Delete executed. Re-run the counters to see the effect.') };
  },
  takeaway: {
    ar: 'المفتاح الأجنبي مش زينة: هو اللي بيحدد مصير البيانات التابعة. CASCADE مريح وخطر (حذف واحد يمسح تاريخ)، RESTRICT آمن ومزعج (بيرفض لحد ما تقرر)، SET NULL وسط. اختار بوعي، واكتب السبب في وثيقة التصميم.',
    en: 'A foreign key is not decoration: it decides the fate of dependent data. CASCADE is convenient and dangerous (one delete wipes history), RESTRICT is safe and annoying (it refuses until you decide), SET NULL is in between. Choose deliberately, and write the reason down.'
  },
  sources: [
    { label: 'SQLite — foreign key actions', url: 'https://sqlite.org/foreignkeys.html#fk_actions' },
    { label: 'SQLite — PRAGMA foreign_keys', url: 'https://sqlite.org/pragma.html#pragma_foreign_keys' }
  ]
});
