/* ---- station-93-consistency-models.js ----
   المحطة 93: نماذج الاتساق: قوي مقابل نهائي.
   الدرس: القراءة بعد الكتابة مباشرة: هل بتشوفها؟ الجواب بيعتمد على النموذج. */
LAB.define({
  num: 93,
  cat: 'nosql',
  title: { ar: 'الاتساق القوي مقابل النهائي', en: 'Strong versus eventual consistency' },
  subtitle: { ar: 'read-your-writes', en: 'read-your-writes' },
  card: {
    ar: 'كتبت قيمة، وقرأت بعدها فورًا من نسخة تانية. هتشوف الجديدة ولا القديمة؟',
    en: 'You wrote a value and immediately read from another replica. New or old?'
  },
  fact: {
    ar: 'الاتساق القوي معناه إن أي قراءة بعد الالتزام بتشوف التغيير. الاتساق النهائي معناه إن النسخ هتتفق «في النهاية» — وبين اللحظتين فيه نافذة قراءة قديمة. وضمانة `read-your-writes` بتضمن إن الكاتب يشوف كتابته هو، ولو النسخ التانية متأخرة.',
    en: 'Strong consistency means any read after commit sees the change. Eventual consistency means replicas converge "eventually" — and between those moments there is a stale window. Read-your-writes guarantees the writer sees their own write even while other replicas lag.'
  },
  setup: `CREATE TABLE primary_store (id INTEGER PRIMARY KEY, value TEXT NOT NULL, version INTEGER NOT NULL);
CREATE TABLE replica_store (id INTEGER PRIMARY KEY, value TEXT NOT NULL, version INTEGER NOT NULL);
INSERT INTO primary_store VALUES (1,'النسخة الأولى',1);
INSERT INTO replica_store VALUES (1,'النسخة الأولى',1);`,
  query: 'SELECT p.value AS primary_value, p.version AS primary_version, r.value AS replica_value, r.version AS replica_version FROM primary_store p JOIN replica_store r ON r.id = p.id;',
  rows: 4,
  task: {
    ar: 'اكتب في الأساسي: <code>UPDATE primary_store SET value = \'النسخة التانية\', version = 2 WHERE id = 1;</code> واقرأ من النسخة فورًا: هتلاقي القديمة (اتساق نهائي). بعدين طبّق المزامنة: <code>UPDATE replica_store SET value = (SELECT value FROM primary_store), version = (SELECT version FROM primary_store) WHERE id = 1;</code> وشوف النسختين اتفقوا.',
    en: 'Write to the primary: <code>UPDATE primary_store SET value = \'second version\', version = 2 WHERE id = 1;</code> and read the replica immediately: it is stale (eventual consistency). Then sync: <code>UPDATE replica_store SET value = (SELECT value FROM primary_store), version = (SELECT version FROM primary_store) WHERE id = 1;</code> and see them converge.'
  },
  hint: {
    ar: 'عمود `version` هو اللي بيسمح بحل التعارض: لو نسختان اتغيّروا، الأعلى إصدارًا بيفوز — أو الاتنين بيتسجّلوا للنقاش.',
    en: 'The `version` column is what allows conflict resolution: the higher version wins — or both are recorded for review.'
  },
  solution: "UPDATE primary_store SET value = 'النسخة التانية', version = 2 WHERE id = 1;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var r = c.session.db.exec('SELECT p.version, r.version FROM primary_store p JOIN replica_store r ON r.id = p.id');
    var pv = Number(r[0].values[0][0]), rv = Number(r[0].values[0][1]);
    if (pv !== rv) return { ok: true, msg: LAB.t('الأساسي على إصدار ' + pv + ' والنسخة على ' + rv + ' — نافذة الاتساق النهائي. أي قارئ على النسخة بيشوف قيمة قديمة لحد المزامنة.', 'The primary is at version ' + pv + ' and the replica at ' + rv + ' — the eventual-consistency window. Any reader on the replica sees the old value until it syncs.') };
    return { ok: true, msg: LAB.t('النسختان متطابقتان (إصدار ' + pv + '). اكتب في الأساسي عشان تشوف النافذة.', 'Both are at version ' + pv + '. Write to the primary to see the window.') };
  },
  takeaway: {
    ar: '«اتساق نهائي» مش كلمة تسويقية: هي وعد بإن النسخ هتتفق، مع الاعتراف بوجود نافذة. التطبيق لازم يتعامل مع النافذة: إما يقرأ من الأساسي بعد الكتابة (read-your-writes)، أو يعرض «قيد التحديث»، أو يقبل القديم. اللي مش مقبول: تعرض للمستخدم رقمًا قديمًا وتقول إنه حقيقي.',
    en: '"Eventual consistency" is not marketing: it promises convergence while admitting a window. The application must handle the window: read from the primary after writing (read-your-writes), show "updating", or accept the old value. What is not acceptable: showing a stale number as if it were real.'
  },
  sources: [
    { label: 'Vogels — Eventually consistent', url: 'https://dl.acm.org/doi/10.1145/1435417.1435432' },
    { label: 'SQLite — isolation and snapshots', url: 'https://sqlite.org/isolation.html' }
  ]
});
