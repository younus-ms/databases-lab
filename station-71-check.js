/* ---- station-71-check.js ----
   المحطة 71: CHECK — قاعدة أعمال جوه الجدول.
   الدرس: القيد بيرفض القيم الغلط قبل ما تدخل، مش بعد ما حد يلاحظها. */
LAB.define({
  num: 71,
  cat: 'program',
  title: { ar: 'CHECK: القاعدة جوه الجدول', en: 'CHECK: the rule lives in the table' },
  subtitle: { ar: 'قيود على القيم', en: 'value constraints' },
  card: {
    ar: 'سعر سالب؟ كود مش 3 حروف؟ المحرّك بيرفض. جرّب الثلاث محاولات.',
    en: 'A negative price? A code that is not three characters? The engine refuses. Try all three.'
  },
  fact: {
    ar: '`CHECK (condition)` قيد بيتحقق منه المحرّك في كل إدراج وتحديث. الفرق بينه وبين تحقق في التطبيق: التطبيق ممكن ينسى، أو حد يكتب من أداة تانية. القيد في الجدول بيشتغل مع أي كاتب.',
    en: '`CHECK (condition)` is enforced by the engine on every insert and update. The difference from application validation: an app can forget, or someone can write from another tool. A table constraint applies to every writer.'
  },
  setup: `CREATE TABLE products (
  id    INTEGER PRIMARY KEY,
  code  TEXT NOT NULL CHECK (length(code) = 3),
  name  TEXT NOT NULL,
  price REAL NOT NULL CHECK (price > 0),
  qty   INTEGER NOT NULL DEFAULT 0 CHECK (qty >= 0)
);
INSERT INTO products (id,code,name,price,qty) VALUES (1,'ABC','كيبورد',250.0,10),(2,'XYZ','ماوس',120.0,5);`,
  query: "INSERT INTO products (id,code,name,price,qty) VALUES (3,'AB','شاشة',900.0,2);",
  rows: 4,
  expectError: true,
  task: {
    ar: 'الجدول فيه ثلاثة قيود. جرّب: (1) كود من حرفين، (2) سعر صفر أو سالب، (3) كمية سالبة. المحرّك هيرفض كل واحدة برسالة بتسمّي القيد. وبعدها أضف صفًا صحيحًا وشوفه بيتقبل.',
    en: 'The table has three constraints. Try: (1) a two-character code, (2) a zero or negative price, (3) a negative quantity. The engine refuses each and names the constraint. Then insert a valid row and see it accepted.'
  },
  hint: {
    ar: 'رسالة الرفض بتبقى `CHECK constraint failed: <اسم القيد أو التعبير>` — وده اللي بيفرّق بين «خطأ من المستخدم» و«خطأ في التطبيق».',
    en: 'The refusal reads `CHECK constraint failed: ...` — which is how you tell a user error from an application bug.'
  },
  solution: "INSERT INTO products (id,code,name,price,qty) VALUES (3,'AB','شاشة',900.0,2);",
  check: function (c) {
    if (c.error && /CHECK constraint failed/.test(c.error)) return { ok: true, msg: LAB.t('القيد اشتغل: ' + LAB.h.esc(c.error) + '. جرّب القيدين التانيين كمان.', 'The constraint fired: ' + LAB.h.esc(c.error) + '. Try the other two as well.') };
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (c.res && c.res.changes) return { ok: true, msg: LAB.t('الصف اتقبل لأنه سليم. لو عايز تشوف الرفض، اكسر شرطًا واحدًا فقط (كود من حرفين مثلًا).', 'The row was accepted because it is valid. To see a refusal, break exactly one rule (a two-character code, say).') };
    return { ok: true, msg: LAB.t('شغّل عبارة إدراج.', 'Run an insert.') };
  },
  takeaway: {
    ar: 'كل قاعدة أعمال قابلة للتعبير كشرط على صف واحد مكانها `CHECK`. القواعد اللي بتخص صفوفًا متعددة (المجموع، التوازن، الحد الأقصى للصفوف) مش مكانها CHECK — ومحتاجة trigger أو قيد على مستوى أعلى.',
    en: 'Every business rule expressible as a condition on a single row belongs in `CHECK`. Rules about multiple rows (sums, balance, maximum count) do not — they need a trigger or a higher-level guarantee.'
  },
  sources: [
    { label: 'SQLite — CHECK constraints', url: 'https://sqlite.org/lang_createtable.html#check_constraints' },
    { label: 'SQLite — STRICT tables', url: 'https://sqlite.org/stricttables.html' }
  ]
});
