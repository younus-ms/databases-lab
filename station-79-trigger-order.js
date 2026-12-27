/* ---- station-79-trigger-order.js ----
   المحطة 79: ترتيب الـtriggers والتكرار.
   الدرس: أكتر من trigger على نفس الحدث: الترتيب غير مضمون، والتكرار محتاج تفعيلًا صريحًا. */
LAB.define({
  num: 79,
  cat: 'program',
  title: { ar: 'أكتر من trigger: الترتيب والتكرار', en: 'Several triggers: order and recursion' },
  subtitle: { ar: 'recursive_triggers', en: 'recursive_triggers' },
  card: {
    ar: 'triggerان على نفس الجدول. شوف مين بيشتغل الأول، وإيه اللي يحصل لو trigger عدّل الجدول اللي بيحميه.',
    en: 'Two triggers on one table. See which fires first, and what happens when a trigger edits its own table.'
  },
  fact: {
    ar: 'لو فيه أكثر من trigger لنفس الحدث، SQLite بيشغّلهم بترتيب غير مضمون (عمليًا بترتيب الإنشاء، لكن ما تعتمدش على ده). والتكرار (trigger بيعدّل نفس الجدول) مش بيشتغل إلا لو `PRAGMA recursive_triggers = ON`.',
    en: 'With several triggers for the same event, SQLite fires them in an unspecified order (in practice creation order — do not rely on it). Recursion (a trigger editing its own table) only runs when `PRAGMA recursive_triggers = ON`.'
  },
  setup: `CREATE TABLE log (id INTEGER PRIMARY KEY, msg TEXT NOT NULL);
CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT NOT NULL, qty INTEGER NOT NULL);
INSERT INTO items (id,name,qty) VALUES (1,'كيبورد',10);
CREATE TRIGGER trg_a AFTER INSERT ON items BEGIN INSERT INTO log (msg) VALUES ('trigger A: ' || NEW.name); END;
CREATE TRIGGER trg_b AFTER INSERT ON items BEGIN INSERT INTO log (msg) VALUES ('trigger B: ' || NEW.name); END;`,
  query: "INSERT INTO items (id,name,qty) VALUES (2,'ماوس',5);\nSELECT msg FROM log;",
  runEach: true,
  rows: 4,
  task: {
    ar: 'شغّل: صف جديد، والـtriggerان كتبوا سطرين في السجل. شوف ترتيبهم. بعدين اعمل trigger ثالث على items بيعدّل items نفسه، وشوف إنه مش بيشتغل غير لما تفعّل <code>PRAGMA recursive_triggers = ON;</code>',
    en: 'Run it: a new row, and both triggers wrote to the log. Note their order. Then add a third trigger on items that edits items itself, and see that it only runs after <code>PRAGMA recursive_triggers = ON;</code>'
  },
  hint: {
    ar: 'الترتيب اللي شوفته هو ترتيب الإنشاء — مش عقد. لو محتاج ترتيبًا، ادمج المنطق في trigger واحد بخطوات مرتّبة.',
    en: 'The order you see is creation order — not a contract. If you need ordering, merge the logic into one trigger with ordered steps.'
  },
  solution: "INSERT INTO items (id,name,qty) VALUES (2,'ماوس',5);\nSELECT msg FROM log;",
  runEach: true,
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var r = c.session.db.exec('SELECT msg FROM log');
    if (r.length && r[0].values.length >= 2) return { ok: true, msg: LAB.t('السجل فيه ' + r[0].values.length + ' سطر، والترتيب: ' + r[0].values.map(function (x) { return x[0]; }).join(' ثم ') + '. الترتيب ده ترتيب إنشاء، مش عقد من المحرّك.', 'The log holds ' + r[0].values.length + ' row(s), in order: ' + r[0].values.map(function (x) { return x[0]; }).join(', then ') + '. That order is creation order, not an engine contract.') };
    return { ok: true, msg: LAB.t('شغّل الإدراج عشان تشوف سطور السجل.', 'Run the insert to see the log rows.') };
  },
  takeaway: {
    ar: 'الـtriggers بتخفي منطقًا: صف واحد بيتحوّل لعدة عمليات في جداول تانية، وترتيبها مش مضمون. عشان كده: trigger واحد لكل هدف واضح، ومنطق مرتّب جواه، وتوثيق صريح. والاعتماد على «الترتيب اللي شفته» أخطر غلطة في الصيانة.',
    en: 'Triggers hide logic: one row turns into several operations elsewhere, in an unspecified order. So: one trigger per clear purpose, ordered logic inside it, and explicit documentation. Relying on "the order I observed" is the most dangerous maintenance mistake.'
  },
  sources: [
    { label: 'SQLite — trigger order and recursion', url: 'https://sqlite.org/lang_createtrigger.html' },
    { label: 'SQLite — PRAGMA recursive_triggers', url: 'https://sqlite.org/pragma.html#pragma_recursive_triggers' }
  ]
});
