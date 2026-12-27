/* ---- station-97-injection.js ----
   المحطة 97: حقن SQL: التركيب النصي مقابل المعامل.
   الدرس: نفس الإدخال: في التركيب النصي بيرجّع كل الصفوف، وفي المعامل بيبقى نصًا. */
LAB.define({
  num: 97,
  cat: 'nosql',
  title: { ar: 'حقن SQL: ليه التركيب النصي خطر', en: 'SQL injection: why string building is dangerous' },
  subtitle: { ar: 'البيانات مش كود', en: 'data is not code' },
  card: {
    ar: 'مدخل المستخدم: <code>x\' OR \'1\'=\'1</code>. في استعلام مركّب بيرجّع الجدول كله.',
    en: 'User input: <code>x\' OR \'1\'=\'1</code>. In a concatenated query it returns the whole table.'
  },
  fact: {
    ar: 'الحقن بيحصل لما بتلزق مدخل المستخدم في نص الاستعلام، فالمحرّك بيقرأه <b>كودًا</b> مش بيانات. الحل الوحيد الموثوق: معاملات مربوطة (prepared statements) — القيمة بتوصل للمحرّك كبيانات، مش كنص SQL. الاقتباس اليدوي والفلترة مش بدائل.',
    en: 'Injection happens when user input is glued into query text, so the engine reads it as <b>code</b>, not data. The only reliable fix: bound parameters (prepared statements) — the value reaches the engine as data, never as SQL text. Manual quoting and filtering are not substitutes.'
  },
  setup: `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, role TEXT NOT NULL);
INSERT INTO users (id,name,role) VALUES (1,'منى','admin'),(2,'علي','user'),(3,'سارة','user');`,
  query: "SELECT * FROM users WHERE name = 'x' OR '1'='1';",
  rows: 4,
  task: {
    ar: 'الاستعلام ده هو نتيجة تركيب نصي: التطبيق حطّ مدخل المستخدم <code>x\' OR \'1\'=\'1</code> جوه النص. شغّله: بيرجّع <b>كل الصفوف</b> — أي حد يقدر يقرأ الجدول كله. بعدين شغّل النسخة الآمنة بالمعامل: <code>SELECT * FROM users WHERE name = \'x\\\' OR \\\'1\\\'=\\\'1\';</code> — صفر صفوف لأن النص كله بقى قيمة واحدة.',
    en: 'This query is the result of string building: the app pasted user input <code>x\' OR \'1\'=\'1</code> into the text. Run it: it returns <b>every row</b> — anyone can read the whole table. Then run the parameter-safe version: the same input treated as one literal value returns zero rows.'
  },
  hint: {
    ar: 'النسخة الآمنة في الكود: `db.prepare("SELECT * FROM users WHERE name = ?").bind([input])`. النص اللي المستخدم كتبه بيتخزّن كقيمة، ومش بيتفسّر أبدًا كـSQL.',
    en: 'The safe version in code: `db.prepare("SELECT * FROM users WHERE name = ?").bind([input])`. Whatever the user typed is stored as a value and never parsed as SQL.'
  },
  solution: "SELECT * FROM users WHERE name = 'x'' OR ''1''=''1';",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: true, msg: LAB.t('صفر صفوف: النص اتقري كقيمة واحدة مش كشرط — ده أثر المعاملات المربوطة.', 'Zero rows: the text was read as one value, not a condition — the effect of bound parameters.') };
    if (c.set.values.length === 3) return { ok: true, msg: LAB.t('ثلاثة صفوف: التركيب النصي خلّى المدخل شرطًا دائم الصحة. ده أخطر شكل حقن — قراءة بيانات مش من حق المستخدم.', 'Three rows: string building turned the input into an always-true condition. That is the most dangerous form of injection — reading data the user has no right to.') };
    if (c.set.values.length === 0) return { ok: true, msg: LAB.t('صفر صفوف: النص اتقري كقيمة واحدة، مش كشرط. ده أثر المعاملات المربوطة.', 'Zero rows: the text was read as one value, not a condition. That is the effect of bound parameters.') };
    return { ok: true, msg: LAB.t('رجّع ' + c.set.values.length + ' صفًا.', 'Returned ' + c.set.values.length + ' rows.') };
  },
  takeaway: {
    ar: 'الحقن مش ثغرة في قاعدة البيانات: هو خطأ في طريقة بناء الاستعلام. القاعدة الواحدة اللي تكفي: <b>لا تُلصق مدخل مستخدم في نص SQL أبدًا</b>. استخدم معاملات، وحدّد صلاحيات الحساب (لا تحذف ولا تقرأ جداول النظام)، وسجّل الاستعلامات الغريبة.',
    en: 'Injection is not a database vulnerability: it is a mistake in how the query is built. The one rule that suffices: <b>never paste user input into SQL text</b>. Use parameters, restrict the account\'s privileges (no deletes, no system tables), and log odd queries.'
  },
  sources: [
    { label: 'SQLite — prepared statements and binding', url: 'https://sqlite.org/c3ref/stmt.html' },
    { label: 'OWASP — SQL injection prevention', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html' }
  ]
});
