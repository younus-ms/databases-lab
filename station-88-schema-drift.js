/* ---- station-88-schema-drift.js ----
   المحطة 88: انحراف المخطّط بين نسختين.
   الدرس: قاعدتان «نفس التطبيق» وبمخطّطين مختلفين. قارن sqlite_master بنفسك. */
LAB.define({
  num: 88,
  cat: 'ops',
  title: { ar: 'انحراف المخطّط: نسختان مختلفتان', en: 'Schema drift: two versions, two schemas' },
  subtitle: { ar: 'قارن sqlite_master', en: 'compare sqlite_master' },
  card: {
    ar: 'قاعدة قديمة وقاعدة جديدة على نفس الاتصال. اعرف الفرق بالضبط قبل الترحيل.',
    en: 'An old and a new database on the same connection. Know the exact difference before migrating.'
  },
  fact: {
    ar: 'انحراف المخطّط (schema drift) هو اختلاف الجداول والأعمدة والقيود بين بيئتين. في SQLite المخطّط مخزّن كنص في `sqlite_master`، فالمقارنة ممكنة باستعلام. وفي الإنتاج بيحصل الانحراف بسبب ترحيل اتنسى أو اتطبّق على بيئة واحدة.',
    en: 'Schema drift is a difference in tables, columns and constraints between two environments. In SQLite the schema is stored as text in `sqlite_master`, so it can be compared with a query. In production drift comes from a migration that was forgotten or applied to only one environment.'
  },
  setup: `ATTACH DATABASE ':memory:' AS v2;
-- النسخة القديمة (main)
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT);
INSERT INTO customers VALUES (1,'منى','0100');
-- النسخة الجديدة (v2) بعد ترحيل
CREATE TABLE v2.customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT, email TEXT, created TEXT NOT NULL DEFAULT (datetime('now')));
INSERT INTO v2.customers (id,name,phone,email) VALUES (1,'منى','0100','mona@example.com');`,
  query: "SELECT name, type, sql FROM main.sqlite_master WHERE type = 'table';",
  rows: 4,
  task: {
    ar: 'شغّل: تعريف جدول النسخة القديمة. بعدين شغّل نفس الاستعلام على <code>v2.sqlite_master</code> وقارن: أعمدة email وcreated موجودة في الجديدة بس. وأخيرًا اكتب استعلامًا يطلع الفرق في أسماء الأعمدة بين النسختين باستخدام <code>pragma_table_info</code>.',
    en: 'Run it: the old table definition. Then run the same query on <code>v2.sqlite_master</code> and compare: email and created exist only in the new one. Finally write a query that lists the column-name differences between the two versions using <code>pragma_table_info</code>.'
  },
  hint: {
    ar: '`SELECT name FROM pragma_table_info(\'customers\') EXCEPT SELECT name FROM pragma_table_info(\'v2.customers\')` بيدي الأعمدة الناقصة في v2، والعكس بيدي الزيادة.',
    en: '`SELECT name FROM pragma_table_info(\'customers\') EXCEPT SELECT name FROM pragma_table_info(\'v2.customers\')` gives columns missing in v2; the reverse gives the additions.'
  },
  solution: "SELECT 'only_in_v2' AS side, name FROM (SELECT name FROM pragma_table_info('v2.customers') EXCEPT SELECT name FROM pragma_table_info('customers'))\nUNION ALL\nSELECT 'only_in_main', name FROM (SELECT name FROM pragma_table_info('customers') EXCEPT SELECT name FROM pragma_table_info('v2.customers'));",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    var names = c.set.values.map(function (r) { return String(r[1]); }).sort().join(',');
    if (names === 'created,email') return { ok: true, msg: LAB.t('الفرق بالظبط: عمودان في v2 (email وcreated) وزيادة صفر في القديمة. ده الفرق اللي لازم الترحيل يغطّيه.', 'Exactly: two columns in v2 (email and created), none added to the old one. That is the gap the migration must close.') };
    return { ok: true, msg: LAB.t('الأعمدة المختلفة: ' + names + '.', 'Differing columns: ' + names + '.') };
  },
  takeaway: {
    ar: 'انحراف المخطّط بيخلق أعطالًا غريبة: كود بيدور على عمود موجود في بيئة ومسيوب في تانية. الحل: ترحيلات مرقّمة ومسجّلة (migrations) تُطبَّق آليًا، وفحص دوري يقارن المخطّط بين البيئات. المقارنة نفسها استعلام بسيط — الإهمال هو المشكلة.',
    en: 'Schema drift produces strange failures: code expects a column that exists in one environment and not another. The fix: numbered, recorded migrations applied automatically, plus a periodic schema comparison across environments. The comparison itself is a simple query — neglect is the problem.'
  },
  sources: [
    { label: 'SQLite — schema table (sqlite_master)', url: 'https://sqlite.org/schematab.html' },
    { label: 'SQLite — pragma_table_info', url: 'https://sqlite.org/pragma.html#pragma_table_info' }
  ]
});
