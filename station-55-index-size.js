/* ---- station-55-index-size.js ----
   المحطة 55: حجم الفهرس: الصفحات اللي بتدفعها.
   الدرس: كل فهرس بياخد صفحات على القرص. القياس من PRAGMA page_count. */
LAB.define({
  num: 55,
  cat: 'engine',
  title: { ar: 'حجم الفهرس: بتدفع مساحة كام؟', en: 'Index size: how many pages do you pay for?' },
  subtitle: { ar: 'PRAGMA page_count', en: 'PRAGMA page_count' },
  card: {
    ar: 'قياس حقيقي: صفحات الملف قبل الفهارس وبعدها. الفرق هو المساحة اللي دفعتها.',
    en: 'A real measurement: the file\'s page count before and after the indexes. The difference is what you paid.'
  },
  fact: {
    ar: 'الملف بيتكوّن من صفحات بحجم ثابت (افتراضيًا 4096 بايت). `PRAGMA page_count` بيرجّع عدد الصفحات، والضرب في حجم الصفحة بيديك الحجم. الفهرس بيضيف صفحات، وكل صفحة إضافية بتتحمّل في النسخ الاحتياطي والذاكرة.',
    en: 'The file is made of fixed-size pages (4,096 bytes by default). `PRAGMA page_count` returns the page count; multiply by page size for the size. An index adds pages, and every page costs in backups and memory.'
  },
  setup: `CREATE TABLE readings (
  id     INTEGER PRIMARY KEY,
  sensor TEXT NOT NULL,
  kind   TEXT NOT NULL,
  value  REAL NOT NULL,
  note   TEXT NOT NULL
);
INSERT INTO readings (id,sensor,kind,value,note)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 50000)
  SELECT i, printf('S%06d', i % 5000), CASE i % 4 WHEN 0 THEN 'temp' WHEN 1 THEN 'hum' WHEN 2 THEN 'press' ELSE 'volt' END,
         (i % 1000) / 10.0, 'ملاحظة تشغيلية للقراءة رقم ' || i
  FROM n;`,
  query: 'SELECT (SELECT count(*) FROM readings) AS rows, (SELECT * FROM pragma_page_count()) AS pages, (SELECT * FROM pragma_page_size()) AS page_size;',
  rows: 3,
  task: {
    ar: 'سجّل عدد الصفحات دلوقتي (جدول بلا فهارس). بعدين اضغط زر <b>أنشئ ثلاثة فهارس</b> وشغّل نفس الاستعلام: عدد الصفحات هيزيد. احسب الفرق بالبايت: (صفحات بعد − قبل) × 4096.',
    en: 'Note the page count now (no indexes). Then press <b>create three indexes</b> and run the same query: the page count grows. Compute the difference in bytes: (after − before) × 4,096.'
  },
  hint: {
    ar: 'الفهرس على عمود نصي طويل بيكلّف أكتر من فهرس على عدد صحيح. ده سبب إن اختيار الأعمدة اللي تتفهرس أهم من عددها.',
    en: 'An index on a long text column costs more than one on an integer. That is why choosing which columns to index matters more than how many.'
  },
  solution: 'SELECT (SELECT count(*) FROM readings) AS rows, (SELECT * FROM pragma_page_count()) AS pages, (SELECT * FROM pragma_page_size()) AS page_size;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (c.set && c.set.columns.length === 3) {
      var pages = Number(c.set.values[0][1]), ps = Number(c.set.values[0][2]);
      return { ok: true, msg: LAB.t('الملف دلوقتي ' + LAB.fmt(pages) + ' صفحة = ' + (pages * ps / 1024 / 1024).toFixed(2) + ' ميجابايت. ضيف الفهارس وقارن الرقم ده — الفرق هو المساحة اللي دفعتها.', 'The file is now ' + LAB.fmt(pages) + ' pages = ' + (pages * ps / 1024 / 1024).toFixed(2) + ' MB. Add the indexes and compare this number — the difference is the space you paid.') };
    }
    return { ok: true, msg: LAB.t('راجع الرقم اللي ظهر.', 'Check the number returned.') };
  },
  tools: function (ctx) {
    var api = ctx.api, h = LAB.h;
    var box = h.el('div', 'ctl');
    box.innerHTML = '<div class="ctl-head"><span class="ctl-label">' + LAB.t('أدوات المحطة', 'Station tools') + '</span></div>';
    var b1 = h.el('button', 'btn ghost small', LAB.t('أنشئ ثلاثة فهارس', 'Create three indexes'));
    var b2 = h.el('button', 'btn ghost small', LAB.t('امسح الفهارس', 'Drop them'));
    b1.addEventListener('click', function () {
      var s = ctx.session();
      s.run('CREATE INDEX IF NOT EXISTS i_sensor ON readings(sensor); CREATE INDEX IF NOT EXISTS i_kind ON readings(kind); CREATE INDEX IF NOT EXISTS i_value ON readings(value);');
      ctx.run(ctx.editor.value);
    });
    b2.addEventListener('click', function () {
      var s = ctx.session();
      s.run('DROP INDEX IF EXISTS i_sensor; DROP INDEX IF EXISTS i_kind; DROP INDEX IF EXISTS i_value;');
      ctx.run(ctx.editor.value);
    });
    var row = h.el('div', 'runbar'); row.appendChild(b1); row.appendChild(b2);
    box.appendChild(row);
    api.panel.appendChild(box);
  },
  takeaway: {
    ar: 'الفهرس بيحل مشكلة قراءة وبيخلق مشكلة مساحة وكتابة. في المشاريع الحقيقية المساحة بتتحوّل لتكلفة: نسخ احتياطي أطول، ذاكرة أكبر، واستعادة أبطأ. عشان كده بنحذف الفهارس غير المستخدمة، وبنقيس قبل ما نضيف.',
    en: 'An index solves a read problem and creates a space and write problem. In real projects space becomes cost: longer backups, more memory, slower restores. That is why we drop unused indexes and measure before adding.'
  },
  sources: [
    { label: 'SQLite — PRAGMA page_count', url: 'https://sqlite.org/pragma.html#pragma_page_count' },
    { label: 'SQLite — database file format (pages)', url: 'https://sqlite.org/fileformat2.html' }
  ]
});
