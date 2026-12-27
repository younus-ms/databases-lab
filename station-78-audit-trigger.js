/* ---- station-78-audit-trigger.js ----
   المحطة 78: trigger لسجل التدقيق.
   الدرس: كل تعديل بيتسجّل: مين، إيه، القيمة القديمة والجديدة. المحرّك بيعمله، مش التطبيق. */
LAB.define({
  num: 78,
  cat: 'program',
  title: { ar: 'سجل تدقيق بـtrigger', en: 'An audit log by trigger' },
  subtitle: { ar: 'OLD وNEW', en: 'OLD and NEW' },
  card: {
    ar: 'عدّل سعرًا وشوف السجل: القيمة القديمة، الجديدة، والوقت. من غير أي كود تطبيق.',
    en: 'Change a price and read the log: old value, new value, timestamp — with no application code.'
  },
  fact: {
    ar: 'في trigger التحديث، `OLD` فيه الصف قبل التغيير و`NEW` بعده. الكتابة في جدول تدقيق من جوه الـtrigger بتضمن إن أي كاتب (تطبيق، سكربت، أداة) بيتسجّل — وده الفرق عن تسجيل من التطبيق اللي ممكن يتخطّى.',
    en: 'In an update trigger, `OLD` holds the row before and `NEW` after. Writing to an audit table from inside the trigger guarantees that every writer (app, script, tool) is recorded — unlike app-level logging, which can be bypassed.'
  },
  setup: `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price REAL NOT NULL);
CREATE TABLE audit (id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL, old_price REAL, new_price REAL, at TEXT NOT NULL DEFAULT (datetime('now')));
INSERT INTO products (id,name,price) VALUES (1,'كيبورد',250.0),(2,'ماوس',120.0);
CREATE TRIGGER trg_price_audit AFTER UPDATE OF price ON products
WHEN OLD.price <> NEW.price
BEGIN
  INSERT INTO audit (product_id, old_price, new_price) VALUES (OLD.id, OLD.price, NEW.price);
END;`,
  query: 'UPDATE products SET price = 300 WHERE id = 1;',
  rows: 4,
  task: {
    ar: 'شغّل التحديث: السعر بقى 300. بعدين <code>SELECT * FROM audit;</code> — هتلاقي سطرًا بالقيمة القديمة 250 والجديدة 300. جرّب تحديثًا بنفس القيمة (300) وشوف إن مفيش سطر جديد (بسبب شرط WHEN).',
    en: 'Run the update: the price becomes 300. Then <code>SELECT * FROM audit;</code> — a row with old 250 and new 300. Try updating to the same value (300) and see that no new row appears (the WHEN condition).'
  },
  hint: {
    ar: '`AFTER UPDATE OF price` بيخلّي الـtrigger يشتغل على تغيير العمود ده بس، و`WHEN OLD.price <> NEW.price` بيمنع التسجيل لما مفيش تغيير حقيقي.',
    en: '`AFTER UPDATE OF price` restricts the trigger to that column, and `WHEN OLD.price <> NEW.price` skips logging when nothing really changed.'
  },
  solution: 'UPDATE products SET price = 300 WHERE id = 1;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var a = c.session.db.exec('SELECT old_price, new_price FROM audit');
    if (a.length && a[0].values.length) return { ok: true, msg: LAB.t('السجل فيه ' + a[0].values.length + ' سطر: ' + a[0].values.map(function (r) { return r[0] + ' → ' + r[1]; }).join(' · ') + '. المحرّك كتبه، مش التطبيق.', 'The log has ' + a[0].values.length + ' row(s): ' + a[0].values.map(function (r) { return r[0] + ' → ' + r[1]; }).join(' · ') + '. The engine wrote it, not the app.') };
    return { ok: true, msg: LAB.t('مفيش سطر تدقيق بعد. عدّل السعر بقيمة مختلفة.', 'No audit row yet. Update the price to a different value.') };
  },
  takeaway: {
    ar: 'التدقيق في قاعدة البيانات أقوى من التدقيق في التطبيق: بيغطي كل الكتّاب، ومستحيل يتنسى. التكلفة: كل تحديث بيبقى فيه كتابة إضافية، والسجل بيكبر — فمحتاج سياسة أرشفة. والقاعدة: سجّل القيمة القديمة والجديدة، وإلا السجل مالوش قيمة.',
    en: 'Database-level auditing beats application-level auditing: it covers every writer and cannot be forgotten. The cost: every update does extra work and the log grows, so you need an archival policy. And the rule: record the old and new values, or the log is worthless.'
  },
  sources: [
    { label: 'SQLite — CREATE TRIGGER (OLD/NEW, WHEN)', url: 'https://sqlite.org/lang_createtrigger.html' },
    { label: 'SQLite — UPDATE OF column', url: 'https://sqlite.org/lang_createtrigger.html#update_of' }
  ]
});
