/* ---- station-60-phantom.js ----
   المحطة 60: الصفوف الشبحية.
   الدرس: نفس العدّاد، ونفس الشرط، ورقم مختلف — لأن صفًا جديدًا دخل النطاق. */
LAB.define({
  num: 60,
  cat: 'txn',
  title: { ar: 'الصفوف الشبحية: صف جديد بيغيّر العدّ', en: 'Phantoms: a new row changes the count' },
  subtitle: { ar: 'Phantom read', en: 'phantom read' },
  card: {
    ar: 'A عدّت الطلبات المفتوحة (2). B أضافت طلبًا مفتوحًا. A عدّت تاني: 3.',
    en: 'A counted open orders (2). B added an open order. A counted again: 3.'
  },
  fact: {
    ar: 'الشبح (phantom) مش تعديل صف موجود، ده <b>ظهور صف جديد</b> يطابق نفس الشرط. عشان كده القفل على الصفوف المقروءة مش بيمنعه: الصف الجديد ما كانش موجود وقت القفل. منعه بيحتاج قفل نطاق (range lock) أو لقطة.',
    en: 'A phantom is not an edited row: it is <b>a new row appearing</b> that matches the same predicate. Locking the rows you read cannot stop it, because the new row did not exist when you locked. Preventing it needs a range lock or a snapshot.'
  },
  mode: 'custom',
  setup: `CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT NOT NULL, status TEXT NOT NULL, total REAL NOT NULL);
INSERT INTO orders (id,customer,status,total) VALUES
  (1,'منى','open',100.0),(2,'علي','open',50.0),(3,'سارة','closed',70.0);`,
  task: {
    ar: 'شغّل في مستوى «قراءة ملتزمة»: A عدّت الطلبات المفتوحة = 2، ثم B أضافت طلبًا مفتوحًا والتزمت، ثم A عدّت تاني = 3. بعدين جرّب مستوى «لقطة» وأعد: العدّ يفضل 2، والصف الجديد مش ظاهر لـA.',
    en: 'Run at READ COMMITTED: A counts open orders = 2, B adds an open order and commits, A counts again = 3. Then try the SNAPSHOT level and restart: the count stays 2 and the new row is invisible to A.'
  },
  hint: {
    ar: 'الفرق بين الشبح والقراءة غير القابلة للتكرار: التانية صف موجود اتغيّر، والشبح صف جديد ظهر. الاتنين بيفرقوا في التصميم لأن علاجهما مختلف.',
    en: 'Phantom versus non-repeatable read: the latter edits an existing row, the former adds a new one. They differ in design because the fixes differ.'
  },
  init: function (api) {
    LAB.txnPlayer(api, {
      seed: api.station.setup,
      iso: 'read_committed',
      tables: ['orders'],
      steps: [
        { s: 'A', op: 'begin', note: { ar: 'A تبدأ تقريرًا.', en: 'A starts a report.' } },
        { s: 'A', op: 'exec', sql: "SELECT count(*) AS open_orders FROM orders WHERE status = 'open';", note: { ar: 'العدّ: 2.', en: 'Count: 2.' } },
        { s: 'B', op: 'begin', note: { ar: 'B تبدأ.', en: 'B begins.' } },
        { s: 'B', op: 'exec', sql: "INSERT INTO orders (id,customer,status,total) VALUES (4,'عمر','open',80.0);", note: { ar: 'B أضافت طلبًا مفتوحًا.', en: 'B added an open order.' } },
        { s: 'B', op: 'commit', note: { ar: 'B التزمت.', en: 'B commits.' } },
        { s: 'A', op: 'exec', sql: "SELECT count(*) AS open_orders FROM orders WHERE status = 'open';", note: { ar: 'العدّ: 3. صف شبح دخل النطاق.', en: 'Count: 3. A phantom entered the range.' } },
        { s: 'A', op: 'commit', note: { ar: 'A التزمت — والتقرير فيه رقمين لنفس السؤال.', en: 'A commits — the report holds two answers to one question.' } }
      ]
    });
  },
  takeaway: {
    ar: 'الشبح هو السبب إن تقارير «العدد» و«المجموع» بتتغيّر أثناء التشغيل. لو التقرير لازم يكون متسقًا، اقرأه في معاملة واحدة بمستوى لقطة (أو قفل النطاق)، أو خُد نسخة احتياطية واشتغل عليها. ولا تحاول «تحلّها» بقراءة تانية — القراءة التانية هي المشكلة.',
    en: 'Phantoms are why count and total reports shift while running. If a report must be consistent, read it in one snapshot transaction (or a range lock), or work from a backup copy. And do not "fix" it with another read — the second read is the problem.'
  },
  sources: [
    { label: 'SQLite — isolation and snapshot reads', url: 'https://sqlite.org/isolation.html' },
    { label: 'SQL standard — phantom reads', url: 'https://www.iso.org/standard/76583.html' }
  ]
});
