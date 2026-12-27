/* ---- station-94-redis.js ----
   المحطة 94: Redis: الهياكل والتكلفة.
   الدرس: قائمة وحاشية ومجموعة وzset — كل واحدة بتحل سؤالًا، وتكلفتها مختلفة. */
LAB.define({
  num: 94,
  cat: 'nosql',
  title: { ar: 'Redis: أربع هياكل، أربعة أسئلة', en: 'Redis: four structures, four questions' },
  subtitle: { ar: 'list / hash / set / zset', en: 'list / hash / set / zset' },
  card: {
    ar: 'قائمة للترتيب، حاشية لحقول كيان، مجموعة للعضوية، وzset للترتيب بدرجة.',
    en: 'A list for order, a hash for an entity, a set for membership, a zset for ranking by score.'
  },
  fact: {
    ar: 'Redis مخزن مفاتيح-قيم بهياكل جاهزة: `LIST` (ترتيب إدراج)، `HASH` (حقول كيان)، `SET` (عضوية فريدة)، `ZSET` (ترتيب بدرجة). التكلفة: القوائم والمجموعات عملياتها O(1) في الأطراف، والبحث داخل `LIST` بـO(n) — عشان كده الترتيب بالدرجة محتاج `ZSET`.',
    en: 'Redis is a key-value store with built-in structures: `LIST` (insertion order), `HASH` (entity fields), `SET` (unique membership), `ZSET` (ranking by score). Cost matters: list and set operations are O(1) at the ends, searching inside a `LIST` is O(n) — which is why ranking by score needs a `ZSET`.'
  },
  setup: `-- نمذجة هياكل Redis في جدول واحد: كل صف عنصر، والعمود kind بيحدد الهيكل.
CREATE TABLE redis_like (key TEXT NOT NULL, kind TEXT NOT NULL, member TEXT, score REAL, pos INTEGER, PRIMARY KEY (key, kind, member));
-- LIST: قائمة انتظار (pos = الترتيب)
INSERT INTO redis_like (key,kind,member,pos) VALUES ('queue','list','job-1',1),('queue','list','job-2',2),('queue','list','job-3',3);
-- HASH: كيان بحقول
INSERT INTO redis_like (key,kind,member,score) VALUES ('user:10','hash','name',NULL),('user:10','hash','email',NULL),('user:10','hash','visits',42);
-- SET: أعضاء فريدون
INSERT INTO redis_like (key,kind,member) VALUES ('tags','set','sql'),('tags','set','index'),('tags','set','plan');
-- ZSET: ترتيب بدرجة
INSERT INTO redis_like (key,kind,member,score) VALUES ('board','zset','منى',900),('board','zset','علي',1200),('board','zset','سارة',1100);`,
  query: "SELECT kind, count(*) AS items FROM redis_like GROUP BY kind;",
  rows: 4,
  task: {
    ar: 'شغّل: كل هيكل وعدد عناصره. بعدين: (1) اطلب أول عنصر في قائمة الانتظار بـ<code>ORDER BY pos LIMIT 1</code>، (2) اقرأ حقلًا واحدًا من الحاشية، (3) اعرض أعضاء المجموعة بدون تكرار، (4) رتّب zset بالدرجة تنازليًا. أربع أسئلة، أربع استعلامات.',
    en: 'Run it: each structure and its item count. Then: (1) take the head of the queue with <code>ORDER BY pos LIMIT 1</code>, (2) read one hash field, (3) list set members without duplicates, (4) order the zset by score descending. Four questions, four queries.'
  },
  hint: {
    ar: 'في Redis دي أوامر: `LPOP queue`، `HGET user:10 name`، `SMEMBERS tags`، `ZREVRANGE board 0 -1`. الفكرة نفسها: اختيار الهيكل بيحدد تكلفة السؤال.',
    en: 'In Redis these are commands: `LPOP queue`, `HGET user:10 name`, `SMEMBERS tags`, `ZREVRANGE board 0 -1`. Same idea: the structure you pick sets the cost of the question.'
  },
  solution: "SELECT member, score FROM redis_like WHERE key = 'board' AND kind = 'zset' ORDER BY score DESC;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    var n = c.set.values.length;
    if (n === 4) return { ok: true, msg: LAB.t('أربع هياكل، كل واحد بعدده — كده البداية صح. كمّل الأسئلة الأربعة.', 'Four structures with their counts — the starting point is right. Now the four questions.') };
    if (n !== 3) return { ok: false, msg: LAB.t('المطلوب 3 صفوف من لوحة الترتيب.', 'Expected three rows from the scoreboard.') };
    if (c.set.values[0][0] === 'علي' && Number(c.set.values[0][1]) === 1200) return { ok: true, msg: LAB.t('صح: علي 1200 ثم سارة 1100 ثم منى 900. لو كنت خزّنت الترتيب في LIST، كل تحديث درجة كان هيحتاج إعادة ترتيب القائمة كلها — وده اللي ZSET بيحله.', 'Correct: علي 1200, سارة 1100, منى 900. Had you kept the ranking in a LIST, every score change would need re-sorting the whole list — which is what a ZSET solves.') };
    return { ok: false, msg: LAB.t('الترتيب: ' + c.set.values.map(function (r) { return r[0]; }).join(' / ') + '.', 'Order: ' + c.set.values.map(function (r) { return r[0]; }).join(' / ') + '.') };
  },
  takeaway: {
    ar: 'قوة Redis في اختيار الهيكل الصح للسؤال: طابور → LIST، عدّاد/حقول → HASH، عضوية → SET، ترتيب → ZSET. الغلط الشائع: تخزين كل حاجة كـJSON في قيمة نصية، فتفقد كل ميزة الهياكل وتعمل كل الحساب في التطبيق.',
    en: 'Redis\'s power is matching the structure to the question: queue → LIST, counters/fields → HASH, membership → SET, ranking → ZSET. The common mistake is storing everything as JSON in a string value — losing every structural advantage and doing all the work in the application.'
  },
  sources: [
    { label: 'Redis — data types', url: 'https://redis.io/docs/latest/develop/data-types/' },
    { label: 'Redis — sorted sets', url: 'https://redis.io/docs/latest/develop/data-types/sorted-sets/' }
  ]
});
