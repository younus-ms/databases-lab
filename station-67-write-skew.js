/* ---- station-67-write-skew.js ----
   المحطة 67: الكتابة الملتوية (write skew).
   الدرس: جلستان بتقرأ نفس المجموعة، كل واحدة بتكتب صفًا مختلفًا، والقاعدة العامة بتتكسر. */
LAB.define({
  num: 67,
  cat: 'txn',
  title: { ar: 'الكتابة الملتوية: كل واحدة صح، والمجموع غلط', en: 'Write skew: each write is fine, the total is broken' },
  subtitle: { ar: 'القاعدة على مجموعة مش على صف', en: 'a rule about a set, not a row' },
  card: {
    ar: 'شرط «طبيبين على الأقل في الوردية». الاتنين قرأوا 2، وكل واحد سجّل خروجه. النتيجة: صفر.',
    en: 'The rule: at least two doctors on call. Both read 2, each signs off. Result: zero.'
  },
  fact: {
    ar: 'الكتابة الملتوية بتحصل لما القاعدة بتخص <b>مجموعة صفوف</b>، وكل معاملة بتعدّل صفًا مختلفًا. مفيش تعارض على مستوى الصف (كل واحدة كتبت صفًا مش مكتوب)، فالقفل المتفائل ما بيلتقطهاش — ولازم قيد على مستوى أعلى (تسلسلي، أو قيد قاعدة بيانات، أو قفل المجموعة).',
    en: 'Write skew happens when the rule concerns <b>a set of rows</b> and each transaction edits a different row. There is no row-level conflict (each wrote an untouched row), so optimistic locking misses it — you need a higher-level guarantee (serializable, a database constraint, or locking the set).'
  },
  mode: 'custom',
  setup: `CREATE TABLE oncall (id INTEGER PRIMARY KEY, doctor TEXT NOT NULL, on_call INTEGER NOT NULL DEFAULT 1);
INSERT INTO oncall (id,doctor,on_call) VALUES (1,'د.منى',1),(2,'د.علي',1),(3,'د.سارة',0);`,
  task: {
    ar: 'شغّل في مستوى «لقطة»: A بتقرأ عدد المناوبين (2)، B بتقرأ نفس الرقم، A بتسجّل خروجها، B بتسجّل خروجه، والاتنين بيتلزموا. النتيجة: صفر مناوبين، والقاعدة «اثنين على الأقل» اتكسرت. لاحظ إن مفيش خطأ في أي خطوة.',
    en: 'Run at SNAPSHOT: A reads the on-call count (2), B reads the same, A signs off, B signs off, both commit. Result: zero on call, and the "at least two" rule is broken. Note that no single step errored.'
  },
  hint: {
    ar: 'الحلول: قيد `CHECK` مستحيل يعبّر عن شرط على مجموعة في SQLite، فالحل قفل الصفوف المعنية (`BEGIN IMMEDIATE` + تحديث المجموعة)، أو جدول عدّاد مركزي بتحديث مشروط، أو مستوى تسلسلي.',
    en: 'Fixes: a `CHECK` cannot express a set-wide rule in SQLite, so either lock the relevant rows (`BEGIN IMMEDIATE` plus touching the set), keep a central counter row with a conditional update, or use serializable isolation.'
  },
  init: function (api) {
    LAB.txnPlayer(api, {
      seed: api.station.setup,
      iso: 'snapshot',
      tables: ['oncall'],
      steps: [
        { s: 'A', op: 'begin', note: { ar: 'A تبدأ.', en: 'A begins.' } },
        { s: 'A', op: 'exec', sql: 'SELECT count(*) AS on_call FROM oncall WHERE on_call = 1;', note: { ar: 'A قرأت 2 — القاعدة متحققة.', en: 'A read 2 — the rule holds.' } },
        { s: 'B', op: 'begin', note: { ar: 'B تبدأ.', en: 'B begins.' } },
        { s: 'B', op: 'exec', sql: 'SELECT count(*) AS on_call FROM oncall WHERE on_call = 1;', note: { ar: 'B قرأت 2 كمان.', en: 'B also read 2.' } },
        { s: 'A', op: 'exec', sql: 'UPDATE oncall SET on_call = 0 WHERE id = 1;', note: { ar: 'A سجّلت خروجها — صف مختلف عن اللي B هتكتبه.', en: 'A signs off — a different row from the one B will write.' } },
        { s: 'B', op: 'exec', sql: 'UPDATE oncall SET on_call = 0 WHERE id = 2;', note: { ar: 'B سجّلت خروجها.', en: 'B signs off.' } },
        { s: 'A', op: 'commit', note: { ar: 'A التزمت.', en: 'A commits.' } },
        { s: 'B', op: 'commit', note: { ar: 'B التزمت. النتيجة النهائية: صفر مناوبين.', en: 'B commits. Final state: zero on call.' } }
      ]
    });
  },
  takeaway: {
    ar: 'الكتابة الملتوية أخطر من التعارض العادي لأنها صامتة: كل معاملة شافت حالة متسقة، وكل كتابة مشروعة، والنتيجة النهائية بتكسر قاعدة العمل. الحل دايمًا: حوّل القاعدة إلى شيء يقدر المحرّك يشوفه (صف عدّاد، قيد فريد، قفل مجموعة) بدل ما تعتمد على قراءة ثم كتابة.',
    en: 'Write skew is more dangerous than an ordinary conflict because it is silent: each transaction saw a consistent state, each write is legitimate, and the final state breaks a business rule. The fix is always to turn the rule into something the engine can see (a counter row, a unique constraint, locking the set) instead of read-then-write.'
  },
  sources: [
    { label: 'SQLite — isolation and serializability', url: 'https://sqlite.org/isolation.html' },
    { label: 'SQL standard — serializable isolation', url: 'https://www.iso.org/standard/76583.html' }
  ]
});
