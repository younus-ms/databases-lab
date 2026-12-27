/* ---- station-74-composite-fk.js ----
   المحطة 74: مفتاح أجنبي مركّب.
   الدرس: الربط بعمودين: البند لازم يكون موجود في نفس الطلب، مش في أي طلب. */
LAB.define({
  num: 74,
  cat: 'program',
  title: { ar: 'مفتاح أجنبي مركّب: الربط بعمودين', en: 'Composite foreign key: joining on two columns' },
  subtitle: { ar: 'FOREIGN KEY (a,b) REFERENCES', en: 'FOREIGN KEY (a,b) REFERENCES' },
  card: {
    ar: 'حركة مخزون لازم تشير لصنف موجود في نفس المستودع. عمود واحد مش كفاية.',
    en: 'A stock movement must point at an item in the same warehouse. One column is not enough.'
  },
  fact: {
    ar: 'المفتاح الأجنبي المركّب بيربط مجموعة أعمدة بمفتاح مركّب في جدول تاني. ده اللي بيمنع «حركة في مستودع A لصنف موجود في مستودع B» — وهي غلطة بيانات شائعة جدًا.',
    en: 'A composite foreign key ties a set of columns to a composite key in another table. It is what prevents "a movement in warehouse A for an item that lives in warehouse B" — a very common data bug.'
  },
  setup: `PRAGMA foreign_keys = ON;
CREATE TABLE stock_items (
  warehouse TEXT NOT NULL,
  sku       TEXT NOT NULL,
  qty       INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (warehouse, sku)
);
CREATE TABLE movements (
  id        INTEGER PRIMARY KEY,
  warehouse TEXT NOT NULL,
  sku       TEXT NOT NULL,
  delta     INTEGER NOT NULL,
  FOREIGN KEY (warehouse, sku) REFERENCES stock_items(warehouse, sku)
);
INSERT INTO stock_items (warehouse,sku,qty) VALUES ('A','KB-1',10),('B','MS-1',20);`,
  query: "INSERT INTO movements (id,warehouse,sku,delta) VALUES (1,'A','KB-1',-2);",
  rows: 4,
  expectError: true,
  task: {
    ar: 'الإدراج الأول سليم (صنف KB-1 موجود في مستودع A). جرّب <code>INSERT INTO movements (id,warehouse,sku,delta) VALUES (2,\'B\',\'KB-1\',-1);</code> — الصنف موجود، والمستودع موجود، بس <b>الزوج</b> مش موجود → رفض. ده الفرق بين التحقق بعمود والتحقق بزوج.',
    en: 'The first insert is valid (KB-1 lives in warehouse A). Try <code>INSERT INTO movements (id,warehouse,sku,delta) VALUES (2,\'B\',\'KB-1\',-1);</code> — the item exists and the warehouse exists, but the <b>pair</b> does not → refused. That is the difference between checking a column and checking a pair.'
  },
  hint: {
    ar: 'المفتاح الأجنبي المركّب محتاج مفتاحًا مركّبًا في الجدول الأب (أو فهرسًا فريدًا عليه) — وده موجود هنا: PRIMARY KEY (warehouse, sku).',
    en: 'A composite foreign key needs a matching composite key (or unique index) in the parent — here `PRIMARY KEY (warehouse, sku)`.'
  },
  solution: "INSERT INTO movements (id,warehouse,sku,delta) VALUES (2,'B','KB-1',-1);",
  check: function (c) {
    if (c.error && /FOREIGN KEY constraint failed/.test(c.error)) return { ok: true, msg: LAB.t('اترفض لأن الزوج (B, KB-1) مش موجود في stock_items — مع إن كل قيمة لوحدها موجودة. ده بالظبط اللي المفتاح المركّب بيمنعه.', 'Refused because the pair (B, KB-1) is not in stock_items — even though each value exists alone. That is exactly what a composite foreign key prevents.') };
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (c.res && c.res.changes) return { ok: true, msg: LAB.t('اتقبل: الزوج موجود. جرّب زوجًا غير موجود (B مع KB-1) عشان تشوف الرفض.', 'Accepted: the pair exists. Try a missing pair (B with KB-1) to see the refusal.') };
    return { ok: true, msg: LAB.t('شغّل عبارة إدراج.', 'Run an insert.') };
  },
  takeaway: {
    ar: 'لو معنى الكيان مرتبط بأكثر من عمود (صنف داخل مستودع، بند داخل طلب، غرفة داخل فندق)، فالمفتاح الأجنبي لازم يكون على الأعمدة دي مع بعض. التحقق بعمود واحد بيسمح بتركيبات مستحيلة تبدو سليمة.',
    en: 'When an entity\'s meaning involves more than one column (an item inside a warehouse, a line inside an order, a room inside a hotel), the foreign key must cover those columns together. Single-column checks allow impossible combinations that look fine.'
  },
  sources: [
    { label: 'SQLite — composite foreign keys', url: 'https://sqlite.org/foreignkeys.html' },
    { label: 'SQLite — CREATE TABLE foreign key clause', url: 'https://sqlite.org/lang_createtable.html#foreign_keys' }
  ]
});
