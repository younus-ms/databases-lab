/* ---- station-82-partition-pruning.js ----
   المحطة 82: تقليم الأقسام.
   الدرس: الشرط على الشهر لازم يستبعد الأجزاء التانية. شوف الخطة: كام جزء اتقرأ؟ */
LAB.define({
  num: 82,
  cat: 'ops',
  title: { ar: 'تقليم الأقسام: متقرأش اللي مش محتاجه', en: 'Partition pruning: skip what you do not need' },
  subtitle: { ar: 'الخطة بتقول كام جزء', en: 'the plan counts the parts' },
  card: {
    ar: 'عرض بيجمع 6 أجزاء شهرية. استعلام عن شهر واحد: الخطة بتقرأ جزءًا واحدًا ولا الستة؟',
    en: 'A view over six monthly parts. A query for one month: does the plan read one part or all six?'
  },
  fact: {
    ar: 'التقليم (pruning) معناه إن المحرّك يتجاهل الأجزاء اللي شرطها مستحيل. في SQLite العرض بيتحوّل لـ`UNION ALL`، فالتقليم بيحصل لو كل جزء معرّف بشرط صريح في تعريفه (`WHERE at LIKE \'2026-12-%\'`) — عندها المُحسِّن بيشيل الفروع المستحيلة.',
    en: 'Pruning means the engine skips parts whose condition cannot match. In SQLite a view becomes `UNION ALL`, so pruning works when each part carries an explicit condition in its definition (`WHERE at LIKE \'2026-12-%\'`) — then the optimizer removes impossible branches.'
  },
  setup: `CREATE TABLE e01 (id INTEGER PRIMARY KEY, at TEXT NOT NULL);
CREATE TABLE e02 (id INTEGER PRIMARY KEY, at TEXT NOT NULL);
CREATE TABLE e03 (id INTEGER PRIMARY KEY, at TEXT NOT NULL);
INSERT INTO e01 SELECT i, '2026-01-' || printf('%02d', (i % 28) + 1) FROM (WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 2000) SELECT i FROM n);
INSERT INTO e02 SELECT i, '2026-02-' || printf('%02d', (i % 28) + 1) FROM (WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 2000) SELECT i FROM n);
INSERT INTO e03 SELECT i, '2026-03-' || printf('%02d', (i % 28) + 1) FROM (WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 2000) SELECT i FROM n);
CREATE VIEW events AS
  SELECT * FROM e01 WHERE at LIKE '2026-01-%'
  UNION ALL SELECT * FROM e02 WHERE at LIKE '2026-02-%'
  UNION ALL SELECT * FROM e03 WHERE at LIKE '2026-03-%';`,
  query: "SELECT count(*) AS n FROM events WHERE at LIKE '2026-02-%';",
  rows: 4,
  task: {
    ar: 'شغّل الاستعلام وشوف الخطة: هتلاقي فرعًا واحدًا فقط (e02) ظاهر، والفرعين التانيين اتشالوا. ده التقليم. جرّب تشيل شرط الشهر من تعريف أحد الأجزاء (`SELECT * FROM e01` بلا شرط) وأعد: الخطة هتقرأ الجزء ده كله في كل استعلام.',
    en: 'Run it and read the plan: only one branch (e02) appears; the other two are gone. That is pruning. Try removing the month condition from one part definition (`SELECT * FROM e01` with no condition) and rerun: the plan will read that whole part every time.'
  },
  hint: {
    ar: 'الشرط في تعريف الجزء هو اللي بيسمح للمُحسِّن يشيله. من غيره، المحرّك لازم يقرأه ويتحقق.',
    en: 'The condition inside the part definition is what lets the optimizer drop it. Without it, the engine must read and check.'
  },
  solution: "SELECT count(*) AS n FROM events WHERE at LIKE '2026-02-%';",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var plan = (c.plan || []).map(function (p) { return p.detail; }).join(' | ');
    var scans = (plan.match(/SCAN e0\d/g) || []).length;
    if (scans <= 1) return { ok: true, msg: LAB.t('الخطة بتقرأ جزءًا واحدًا (' + scans + ' مسح) — التقليم شغّال.', 'The plan reads one part (' + scans + ' scan) — pruning is working.') };
    return { ok: true, msg: LAB.t('الخطة بتقرأ ' + scans + ' أجزاء. لو الأجزاء معرّفة بشرط شهر صريح، المفروض يقل العدد.', 'The plan reads ' + scans + ' parts. With explicit month conditions in each part, that number should drop.') };
  },
  takeaway: {
    ar: 'التقسيم من غير تقليم بيبقى تكلفة زيادة: بتقرأ كل الأجزاء وبتجمّعهم. التقليم بيحتاج شرطًا صريحًا في تعريف كل جزء، وسؤالًا في الاستعلام يطابقه. ولو الشرط مش على مفتاح التقسيم، مفيش تقليم — وده أهم ما تراجعه قبل ما تقسّم.',
    en: 'Partitioning without pruning is pure overhead: you read every part and union them. Pruning needs an explicit condition in each part definition and a matching predicate in the query. If the predicate is not on the partition key, there is no pruning — the first thing to check before partitioning.'
  },
  sources: [
    { label: 'SQLite — compound SELECT (UNION ALL)', url: 'https://sqlite.org/lang_select.html#compound' },
    { label: 'SQLite — query optimizer', url: 'https://sqlite.org/optoverview.html' }
  ]
});
