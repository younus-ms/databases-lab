/* ---- station-92-cap.js ----
   المحطة 92: CAP: إيه اللي بتختاره وقت الانقسام؟
   الدرس: عند انقطاع الشبكة، إما ترفض (اتساق) أو تجيب بيانات قديمة (توافر). بالأرقام. */
LAB.define({
  num: 92,
  cat: 'nosql',
  title: { ar: 'CAP: الاتساق أم التوافر وقت الانقسام', en: 'CAP: consistency or availability during a partition' },
  subtitle: { ar: 'قاعدتان، واختيار واحد', en: 'two nodes, one choice' },
  card: {
    ar: 'قاعدتان منفصلتان، والشبكة بينهم مقطوعة. اقرأ من التانية وشوف البيانات القديمة.',
    en: 'Two nodes and the link between them is down. Read from the second and see stale data.'
  },
  fact: {
    ar: 'نظرية CAP بتقول: عند انقسام الشبكة (P) لازم تختار بين الاتساق (C: ترفض القراءة) والتوافر (A: تجيب آخر نسخة موجودة). مش «تختار اتنين من تلاتة» — الـP بتحصل غصبًا، والاختيار الحقيقي بين C وA وقتها.',
    en: 'CAP says: during a network partition (P) you must choose between consistency (C: refuse the read) and availability (A: serve the last copy you have). It is not "pick two of three" — P happens whether you like it or not, and the real choice is C versus A at that moment.'
  },
  setup: `CREATE TABLE node_a (id INTEGER PRIMARY KEY, item TEXT NOT NULL, qty INTEGER NOT NULL, updated TEXT NOT NULL);
CREATE TABLE node_b (id INTEGER PRIMARY KEY, item TEXT NOT NULL, qty INTEGER NOT NULL, updated TEXT NOT NULL);
INSERT INTO node_a (id,item,qty,updated) VALUES (1,'كيبورد',10,'2026-12-26 10:00');
INSERT INTO node_b (id,item,qty,updated) VALUES (1,'كيبورد',10,'2026-12-26 10:00');`,
  query: 'SELECT (SELECT qty FROM node_a WHERE id = 1) AS node_a_qty, (SELECT qty FROM node_b WHERE id = 1) AS node_b_qty, (SELECT updated FROM node_a WHERE id = 1) AS a_updated, (SELECT updated FROM node_b WHERE id = 1) AS b_updated;',
  rows: 4,
  task: {
    ar: 'القاعدتان متطابقتان. اكتب في A: <code>UPDATE node_a SET qty = 8, updated = \'10:05\' WHERE id = 1;</code> — الشبكة مقطوعة، فالتغيير مش بيوصل B. اقرأ من B: هتلاقي 10 (قديمة). ده اختيار A (توافر). بعدها جرّب «إصلاح الانقسام»: <code>UPDATE node_b SET qty = (SELECT qty FROM node_a), updated = (SELECT updated FROM node_a) WHERE id = 1;</code>',
    en: 'The nodes agree. Write to A: <code>UPDATE node_a SET qty = 8, updated = \'10:05\' WHERE id = 1;</code> — the link is down, so the change never reaches B. Read B: it says 10 (stale). That is choosing availability. Then repair: <code>UPDATE node_b SET qty = (SELECT qty FROM node_a), updated = (SELECT updated FROM node_a) WHERE id = 1;</code>'
  },
  hint: {
    ar: 'الاختيار التاني (اتساق) معناه: B ترفض القراءة وتقول «مش متأكد». في الكود: `SELECT ... WHERE synced = 1` — لو مش متزامن، بلاش تجيب.',
    en: 'The other choice (consistency) means B refuses to answer: "I am not sure". In code: only serve rows marked as synced.'
  },
  solution: "UPDATE node_a SET qty = 8, updated = '10:05' WHERE id = 1;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var r = c.session.db.exec('SELECT (SELECT qty FROM node_a WHERE id=1), (SELECT qty FROM node_b WHERE id=1)');
    var a = Number(r[0].values[0][0]), b = Number(r[0].values[0][1]);
    if (a !== b) return { ok: true, msg: LAB.t('الانقسام ظاهر بالأرقام: A = ' + a + ' وB = ' + b + '. أي قارئ على B بياخد بيانات قديمة — ده ثمن التوافر. أصلح بمزامنة يدوية أو اقبل التأخير كسياسة.', 'The partition is visible in the numbers: A = ' + a + ' and B = ' + b + '. Any reader on B gets stale data — the price of availability. Repair with a manual sync, or accept the lag as policy.') };
    return { ok: true, msg: LAB.t('القاعدتان متطابقتان (A = B = ' + a + '). اكتب في A بس عشان تشوف الانقسام.', 'Both nodes agree (A = B = ' + a + '). Write to A only to see the partition.') };
  },
  takeaway: {
    ar: 'قرار CAP عمليًا: هل تفضل ترفض الطلب، ولا تجيب بيانات قديمة؟ لرصيد بنكي: ارفض. لعدد إعجابات: هات القديم. الاختيار ده بيتكتب في التصميم، ومش بيتصلّح بكود لاحق. وأغلب الأنظمة بتختار «توافر + اتساق نهائي» وتحتاج آلية حل تعارض واضحة.',
    en: 'CAP in practice: refuse the request, or serve stale data? For a bank balance: refuse. For a like counter: serve the old number. That choice belongs in the design, not in later code. Most systems pick "availability plus eventual consistency" and then need an explicit conflict-resolution mechanism.'
  },
  sources: [
    { label: 'Brewer — CAP twelve years later', url: 'https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/' },
    { label: 'SQLite — ATTACH (two databases)', url: 'https://sqlite.org/lang_attach.html' }
  ]
});
