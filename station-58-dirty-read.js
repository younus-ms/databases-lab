/* ---- station-58-dirty-read.js ----
   المحطة 58: القراءة القذرة.
   الدرس: أخطر شذوذ: تقرأ بيانات ما اتلزمتش، وبعد التراجع تبقى وهمًا. */
LAB.define({
  num: 58,
  cat: 'txn',
  title: { ar: 'القراءة القذرة: بيانات ما اتلزمتش', en: 'Dirty read: data that was never committed' },
  subtitle: { ar: 'أخطر شذوذ عزل', en: 'the worst isolation anomaly' },
  card: {
    ar: 'جلسة تقرأ صفًا كتبته جلسة تانية ولسه ما التزمتش. لو التانية تراجعت، القراءة كانت وهم.',
    en: 'A session reads a row another session wrote and never committed. If the other rolls back, the read was a ghost.'
  },
  fact: {
    ar: 'القراءة القذرة معناها إن جلسة بتشوف تغييرات جلسة تانية <b>قبل الالتزام</b>. ولو التانية تراجعت، الجلسة الأولى بنت قرارها على بيانات مش موجودة. عشان كده أدنى مستوى عزل في معظم المحرّكات بيمنعها.',
    en: 'A dirty read means a session sees another session\'s changes <b>before commit</b>. If that session rolls back, the first one acted on data that never existed. That is why most engines\' minimum isolation level prevents it.'
  },
  mode: 'custom',
  setup: `CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
INSERT INTO items (id,name) VALUES (1,'كيبورد'),(2,'ماوس');`,
  task: {
    ar: 'المستوى مضبوط على «قراءة غير ملتزمة». شغّل الخطوات: B هتشوف صفًا كتبته A قبل الالتزام، وبعد تراجع A الصف يختفي. بعدين غيّر المستوى إلى «قراءة ملتزمة» واضغط «أعد من الأول» وشغّل تاني: B ما هتشوفش حاجة.',
    en: 'The level is set to READ UNCOMMITTED. Run the steps: B sees a row A wrote before committing, and after A rolls back the row vanishes. Then switch the level to READ COMMITTED, press Restart, and run again: B sees nothing.'
  },
  hint: {
    ar: 'الشذوذ مش في المحرّك، في المستوى. غيّر المستوى وشغّل نفس السيناريو بالحرف — ده الفرق بين مستوى ومستوى.',
    en: 'The anomaly is not the engine, it is the level. Change the level and run the identical scenario — that is what levels mean.'
  },
  init: function (api) {
    LAB.txnPlayer(api, {
      seed: api.station.setup,
      iso: 'read_uncommitted',
      tables: ['items'],
      steps: [
        { s: 'A', op: 'begin', note: { ar: 'A تبدأ معاملة.', en: 'A begins.' } },
        { s: 'A', op: 'exec', sql: "INSERT INTO items (id,name) VALUES (3,'شاشة');", note: { ar: 'صف غير ملتزم. في المستوى الحالي، بيظهر لـB فورًا.', en: 'An uncommitted row. At this level it appears to B immediately.' } },
        { s: 'B', op: 'exec', sql: 'SELECT * FROM items;', note: { ar: 'قراءة قذرة: B شافت صفًا ما اتلزمش.', en: 'A dirty read: B saw a row that was never committed.' } },
        { s: 'A', op: 'rollback', note: { ar: 'A تراجعت: الصف ما كانش موجود أصلًا.', en: 'A rolls back: the row never existed.' } },
        { s: 'B', op: 'exec', sql: 'SELECT * FROM items;', note: { ar: 'الصف اختفى — وB كانت بنت على بيانات وهمية.', en: 'The row is gone — B had built on data that was never real.' } }
      ]
    });
  },
  takeaway: {
    ar: 'القراءة القذرة بتحصل في أنظمة نادرة جدًا (ومحرّكات بتسمح بيها لأسباب أداء). في التطبيقات الحقيقية، الخطر الأقرب هو قراءة ذاكرة تخزين مؤقت (cache) أو نسخة (replica) متأخرة — نفس الفكرة: بيانات مش مؤكدة بتُستخدم كأنها حقيقة.',
    en: 'True dirty reads are rare (some engines allow them for speed). In real applications the nearer risk is reading a cache or a lagging replica — the same idea: unconfirmed data treated as fact.'
  },
  sources: [
    { label: 'SQLite — isolation and locking', url: 'https://sqlite.org/lockingv3.html' },
    { label: 'SQL standard — isolation levels (ISO/IEC 9075)', url: 'https://www.iso.org/standard/76583.html' }
  ]
});
