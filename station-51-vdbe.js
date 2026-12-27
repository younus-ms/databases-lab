/* ---- station-51-vdbe.js ----
   المحطة 51: اقرأ كود المحرّك (VDBE).
   الدرس: EXPLAIN بيوريك البرنامج الفعلي: OpenRead، SeekGE، Column، ResultRow. */
LAB.define({
  num: 51,
  cat: 'engine',
  title: { ar: 'كود الآلة الافتراضية: اللي المحرّك بينفّذه فعلًا', en: 'The virtual machine code the engine actually runs' },
  subtitle: { ar: 'EXPLAIN (VDBE)', en: 'EXPLAIN (VDBE)' },
  card: {
    ar: 'قبل ما يشغّل استعلامك، SQLite بيترجمه لبرنامج صغير. شوفه سطرًا سطرًا.',
    en: 'Before running your query, SQLite compiles it into a small program. Read it line by line.'
  },
  fact: {
    ar: '`EXPLAIN` (من غير QUERY PLAN) بيرجّع برنامج الآلة الافتراضية: قائمة أوامر بأرقامها. `OpenRead` بيفتح الجدول أو الفهرس، `SeekGE` بينزل للقيمة، `Column` بيقرأ عمودًا، `Next` بينتقل للصف التالي، `ResultRow` بيبعت الصف للنتيجة. عدد الصفوف اللي `Next` بيتنفّذ فيها هو عدد الصفوف المقروءة.',
    en: '`EXPLAIN` (without QUERY PLAN) returns the virtual-machine program: a numbered list of opcodes. `OpenRead` opens the table or index, `SeekGE` descends to the value, `Column` reads a column, `Next` advances to the next row, `ResultRow` emits the row. How often `Next` runs is how many rows are read.'
  },
  setup: `CREATE TABLE items (
  id   INTEGER PRIMARY KEY,
  sku  TEXT NOT NULL,
  qty  INTEGER NOT NULL
);
INSERT INTO items (id,sku,qty)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 20000)
  SELECT i, 'SKU-' || printf('%05d', i), i % 100 FROM n;
CREATE INDEX idx_items_sku ON items(sku);`,
  query: "EXPLAIN SELECT id, qty FROM items WHERE sku = 'SKU-03133';",
  rows: 6,
  task: {
    ar: 'شغّل: هتشوف برنامج المحرّك كامل. ابحث في النتيجة عن <code>OpenRead</code> (فتح الفهرس)، <code>SeekGE</code> (النزول للقيمة)، <code>Next</code> (الصف التالي)، <code>ResultRow</code> (إخراج الصف). بعدين استبدل الشرط بعمود غير مفهرس (<code>WHERE qty = 42</code>) وقارن: هتلاقي <code>Rewind</code> و<code>Next</code> بيتلفّوا على كل الصفوف.',
    en: 'Run it: you get the full program. Find <code>OpenRead</code> (open the index), <code>SeekGE</code> (descend to the value), <code>Next</code> (next row), <code>ResultRow</code> (emit the row). Then switch the condition to an unindexed column (<code>WHERE qty = 42</code>) and compare: you will see <code>Rewind</code> and <code>Next</code> looping over every row.'
  },
  hint: {
    ar: 'العمود `comment` في النتيجة بيشرح كل أمر. ركّز على الأوامر اللي جوه حلقة (بين `Rewind`/`SeekGE` و`Next`): دي اللي بتتكرّر لكل صف.',
    en: 'The `comment` column explains each opcode. Focus on the opcodes inside the loop (between `Rewind`/`SeekGE` and `Next`): those repeat per row.'
  },
  solution: "EXPLAIN SELECT id, qty FROM items WHERE sku = 'SKU-03133';",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set || !/opcode/.test(c.set.columns.join(',').toLowerCase())) return { ok: false, msg: LAB.t('شغّل EXPLAIN (مش EXPLAIN QUERY PLAN) عشان تشوف البرنامج.', 'Run EXPLAIN (not EXPLAIN QUERY PLAN) to see the program.') };
    var ops = c.set.values.map(function (r) { return String(r[1]); });
    if (ops.indexOf('SeekGE') >= 0 || ops.indexOf('SeekGT') >= 0) return { ok: true, msg: LAB.t('البرنامج فيه SeekGE: المحرّك بينزل للقيمة مباشرة، والحلقة بتلف على الصفوف المطابقة بس. ده الفرق بين «بحث» و«مسح» على مستوى الكود.', 'The program contains SeekGE: the engine descends to the value and loops only over matches. That is the difference between a seek and a scan at the code level.') };
    if (ops.indexOf('Rewind') >= 0) return { ok: true, msg: LAB.t('البرنامج فيه Rewind: حلقة على الجدول كله (مسح). قارنها بـSeekGE في النسخة المفهرسة.', 'The program contains Rewind: a loop over the whole table (a scan). Compare it with SeekGE in the indexed version.') };
    return { ok: true, msg: LAB.t('البرنامج اتعرض. دوّر على SeekGE أو Rewind.', 'The program is shown. Look for SeekGE or Rewind.') };
  },
  takeaway: {
    ar: 'خطة التنفيذ ملخّص، والـVDBE هو الكود. لما تحتاج تفهم «ليه ده بطيء» بدقة، اقرأ البرنامج: فيه حلقة ولا قفزة؟ فيه فرز (SorterOpen) ولا لأ؟ فيه فحص نوع لكل صف؟ ده مستوى الفهم اللي بيفرّق بين تخمين وحل.',
    en: 'The query plan is a summary; the VDBE is the code. When you need to know precisely why something is slow, read the program: is there a loop or a jump? A sort (SorterOpen) or not? A type check per row? That is the level of understanding that separates guessing from fixing.'
  },
  sources: [
    { label: 'SQLite — EXPLAIN and the VDBE', url: 'https://sqlite.org/opcode.html' },
    { label: 'SQLite — the VDBE (architecture)', url: 'https://sqlite.org/arch.html#vdbe' }
  ]
});
