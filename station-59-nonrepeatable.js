/* ---- station-59-nonrepeatable.js ----
   المحطة 59: القراءة غير القابلة للتكرار.
   الدرس: نفس الاستعلام، في نفس المعاملة، وبيرجّع قيمة مختلفة. */
LAB.define({
  num: 59,
  cat: 'txn',
  title: { ar: 'قراءتان في معاملة واحدة، وقيمتان', en: 'Two reads in one transaction, two answers' },
  subtitle: { ar: 'Non-repeatable read', en: 'non-repeatable read' },
  card: {
    ar: 'A قرأت الاسم، B عدّلته والتزمت، A قرأت تاني: الاسم اتغيّر جوه نفس المعاملة.',
    en: 'A reads a name, B updates and commits, A reads again: the name changed inside the same transaction.'
  },
  fact: {
    ar: 'القراءة غير القابلة للتكرار معناها إن نفس الصف بيتغيّر بين قراءتين داخل نفس المعاملة. في مستوى «قراءة ملتزمة» ده مسموح؛ وفي «قابلة للتكرار» و«لقطة» ممنوع، لأن الجلسة بتشتغل على نسخة ثابتة.',
    en: 'A non-repeatable read means the same row changes between two reads inside one transaction. READ COMMITTED allows it; REPEATABLE READ and SNAPSHOT forbid it because the session works on a fixed snapshot.'
  },
  mode: 'custom',
  setup: `CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price REAL NOT NULL);
INSERT INTO items (id,name,price) VALUES (1,'كيبورد',250.0),(2,'ماوس',120.0);`,
  task: {
    ar: 'شغّل الخطوات في مستوى «قراءة ملتزمة»: A هتقرأ 250، ثم B تغيّر السعر لـ300 وتلتزم، ثم A تقرأ تاني: 300. نفس المعاملة، وقيمتان. بعدين غيّر المستوى لـ«قابلة للتكرار» وأعد: A هتفضل تشوف 250.',
    en: 'Run the steps at READ COMMITTED: A reads 250, B changes the price to 300 and commits, then A reads again: 300. One transaction, two answers. Then switch to REPEATABLE READ and restart: A keeps seeing 250.'
  },
  hint: {
    ar: 'لاحظ إن A ما عملتش حاجة غلط. المشكلة إن قرارها (مثلًا «السعر أقل من 280، اطلب») اتغيّر تحت رجليها.',
    en: 'A did nothing wrong. The problem is that its decision (say "price under 280, order it") changed under its feet.'
  },
  init: function (api) {
    LAB.txnPlayer(api, {
      seed: api.station.setup,
      iso: 'read_committed',
      tables: ['items'],
      steps: [
        { s: 'A', op: 'begin', note: { ar: 'A تبدأ معاملة لتحسب فاتورة.', en: 'A begins a transaction to build an invoice.' } },
        { s: 'A', op: 'exec', sql: 'SELECT id, name, price FROM items WHERE id = 1;', note: { ar: 'A قرأت السعر 250.', en: 'A read the price 250.' } },
        { s: 'B', op: 'begin', note: { ar: 'B تبدأ معاملة.', en: 'B begins.' } },
        { s: 'B', op: 'exec', sql: 'UPDATE items SET price = 300 WHERE id = 1;', note: { ar: 'B رفعت السعر.', en: 'B raised the price.' } },
        { s: 'B', op: 'commit', note: { ar: 'B التزمت.', en: 'B commits.' } },
        { s: 'A', op: 'exec', sql: 'SELECT id, name, price FROM items WHERE id = 1;', note: { ar: 'A قرأت تاني: 300. نفس المعاملة، وقيمة مختلفة.', en: 'A reads again: 300. Same transaction, different value.' } },
        { s: 'A', op: 'commit', note: { ar: 'A التزمت — والفاتورة فيها رقمين مختلفين لنفس البند.', en: 'A commits — and the invoice holds two different prices for one line.' } }
      ]
    });
  },
  takeaway: {
    ar: 'لو المعاملة بتقرأ نفس البيانات أكتر من مرة وبتاخد قرارًا، فالمستوى مهم. الحلول: مستوى أعلى (قابلة للتكرار/لقطة)، أو قراءة واحدة وتخزين النتيجة، أو قفل الصف اللي بتقرأه. القرار بيعتمد على تكلفة الخطأ مش على تفضيل.',
    en: 'If a transaction reads the same data more than once and then decides, the level matters. Options: a higher level (repeatable read / snapshot), read once and keep the value, or lock the row you read. The choice depends on the cost of the error, not on taste.'
  },
  sources: [
    { label: 'SQLite — BEGIN IMMEDIATE and isolation', url: 'https://sqlite.org/lang_transaction.html' },
    { label: 'SQL standard — isolation levels', url: 'https://www.iso.org/standard/76583.html' }
  ]
});
