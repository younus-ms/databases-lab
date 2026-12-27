/* ---- station-61-isolation-levels.js ----
   المحطة 61: مستويات العزل: نفس السيناريو، أربع نتائج.
   الدرس: المستوى بيحدد أي شذوذ مسموح. جرّب الأربعة بنفس الخطوات. */
LAB.define({
  num: 61,
  cat: 'txn',
  title: { ar: 'مستويات العزل: جرّب الأربعة', en: 'Isolation levels: try all four' },
  subtitle: { ar: 'READ UNCOMMITTED → SNAPSHOT', en: 'READ UNCOMMITTED → SNAPSHOT' },
  card: {
    ar: 'نفس السيناريو بالحرف، وأربع مستويات: الفرق في اللي الجلسة التانية بتشوفه.',
    en: 'The identical scenario at four levels: the difference is what the second session sees.'
  },
  fact: {
    ar: 'مستوى العزل مش إعداد أداء: هو عقد بيحدد أي شذوذ مسموح. من الأضعف للأقوى: قراءة غير ملتزمة (كل الشذوذ مسموح) → قراءة ملتزمة (تمنع القذرة) → قابلة للتكرار (تمنع غير القابلة للتكرار) → لقطة (تمنع الأشباح كمان). والأقوى أغلى.',
    en: 'An isolation level is not a performance setting: it is a contract stating which anomalies are allowed. Weakest to strongest: read uncommitted (all allowed) → read committed (no dirty reads) → repeatable read (no non-repeatable reads) → snapshot (no phantoms either). Stronger costs more.'
  },
  mode: 'custom',
  setup: `CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price REAL NOT NULL);
INSERT INTO items (id,name,price) VALUES (1,'كيبورد',250.0),(2,'ماوس',120.0);`,
  task: {
    ar: 'شغّل الخطوات مرة في كل مستوى (غيّر المستوى من القائمة واضغط «أعد من الأول»). سجّل في كل مرة: هل B شافت الصف غير الملتزم؟ هل سعر A اتغيّر جوه معاملته؟ هل العدّاد زاد؟ وبعد كده اقرأ الخلاصة.',
    en: 'Run the steps once at each level (change the level, press Restart). Each time note: did B see the uncommitted row? did A\'s price change inside its transaction? did the count grow? Then read the takeaway.'
  },
  hint: {
    ar: 'السيناريو فيه ثلاث محاولات شذوذ في سلسلة: صف غير ملتزم، ثم تعديل صف مقروء، ثم صف جديد. كل مستوى بيوقف واحدة إضافية.',
    en: 'The scenario tries three anomalies in a row: an uncommitted row, then an edit to a read row, then a new row. Each level stops one more.'
  },
  init: function (api) {
    LAB.txnPlayer(api, {
      seed: api.station.setup,
      iso: 'read_committed',
      tables: ['items'],
      steps: [
        { s: 'A', op: 'begin', note: { ar: 'A تبدأ.', en: 'A begins.' } },
        { s: 'A', op: 'exec', sql: "INSERT INTO items (id,name,price) VALUES (3,'شاشة',900.0);", note: { ar: 'صف غير ملتزم — يظهر لـB فقط في مستوى القراءة غير الملتزمة.', en: 'An uncommitted row — visible to B only at read uncommitted.' } },
        { s: 'B', op: 'exec', sql: 'SELECT * FROM items;', note: { ar: 'هل ظهر الصف الثالث؟', en: 'Did the third row appear?' } },
        { s: 'A', op: 'exec', sql: 'SELECT price FROM items WHERE id = 1;', note: { ar: 'A قرأت 250.', en: 'A read 250.' } },
        { s: 'B', op: 'exec', sql: 'UPDATE items SET price = 300 WHERE id = 1;', note: { ar: 'B عدّلت السعر (والتزمت في الخطوة الجاية).', en: 'B changed the price (and commits next).' } },
        { s: 'B', op: 'commit', note: { ar: 'B التزمت.', en: 'B commits.' } },
        { s: 'A', op: 'exec', sql: 'SELECT price FROM items WHERE id = 1;', note: { ar: 'A قرأت تاني: 250 (لقطة/قابلة للتكرار) أم 300 (قراءة ملتزمة)؟', en: 'A reads again: 250 (snapshot/repeatable) or 300 (read committed)?' } },
        { s: 'A', op: 'exec', sql: "SELECT count(*) AS open_like FROM items WHERE price < 400;", note: { ar: 'عدّاد على نطاق: هل الصف الجديد دخل النطاق؟', en: 'A range count: did the new row enter the range?' } },
        { s: 'A', op: 'rollback', note: { ar: 'A تتراجع، ونرجع للحالة الملتزمة.', en: 'A rolls back; we return to the committed state.' } }
      ]
    });
  },
  takeaway: {
    ar: 'اختيار المستوى قرار عمل: لو تقرير مالي، لقطة. لو شاشة عرض بتتحمّل التأخير، قراءة ملتزمة. والأهم إنك تعرف إيه اللي مستواه الحالي بيسمح بيه — لأن الشذوذ مش بيقول إنه حصل.',
    en: 'Choosing a level is a business decision: a financial report wants a snapshot; a display screen can live with read committed. Above all, know what your current level permits — because an anomaly never announces itself.'
  },
  sources: [
    { label: 'SQLite — isolation', url: 'https://sqlite.org/isolation.html' },
    { label: 'SQL standard — isolation levels table', url: 'https://www.iso.org/standard/76583.html' }
  ]
});
