/* ---- station-70-anomaly-detector.js ----
   المحطة 70: كاشف الشذوذ: اختر المستوى وشوف.
   الدرس: نفس الحمل، أربعة مستويات، وتقرير يقول أي شذوذ ظهر. */
LAB.define({
  num: 70,
  cat: 'txn',
  title: { ar: 'كاشف الشذوذ: أي شذوذ ظهر في المستوى ده؟', en: 'Anomaly detector: which anomaly appeared?' },
  subtitle: { ar: 'حمل واحد، أربعة مستويات', en: 'one workload, four levels' },
  card: {
    ar: 'حمل فيه ثلاثة اختبارات: قراءة قذرة، قراءة غير قابلة للتكرار، وشبح. شغّله في كل مستوى وقارن.',
    en: 'A workload with three tests: dirty read, non-repeatable read, phantom. Run it at each level and compare.'
  },
  fact: {
    ar: 'كل مستوى عزل بيمنع مجموعة شذوذ محدّدة. الفكرة العملية إنك تختبر مستواك بحمل حقيقي، مش تثق في الجدول النظري: المحرّكات بتختلف في التفاصيل، واللي مضمون في مستوى معين في محرّك ممكن يكون مختلفًا في غيره.',
    en: 'Each isolation level forbids a specific set of anomalies. The practical idea is to test your level with a real workload instead of trusting the theory table: engines differ in details, and what a level guarantees in one engine may differ in another.'
  },
  mode: 'custom',
  setup: `CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price REAL NOT NULL);
INSERT INTO items (id,name,price) VALUES (1,'كيبورد',250.0),(2,'ماوس',120.0);`,
  task: {
    ar: 'شغّل الحمل مرة في كل مستوى (غيّر المستوى من القائمة واضغط «أعد من الأول»). في كل مرة: هل ظهر الصف غير الملتزم لـB؟ هل تغيّر السعر جوه معاملة A؟ هل زاد العدّاد بعد التزام B؟ قارن الأربعة.',
    en: 'Run the workload once per level (change the level, press Restart). Each time: did B see the uncommitted row? did the price change inside A\'s transaction? did the count grow after B committed? Compare the four.'
  },
  hint: {
    ar: 'الترتيب من الأضعف للأقوى: غير ملتزمة → ملتزمة → قابلة للتكرار → لقطة. كل مستوى بيقفل بابًا واحدًا إضافيًا.',
    en: 'Weakest to strongest: uncommitted → committed → repeatable → snapshot. Each level closes one more door.'
  },
  init: function (api) {
    LAB.txnPlayer(api, {
      seed: api.station.setup,
      iso: 'read_committed',
      tables: ['items'],
      steps: [
        { s: 'A', op: 'begin', note: { ar: 'اختبار 1: القراءة القذرة.', en: 'Test 1: dirty read.' } },
        { s: 'A', op: 'exec', sql: "INSERT INTO items (id,name,price) VALUES (3,'شاشة',900.0);", note: { ar: 'صف غير ملتزم.', en: 'An uncommitted row.' } },
        { s: 'B', op: 'exec', sql: 'SELECT count(*) AS rows_seen FROM items;', note: { ar: 'B شافت 3؟ يبقى قراءة قذرة ظهرت.', en: 'Did B see 3? Then a dirty read appeared.' } },
        { s: 'A', op: 'rollback', note: { ar: 'A تراجعت.', en: 'A rolls back.' } },
        { s: 'A', op: 'begin', note: { ar: 'اختبار 2: القراءة غير القابلة للتكرار.', en: 'Test 2: non-repeatable read.' } },
        { s: 'A', op: 'exec', sql: 'SELECT price FROM items WHERE id = 1;', note: { ar: 'A قرأت 250.', en: 'A read 250.' } },
        { s: 'B', op: 'exec', sql: 'UPDATE items SET price = 300 WHERE id = 1;', note: { ar: 'B عدّلت.', en: 'B updated.' } },
        { s: 'B', op: 'commit', note: { ar: 'B التزمت.', en: 'B commits.' } },
        { s: 'A', op: 'exec', sql: 'SELECT price FROM items WHERE id = 1;', note: { ar: 'A قرأت 300؟ يبقى غير قابلة للتكرار ظهرت.', en: 'Did A read 300? Then a non-repeatable read appeared.' } },
        { s: 'A', op: 'rollback', note: { ar: 'A تراجعت.', en: 'A rolls back.' } },
        { s: 'A', op: 'begin', note: { ar: 'اختبار 3: الشبح.', en: 'Test 3: phantom.' } },
        { s: 'A', op: 'exec', sql: 'SELECT count(*) AS cheap FROM items WHERE price < 400;', note: { ar: 'A عدّت الصفوف الرخيصة.', en: 'A counted cheap rows.' } },
        { s: 'B', op: 'exec', sql: "INSERT INTO items (id,name,price) VALUES (4,'كابل',30.0);", note: { ar: 'B أضافت صفًا يدخل النطاق.', en: 'B added a row inside the range.' } },
        { s: 'B', op: 'commit', note: { ar: 'B التزمت.', en: 'B commits.' } },
        { s: 'A', op: 'exec', sql: 'SELECT count(*) AS cheap FROM items WHERE price < 400;', note: { ar: 'العدّ زاد؟ يبقى شبح ظهر.', en: 'Did the count grow? Then a phantom appeared.' } },
        { s: 'A', op: 'rollback', note: { ar: 'خلاص: قارن النتائج في الأربع مستويات.', en: 'Done: compare the four levels.' } }
      ]
    });
  },
  takeaway: {
    ar: 'كاشف الشذوذ أداة تفاوض مع الفريق: بدل جدال نظري، شغّل الحمل في المستوى المطلوب واعرض النتيجة. ولو المستوى الحالي بيسمح بشذوذ مؤثر على العمل، القرار مش «نغيّر الإعداد» بس — لازم نغيّر شكل المعاملة أو نضيف قيدًا.',
    en: 'An anomaly detector is a negotiation tool for the team: instead of a theoretical argument, run the workload at the level in question and show the result. And if the current level permits an anomaly that hurts the business, the answer is not only "change the setting" — it is changing the transaction shape or adding a constraint.'
  },
  sources: [
    { label: 'SQLite — isolation levels in practice', url: 'https://sqlite.org/isolation.html' },
    { label: 'SQL standard — anomaly definitions', url: 'https://www.iso.org/standard/76583.html' }
  ]
});
