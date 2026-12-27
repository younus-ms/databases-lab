/* ---- station-10-types-affinity.js ----
   المحطة 10: الأنواع والتحويل الضمني.
   الدرس: عمود INTEGER بياخد 'abc' في SQLite العادي، وSTRICT بيرفض. */
LAB.define({
  num: 10,
  cat: 'relational',
  title: { ar: 'الأنواع: عمود INTEGER بياخد نص', en: 'Types: an INTEGER column that takes text' },
  subtitle: { ar: 'typeof() و STRICT', en: 'typeof() and STRICT' },
  card: {
    ar: 'حطّيت \'42\' في عمود رقمي فبقى 42، وحطّيت \'abc\' ففضل نص. typeof() بيوريك الحقيقة.',
    en: 'You put \'42\' in a numeric column and it became 42; \'abc\' stayed text. typeof() shows the truth.'
  },
  fact: {
    ar: 'SQLite بيستخدم <b>التحوّل بالنوع (type affinity)</b>: بيحوّل القيمة للنوع لو التحويل آمن، ويسيبها زي ما هي لو مش ممكن. الجداول `STRICT` بتلغي ده وترفض القيمة الغلط.',
    en: 'SQLite uses <b>type affinity</b>: it converts a value to the column type when the conversion is safe, and keeps it as-is when it is not. `STRICT` tables switch that off and reject the wrong value.'
  },
  setup: `CREATE TABLE loose (
  id    INTEGER PRIMARY KEY,
  qty   INTEGER,
  price REAL,
  label TEXT
);
INSERT INTO loose (qty, price, label) VALUES
  ('42',  '9.5',  5),
  ('7',   10,     42),
  ('abc', 'x',    NULL);
CREATE TABLE strict_t (
  id  INTEGER PRIMARY KEY,
  qty INTEGER NOT NULL
) STRICT;
INSERT INTO strict_t (qty) VALUES (1), (2);`,
  query: 'SELECT qty, typeof(qty) AS t_qty,\n       price, typeof(price) AS t_price,\n       label, typeof(label) AS t_label\nFROM loose;',
  rows: 4,
  task: {
    ar: 'شغّل الاستعلام: شوف كل قيمة ونوعها الحقيقي. بعدين جرّب <code>INSERT INTO strict_t (qty) VALUES (\'abc\');</code> — الجدول الصارم بيرفض. وأخيرًا جرّب <code>SELECT * FROM loose WHERE qty &gt; 5;</code> وشوف مين اتحوّل ومين لأ.',
    en: 'Run the query: see each value and its real type. Then try <code>INSERT INTO strict_t (qty) VALUES (\'abc\');</code> — the strict table refuses. Finally try <code>SELECT * FROM loose WHERE qty &gt; 5;</code> and see who converted and who did not.'
  },
  hint: {
    ar: 'في SQLite ترتيب المقارنة بين الأنواع: NULL < INTEGER/REAL < TEXT < BLOB. عشان كده \'abc\' (نص) بيعتبر أكبر من أي رقم، وده سبب أعطال منطقية مش أخطاء.',
    en: 'SQLite orders values by storage class: NULL < INTEGER/REAL < TEXT < BLOB. So \'abc\' (text) compares greater than any number — which causes logic bugs, not errors.'
  },
  solution: "INSERT INTO strict_t (qty) VALUES ('abc');",
  expectError: true,
  check: function (c) {
    if (c.error && /cannot store TEXT value in INTEGER column/.test(c.error)) {
      return { ok: true, msg: LAB.t('ده STRICT: رفض نص في عمود INTEGER برسالة واضحة. في جدول عادي كان هيدخل ويخرب المقارنات.', 'That is STRICT: it refused text in an INTEGER column with a clear message. In a normal table it would have gone in and broken comparisons.') };
    }
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (c.set && c.set.columns.length === 6) {
      var r = c.set.values[0];
      return { ok: true, msg: LAB.t('أنواع الصف الأول: ' + r[1] + ' / ' + r[3] + ' / ' + r[5] + '. الـ\'42\' بقى integer، والـ\'abc\' فضل text.', 'First row types: ' + r[1] + ' / ' + r[3] + ' / ' + r[5] + '. \'42\' became integer; \'abc\' stayed text.') };
    }
    return { ok: true, msg: LAB.t('تم التنفيذ. جرّب typeof() على الأعمدة عشان تشوف النوع الحقيقي.', 'Done. Try typeof() on the columns to see the real type.') };
  },
  takeaway: {
    ar: 'العمود النصي اللي فيه أرقام والعمود الرقمي اللي فيه نص هما سبب أعطال صامتة: مفيش خطأ، بس الفلترة والجمع بيطلعوا غلط. استخدم `STRICT` في الجداول الجديدة، و`typeof()` وقت التشخيص، و`CHECK` لما تحتاج قاعدة أرقام محددة.',
    en: 'A text column holding numbers and a numeric column holding text cause silent bugs: no error, just wrong filters and wrong sums. Use `STRICT` on new tables, `typeof()` when diagnosing, and `CHECK` when you need a specific numeric rule.'
  },
  sources: [
    { label: 'SQLite — datatypes and affinity', url: 'https://sqlite.org/datatype3.html' },
    { label: 'SQLite — STRICT tables', url: 'https://sqlite.org/stricttools.html' }
  ]
});
