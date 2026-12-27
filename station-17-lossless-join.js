/* ---- station-17-lossless-join.js ----
   المحطة 17: التحليل بلا فقدان.
   الدرس: التفكيك الصح بيرجّع نفس الجدول بالضبط. التفكيك الغلط بيخلق صفوفًا وهمية. */
LAB.define({
  num: 17,
  cat: 'design',
  title: { ar: 'التحليل بلا فقدان: رجّع الجدول ولاقيه زي ما هو', en: 'Lossless decomposition: rebuild it and compare' },
  subtitle: { ar: 'EXCEPT في الاتجاهين', en: 'EXCEPT both ways' },
  card: {
    ar: 'فكّك الجدول بطريقتين، وارجع اربطه، وقارن بالأصل. طريقة بتطلع 3 صفوف، وطريقة بتطلع 4.',
    en: 'Split the table two ways, join it back, compare with the original. One way gives 3 rows, the other gives 4.'
  },
  fact: {
    ar: 'التفكيك بلا فقدان معناه إن الربط الطبيعي (natural join) للجداول الناتجة بيرجّع <b>نفس</b> الصفوف الأصلية بالضبط. لو ظهرت صفوف زيادة، يبقى الربط اخترع معلومات ما كانتش موجودة.',
    en: 'A lossless decomposition means the natural join of the resulting tables returns <b>exactly</b> the original rows. If extra rows appear, the join invented information that was never there.'
  },
  setup: `CREATE TABLE r (
  a TEXT NOT NULL,
  b TEXT NOT NULL,
  c TEXT NOT NULL
);
INSERT INTO r (a,b,c) VALUES
  ('a1','b1','c1'),
  ('a2','b2','c1'),
  ('a3','b2','c2');`,
  query: 'SELECT * FROM r;',
  rows: 4,
  task: {
    ar: 'الاعتماد الصحيح هنا `a → b`. فكّك الجدول إلى <code>r1(a,b)</code> و<code>r2(a,c)</code> واربطهما، وقارن النتيجة بالأصل بـ`EXCEPT` في الاتجاهين. المطلوب: صفر صفوف ناقصة وصفر صفوف زيادة. بعدين اضغط زر <b>فكّك على b</b> وشوف الفرق.',
    en: 'The real dependency here is `a → b`. Decompose into <code>r1(a,b)</code> and <code>r2(a,c)</code>, join them, and compare with the original using `EXCEPT` in both directions. Target: zero missing and zero spurious rows. Then press <b>split on b</b> and see the difference.'
  },
  hint: {
    ar: 'المقارنة: `SELECT count(*) FROM (SELECT a,b,c FROM r EXCEPT SELECT r1.a, r1.b, r2.c FROM r1 JOIN r2 ON r1.a=r2.a)` — ونفس الشيء بالعكس. الربط على `a` (مفتاح في الجدولين) هو اللي بيضمن عدم الفقدان.',
    en: 'Comparison: `SELECT count(*) FROM (SELECT a,b,c FROM r EXCEPT SELECT r1.a, r1.b, r2.c FROM r1 JOIN r2 ON r1.a=r2.a)` — and the same the other way. Joining on `a` (a key in both parts) is what guarantees no loss.'
  },
  solution: "CREATE TABLE r1 (a TEXT PRIMARY KEY, b TEXT NOT NULL);\nCREATE TABLE r2 (a TEXT PRIMARY KEY, c TEXT NOT NULL);\nINSERT INTO r1 SELECT a, b FROM r;\nINSERT INTO r2 SELECT a, c FROM r;\nSELECT\n  (SELECT count(*) FROM (\n     SELECT a,b,c FROM r\n     EXCEPT\n     SELECT r1.a, r1.b, r2.c FROM r1 JOIN r2 ON r1.a = r2.a)) AS missing,\n  (SELECT count(*) FROM (\n     SELECT r1.a, r1.b, r2.c FROM r1 JOIN r2 ON r1.a = r2.a\n     EXCEPT\n     SELECT a,b,c FROM r)) AS spurious;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || c.set.values.length !== 1) return { ok: false, msg: LAB.t('المطلوب صف واحد بعمودين: missing و spurious.', 'Expected one row with two columns: missing and spurious.') };
    var r = c.set.values[0];
    if (Number(r[0]) === 0 && Number(r[1]) === 0) {
      return { ok: true, msg: LAB.t('تحليل بلا فقدان: صفر ناقص وصفر زائد. الربط على `a` رجّع الجدول الأصلي بالحرف. جرّب زر «فكّك على b» وشوف الصفوف الوهمية.', 'Lossless: zero missing, zero spurious. Joining on `a` rebuilt the table exactly. Now press "split on b" to see the phantom rows.') };
    }
    return { ok: false, msg: LAB.t('missing=' + r[0] + '، spurious=' + r[1] + '. لو الاتنين صفر يبقى التفكيك سليم.', 'missing=' + r[0] + ', spurious=' + r[1] + '. Both zero means the decomposition is lossless.') };
  },
  tools: function (ctx) {
    var api = ctx.api, h = LAB.h;
    var box = h.el('div', 'ctl');
    box.innerHTML = '<div class="ctl-head"><span class="ctl-label">' + LAB.t('تفكيك بديل', 'Alternative split') + '</span></div>';
    var b = h.el('button', 'btn ghost small', LAB.t('فكّك على b (بفقدان)', 'Split on b (lossy)'));
    b.addEventListener('click', function () {
      ctx.run("DROP TABLE IF EXISTS s1; DROP TABLE IF EXISTS s2;\nCREATE TABLE s1 (a TEXT, b TEXT);\nCREATE TABLE s2 (b TEXT, c TEXT);\nINSERT INTO s1 SELECT a,b FROM r;\nINSERT INTO s2 SELECT b,c FROM r;\nSELECT (SELECT count(*) FROM (SELECT a,b,c FROM r EXCEPT SELECT s1.a, s1.b, s2.c FROM s1 JOIN s2 ON s1.b = s2.b)) AS missing,\n       (SELECT count(*) FROM (SELECT s1.a, s1.b, s2.c FROM s1 JOIN s2 ON s1.b = s2.b EXCEPT SELECT a,b,c FROM r)) AS spurious;");
    });
    var row = h.el('div', 'runbar'); row.appendChild(b);
    box.appendChild(row);
    api.panel.appendChild(box);
  },
  takeaway: {
    ar: 'مش أي تفكيك بيحافظ على المعلومة. الشرط: العمود المشترك في الربط لازم يكون <b>مفتاحًا</b> في أحد الجزئين. لو ربطت على عمود مش مميّز، كل صف بيتضاعف بعدد نظرائه، والنتيجة بتحتوي صفوفًا ما كانتش موجودة — بيانات مخترعة تبدو معقولة.',
    en: 'Not every split preserves information. The rule: the common column you join on must be a <b>key</b> in one of the parts. Join on a non-unique column and every row multiplies by its matches, producing rows that never existed — invented data that looks plausible.'
  },
  sources: [
    { label: 'Elmasri & Navathe — lossless-join decomposition', url: 'https://www.pearson.com/store/p/fundamentals-of-database-systems/P100000857483' },
    { label: 'SQLite — EXCEPT operator', url: 'https://sqlite.org/lang_select.html#compound' }
  ]
});
