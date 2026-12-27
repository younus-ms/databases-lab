/* ---- station-100-columnar.js ----
   المحطة 100: التخزين العمودي وتحسين الاستعلام.
   الدرس: نفس البيانات صفوفًا وأعمدة. استعلام على عمود واحد: مين بيقرأ أقل؟ */
LAB.define({
  num: 100,
  cat: 'analytics',
  title: { ar: 'التخزين العمودي: اقرأ العمود اللي تحتاجه', en: 'Columnar storage: read the column you need' },
  subtitle: { ar: 'صفوف مقابل أعمدة', en: 'rows versus columns' },
  card: {
    ar: 'نفس 40,000 قراءة: جدول عريض، أو جدول لكل عمود. مجموع عمود واحد بس.',
    en: 'The same 40,000 readings: one wide table, or one table per column. Sum a single column.'
  },
  fact: {
    ar: 'التخزين الصفّي بيقرأ الصف كاملًا (كل الأعمدة) حتى لو محتاج عمودًا واحدًا. التخزين العمودي بيخزّن كل عمود منفصلًا، فالاستعلام التحليلي بيقرأ العمود المطلوب فقط — أقل بايتات، أسرع، وضغط أفضل. التكلفة: الكتابة والتحديث أصعب، والاستعلام اللي محتاج كل الأعمدة أبطأ.',
    en: 'Row storage reads whole rows (all columns) even when one column is needed. Columnar storage keeps each column separately, so an analytical query reads only the needed column — fewer bytes, faster, better compression. The cost: writes and updates are harder, and queries needing all columns are slower.'
  },
  setup: `CREATE TABLE wide (id INTEGER PRIMARY KEY, sensor TEXT NOT NULL, kind TEXT NOT NULL, note TEXT NOT NULL, value REAL NOT NULL);
INSERT INTO wide (id,sensor,kind,note,value)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 40000)
  SELECT i, 'S' || (i % 500), 'k' || (i % 7), 'ملاحظة طويلة رقم ' || i || ' بتخص القراءة دي ومش محتاجينها في التحليل', (i % 1000) / 10.0 FROM n;
CREATE TABLE col_value (id INTEGER PRIMARY KEY, value REAL NOT NULL);
CREATE TABLE col_sensor (id INTEGER PRIMARY KEY, sensor TEXT NOT NULL);
CREATE TABLE col_kind (id INTEGER PRIMARY KEY, kind TEXT NOT NULL);
CREATE TABLE col_note (id INTEGER PRIMARY KEY, note TEXT NOT NULL);
INSERT INTO col_value SELECT id, value FROM wide;
INSERT INTO col_sensor SELECT id, sensor FROM wide;
INSERT INTO col_kind SELECT id, kind FROM wide;
INSERT INTO col_note SELECT id, note FROM wide;`,
  query: 'SELECT sum(value) AS total FROM wide;',
  rows: 4,
  task: {
    ar: 'شغّل: مجموع value من الجدول العريض (بيقرأ الصف كامل، بما فيه عمود الملاحظات الطويل). بعدين شغّل <code>SELECT sum(value) FROM col_value;</code> — نفس الرقم من جدول عمود واحد. قارن الزمن والصفحات.',
    en: 'Run it: sum(value) from the wide table (reading whole rows, including the long note column). Then run <code>SELECT sum(value) FROM col_value;</code> — the same number from a single-column table. Compare time and pages.'
  },
  hint: {
    ar: 'الفارق الحقيقي بيظهر مع أعمدة نصية طويلة وأعداد كبيرة. في محرّكات عمودية حقيقية بيزيد كمان الضغط (قيم متشابهة جنب بعض بتتضغط أفضل).',
    en: 'The gap widens with long text columns and large row counts. Real columnar engines add compression on top (similar values stored together compress better).'
  },
  solution: 'SELECT sum(value) AS total FROM col_value;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || !c.set.values.length) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    var a = Number(c.set.values[0][0]);
    var b = Number(c.session.db.exec('SELECT sum(value) FROM wide')[0].values[0][0]);
    if (Math.abs(a - b) < 0.001) return { ok: true, msg: LAB.t('نفس المجموع (' + Math.round(a) + ') في ' + LAB.ms(c.res.ms) + ' من جدول عمود واحد. ده جوهر التخزين العمودي: اقرأ اللي تحتاجه بس.', 'Same total (' + Math.round(a) + ') in ' + LAB.ms(c.res.ms) + ' from a single-column table. That is the essence of columnar storage: read only what you need.') };
    return { ok: false, msg: LAB.t('المجموعان مختلفان: ' + a + ' و' + b + '.', 'Totals differ: ' + a + ' and ' + b + '.') };
  },
  takeaway: {
    ar: 'التصميم بيتبع السؤال: لو أسئلتك تحليلية على أعمدة قليلة، التخزين العمودي (أو فهرس مغطّي) بيقلّل القراءة بشكل كبير. ولو أسئلتك تشغيلية على صف كامل، التخزين الصفّي أفضل. وقبل أي تحسين: اقرأ الخطة، وقِس، وبعدها قرّر.',
    en: 'Design follows the question: analytical queries over few columns favour columnar storage (or a covering index) by cutting reads massively; operational whole-row queries favour row storage. And before any optimisation: read the plan, measure, then decide.'
  },
  sources: [
    { label: 'SQLite — query planner and covering indexes', url: 'https://sqlite.org/queryplanner.html' },
    { label: 'Stonebraker — C-Store / column-oriented DBMS', url: 'https://dl.acm.org/doi/10.14778/1687553.1687555' }
  ]
});
