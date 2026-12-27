/* ---- station-36-ranking.js ----
   المحطة 36: ROW_NUMBER وRANK وDENSE_RANK.
   الدرس: مع التعادل، الثلاثة بيدّوا ثلاثة ترتيبين مختلفين. الفرق حقيقي ومحسوب. */
LAB.define({
  num: 36,
  cat: 'query',
  title: { ar: 'ثلاثة ترتيبين لنفس الدرجات', en: 'Three rankings for the same scores' },
  subtitle: { ar: 'ROW_NUMBER / RANK / DENSE_RANK', en: 'ROW_NUMBER / RANK / DENSE_RANK' },
  card: {
    ar: 'درجتان متعادلتان: ROW_NUMBER بيفرّق بينهما، RANK بيسيب فراغًا، DENSE_RANK بيكمّل من غير فراغ.',
    en: 'Two tied scores: ROW_NUMBER splits them, RANK leaves a gap, DENSE_RANK continues without one.'
  },
  fact: {
    ar: '`ROW_NUMBER` بيرقّم الصفوف واحد واحد (والتعادل بيتحلّ عشوائيًا). `RANK` بيدي نفس الرقم للمتعادلين ويقفز بالرقم اللي بعده (1,1,3). `DENSE_RANK` بيدي نفس الرقم ويكمّل من غير قفز (1,1,2).',
    en: '`ROW_NUMBER` numbers rows one by one (ties broken arbitrarily). `RANK` gives tied rows the same number then skips (1,1,3). `DENSE_RANK` gives the same number without skipping (1,1,2).'
  },
  setup: `CREATE TABLE scores (id INTEGER PRIMARY KEY, name TEXT NOT NULL, score INTEGER NOT NULL);
INSERT INTO scores (id,name,score) VALUES
  (1,'منى', 90),
  (2,'علي', 90),
  (3,'سارة',80),
  (4,'هدى', 80),
  (5,'عمر', 70),
  (6,'ندى', 60);`,
  query: 'SELECT name, score FROM scores ORDER BY score DESC;',
  rows: 4,
  task: {
    ar: 'اكتب استعلامًا يرجّع الاسم والدرجة و<code>row_number()</code> و<code>rank()</code> و<code>dense_rank()</code>، مرتبًا بالدرجة تنازليًا. المطلوب تشوف الثلاثة جنب بعض: 1,2,3,4,5,6 مقابل 1,1,3,3,5,6 مقابل 1,1,2,2,3,4.',
    en: 'Write a query returning name, score and <code>row_number()</code>, <code>rank()</code>, <code>dense_rank()</code>, ordered by score descending. You should see all three side by side: 1..6 versus 1,1,3,3,5,6 versus 1,1,2,2,3,4.'
  },
  hint: {
    ar: '`SELECT name, score, row_number() OVER (ORDER BY score DESC) rn, rank() OVER (ORDER BY score DESC) rk, dense_rank() OVER (ORDER BY score DESC) dr FROM scores;`',
    en: '`SELECT name, score, row_number() OVER (ORDER BY score DESC) rn, rank() OVER (ORDER BY score DESC) rk, dense_rank() OVER (ORDER BY score DESC) dr FROM scores;`'
  },
  solution: 'SELECT name, score,\n       row_number() OVER (ORDER BY score DESC) AS rn,\n       rank()       OVER (ORDER BY score DESC) AS rk,\n       dense_rank() OVER (ORDER BY score DESC) AS dr\nFROM scores\nORDER BY score DESC, name;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || c.set.columns.length < 5) return { ok: false, msg: LAB.t('المطلوب 5 أعمدة: الاسم، الدرجة، والثلاثة ترتيبين.', 'Five columns: name, score and the three rankings.') };
    var rows = c.set.values.slice().sort(function (a, b) { return Number(b[1]) - Number(a[1]); });
    // ROW_NUMBER بين المتعادلين عشوائي بحكم المحرّك: نتحقق إنه تبديل كامل 1..6.
    var rnSet = rows.map(function (r) { return Number(r[2]); }).sort(function (a, b) { return a - b; }).join(',');
    var rk = rows.map(function (r) { return Number(r[3]); }).join(',');
    var dr = rows.map(function (r) { return Number(r[4]); }).join(',');
    if (rnSet === '1,2,3,4,5,6' && rk === '1,1,3,3,5,6' && dr === '1,1,2,2,3,4') {
      return { ok: true, msg: LAB.t('تمام: ROW_NUMBER مفيش تعادل، RANK فيه فراغ (3 بعد 1,1)، DENSE_RANK بيكمّل (2). اختار على حسب السؤال: «ترتيب» ولا «مركز» ولا «عدد المراكز».', 'Correct: ROW_NUMBER has no ties, RANK leaves a gap (3 after 1,1), DENSE_RANK continues (2). Choose by question: an ordering, a position, or a count of distinct positions.') };
    }
    return { ok: false, msg: LAB.t('الترتيبين: ' + rnSet + ' | ' + rk + ' | ' + dr + '. المتوقع 1..6 | 1,1,3,3,5,6 | 1,1,2,2,3,4.', 'Rankings: ' + rnSet + ' | ' + rk + ' | ' + dr + '. Expected 1..6 | 1,1,3,3,5,6 | 1,1,2,2,3,4.') };
  },
  takeaway: {
    ar: '«مين الأول؟» سؤال ملتبس: ROW_NUMBER بيرتّب، RANK بيدي المركز (مع فراغات زي المسابقات)، DENSE_RANK بيعدّ المراكز. الاختيار الغلط بيظهر في تقرير: «التاني» مش دايماً رقم 2.',
    en: '"Who is first?" is an ambiguous question: ROW_NUMBER orders, RANK gives a position (with competition-style gaps), DENSE_RANK counts positions. The wrong choice shows up in reports: "second" is not always row 2.'
  },
  sources: [
    { label: 'SQLite — window functions (ranking)', url: 'https://sqlite.org/windowfunctions.html#builtins' },
    { label: 'SQL standard — RANK / DENSE_RANK', url: 'https://www.iso.org/standard/76583.html' }
  ]
});
