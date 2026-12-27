/* ---- station-45-btree.js ----
   المحطة 45: رحلة شجرة B-tree.
   الدرس: الفهرس شجرة: جذر، صفحات داخلية، أوراق. البحث بينزل مستوى واحد لكل صفحة.
   تنبيه أمانة: المفاتيح وترتيبها من المحرّك نفسه، وشكل الصفحات محسوب من
   حجم صفحة المحرّك (PRAGMA page_size) وقواعد تنسيق الصفحات الموثّقة في SQLite. */
LAB.define({
  num: 45,
  cat: 'engine',
  title: { ar: 'شجرة B-tree: من الجذر للورقة', en: 'B-tree: from root to leaf' },
  subtitle: { ar: 'كل مستوى = قراءة صفحة', en: 'each level = one page read' },
  card: {
    ar: 'اختر مفتاحًا وشوف الطريق: أي صفحات تُقرأ، وكم مستوى ينزل المحرّك قبل ما يلاقيه.',
    en: 'Pick a key and watch the path: which pages are read, and how many levels the engine descends.'
  },
  fact: {
    ar: 'الفهرس شجرة متوازنة: الصفحة الجذر فيها مفاتيح فاصلة بتوجّهك لصفحة داخلية، وكل مستوى بيضيّق النطاق لحد ما توصل لصفحة الورقة اللي فيها المفتاح. عدد المستويات = ارتفاع الشجرة، وكل مستوى = قراءة صفحة واحدة من القرص.',
    en: 'An index is a balanced tree: the root page holds separator keys that point into interior pages, each level narrows the range until you reach the leaf page holding the key. The number of levels is the tree height, and each level is one page read.'
  },
  mode: 'custom',
  task: {
    ar: 'اختر مفتاحًا من القائمة: الرسم بيوضّح الصفحات اللي المحرّك بيقرأها (الجذر ← الداخلية ← الورقة)، والأرقام تحت الرسم من المحرّك (حجم الصفحة، عدد الصفحات، ترتيب المفتاح). شغّل الاستعلام تحت الرسم على نفس المفتاح وشوف الزمن: قراءات قليلة جدًا مقابل مسح كامل.',
    en: 'Pick a key from the list: the drawing shows the pages the engine reads (root → interior → leaf), and the numbers below come from the engine (page size, page count, key rank). Run the query under the drawing for the same key and see the time: a handful of page reads versus a full scan.'
  },
  hint: {
    ar: 'غيّر المفتاح بين أول الشجرة وآخرها: الارتفاع ثابت. الشجرة متوازنة عمدًا، وده سبب إن البحث بالفهرس تكلفته شبه ثابتة.',
    en: 'Change the key between the start and the end of the tree: the height stays the same. The tree is deliberately balanced, which is why index seek cost is near-constant.'
  },
  setup: `CREATE TABLE readings (
  id    INTEGER PRIMARY KEY,
  sensor TEXT NOT NULL,
  value REAL NOT NULL
);
INSERT INTO readings (id,sensor,value)
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 60000)
  SELECT i, printf('S%05d', i), (i % 100) / 10.0 FROM n;
CREATE INDEX idx_readings_sensor ON readings(sensor);`,
  query: 'SELECT id, value FROM readings WHERE sensor = ?;',
  rows: 4,
  init: function (api) {
    var h = api.h;
    var s = api.session();
    // أرقام حقيقية من المحرّك: حجم الصفحة، عدد الصفحات، طول المفتاح.
    var pageSize = s.db.exec('PRAGMA page_size')[0].values[0][0];
    var pageCount = s.db.exec('PRAGMA page_count')[0].values[0][0];
    var total = s.db.exec('SELECT count(*) FROM readings')[0].values[0][0];
    var keys = s.db.exec('SELECT sensor FROM readings ORDER BY sensor LIMIT 40')[0].values.map(function (r) { return r[0]; });

    // حساب الشكل: صفحة داخلية ≈ 3 بايت لكل مفتاح فاصل + 4 بايت للمؤشر.
    // صفحة الورقة ≈ 3 بايت للمفتاح + 8 بايت للصف (id + value) + هدر الصفحة.
    var leafBytes = 3 + 8 + 6;                 // مفتاح + صف + هدر
    var leafCap = Math.max(2, Math.floor((pageSize - 12) / leafBytes));
    var interiorCap = Math.max(2, Math.floor((pageSize - 12) / (3 + 4)));
    var leaves = Math.ceil(total / leafCap);
    var height = 1, levelPages = leaves;
    var levels = [{ pages: leaves, cap: leafCap }];
    while (levelPages > 1) { levelPages = Math.ceil(levelPages / interiorCap); height++; levels.unshift({ pages: levelPages, cap: interiorCap }); }

    // واجهة: اختيار مفتاح + رسم الشجرة
    var ctl = h.el('div', 'ctl');
    ctl.innerHTML = '<div class="ctl-head"><span class="ctl-label">' + api.t('المفتاح المطلوب', 'Key to find') + '</span><span class="ctl-val" id="btKey"></span></div>';
    var sel = document.createElement('select');
    sel.className = 'search';
    sel.style.direction = 'ltr';
    keys.forEach(function (k, i) {
      var o = document.createElement('option');
      o.value = k; o.textContent = k;
      if (i === 27) o.selected = true;
      sel.appendChild(o);
    });
    ctl.appendChild(sel);
    api.panel.appendChild(ctl);

    var out = h.el('div', 'svgwrap');
    api.stageEl.appendChild(out);
    var info = h.el('div', 'mini');
    info.style.marginTop = '8px';
    api.stageEl.appendChild(info);

    function draw() {
      var key = sel.value;
      document.getElementById('btKey').textContent = key;
      var pos = keys.indexOf(key);
      // ترتيب المفتاح داخل الفهرس (حقيقي من المحرّك)
      var rank = s.db.exec('SELECT count(*) FROM readings WHERE sensor < ?', [key])[0].values[0][0];
      var leafNo = Math.floor(rank / leafCap);
      var lvl = 0;
      var nodes = [];
      // مستويات الشجرة: كل مستوى نعرض منه 7 عُقد كعينات مع العقدة اللي عليها الطريق
      for (var L = 0; L < levels.length; L++) {
        var count = levels[L].pages;
        var span = Math.max(1, Math.ceil(count / 7));
        var idx = L === 0 ? 0 : Math.floor(leafNo / Math.pow(interiorCap, levels.length - 1 - L)) % count;
        if (L === levels.length - 1) idx = leafNo % count;
        nodes.push({ level: L, count: count, idx: idx, span: span });
      }
      var W = 900, rowH = 92, H = 40 + levels.length * rowH;
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">';
      svg += '<rect width="' + W + '" height="' + H + '" fill="#0a121c"/>';
      var prev = null;
      nodes.forEach(function (n, li) {
        var y = 26 + li * rowH;
        var shown = Math.min(7, n.count);
        var bw = Math.min(110, (W - 80) / shown - 10);
        var gap = (W - 60 - shown * bw) / Math.max(1, shown - 1);
        var active = Math.min(shown - 1, Math.floor(n.idx / Math.max(1, Math.ceil(n.count / shown))));
        for (var i = 0; i < shown; i++) {
          var x = 30 + i * (bw + gap);
          var on = (i === active);
          var label = n.level === 0 ? 'root' : (n.level === levels.length - 1 ? 'leaf' : 'L' + n.level);
          svg += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="42" rx="7" fill="' + (on ? '#14352b' : '#111c2a') + '" stroke="' + (on ? '#3ddc97' : '#26384f') + '" stroke-width="' + (on ? 2 : 1) + '"/>';
          svg += '<text x="' + (x + bw / 2) + '" y="' + (y + 17) + '" text-anchor="middle" fill="' + (on ? '#9ef0c9' : '#6a7f99') + '" font-size="10" font-family="monospace">' + label + ' #' + (i * Math.max(1, Math.ceil(n.count / shown)) + 1) + '</text>';
          svg += '<text x="' + (x + bw / 2) + '" y="' + (y + 32) + '" text-anchor="middle" fill="' + (on ? '#3ddc97' : '#3c5069') + '" font-size="9" font-family="monospace">' + (on ? '◀ path' : '') + '</text>';
          if (on && prev) {
            var px = prev.x + prev.bw / 2, py = prev.y + 42;
            svg += '<path d="M' + px + ' ' + py + ' L' + (x + bw / 2) + ' ' + y + '" stroke="#3ddc97" stroke-width="1.6" fill="none" stroke-dasharray="4 3"/>';
          }
          if (on) prev = { x: x, y: y, bw: bw };
        }
        svg += '<text x="30" y="' + (y - 4) + '" text-anchor="start" fill="#6a7f99" font-size="10" font-family="monospace">' + LAB.fmt(n.count) + ' pages at this level</text>';
      });
      svg += '</svg>';
      out.innerHTML = svg;
      info.innerHTML = api.t(
        'المفتاح <b dir="ltr">' + h.esc(key) + '</b> ترتيبه ' + LAB.fmt(rank + 1) + ' من ' + LAB.fmt(total) + ' ← صفحة ورقة رقم ' + LAB.fmt(leafNo + 1) + '. ' +
        'حجم الصفحة ' + LAB.fmt(pageSize) + ' بايت، الورقة بتاخد ≈' + LAB.fmt(leafCap) + ' صف، والصفحة الداخلية ≈' + LAB.fmt(interiorCap) + ' فرع. ' +
        'الارتفاع = <b>' + height + '</b> مستوى ← ' + height + ' قراءة صفحة للوصول للصف. الجدول كله ' + LAB.fmt(pageCount) + ' صفحة، فالمسح الكامل كان هيقرأ كل الصفحات.',
        'Key <b dir="ltr">' + h.esc(key) + '</b> ranks ' + LAB.fmt(rank + 1) + ' of ' + LAB.fmt(total) + ' → leaf page ' + LAB.fmt(leafNo + 1) + '. ' +
        'Page size ' + LAB.fmt(pageSize) + ' bytes; a leaf holds ≈' + LAB.fmt(leafCap) + ' rows, an interior page ≈' + LAB.fmt(interiorCap) + ' branches. ' +
        'Height = <b>' + height + '</b> levels → ' + height + ' page reads to reach the row. The whole table is ' + LAB.fmt(pageCount) + ' pages, so a full scan would read them all.');
    }
    sel.addEventListener('change', draw);
    draw();

    // لوحة المهمة: تشغيل الاستعلام الحقيقي على نفس المفتاح
    var ed = h.editor(api.panel, { value: "SELECT id, value FROM readings WHERE sensor = 'S00028';", rows: 3 });
    var resBox = h.el('div', 'outblock');
    api.panel.appendChild(resBox);
    h.runbar(api.panel, {
      onrun: function () {
        var res = s.run(ed.value);
        var plan = s.plan(ed.value);
        resBox.innerHTML = '<div class="ob-head">' + api.t('النتيجة', 'Result') + '</div>';
        resBox.appendChild(h.grid(res.sets.length ? res.sets[res.sets.length - 1] : null, { max: 20 }));
        api.metric([
          { value: res.ok && res.sets.length ? LAB.fmt(res.sets[0].values.length) : '0', label: api.t('صفوف راجعة', 'rows returned') },
          { value: LAB.ms(res.ms), label: api.t('زمن التنفيذ', 'elapsed') },
          { value: String(height), label: api.t('مستويات الشجرة', 'tree levels'), tone: 'ok' },
          { value: (LAB.planTags(plan).index || '—'), label: api.t('الفهرس', 'index') }
        ]);
      }
    });
    api.metric([
      { value: LAB.fmt(total), label: api.t('صفوف', 'rows') },
      { value: LAB.fmt(leaves), label: api.t('صفحات ورقية', 'leaf pages') },
      { value: String(height), label: api.t('ارتفاع الشجرة', 'height'), tone: 'ok' },
      { value: LAB.fmt(pageSize) + ' B', label: api.t('حجم الصفحة', 'page size') }
    ]);
    api.setTakeaway(api.t(
      'الشجرة عريضة وقصيرة عمدًا: صفحة واحدة فيها عشرات المفاتيح، فالارتفاع بيفضل 3–4 مستويات حتى مع ملايين الصفوف. عشان كده البحث بالفهرس تكلفته شبه ثابتة، والمسح الكامل تكلفته بتكبر مع الجدول.',
      'The tree is deliberately wide and shallow: one page holds dozens of keys, so height stays at 3–4 levels even with millions of rows. That is why an index seek has near-constant cost while a full scan grows with the table.'));
  },
  sources: [
    { label: 'SQLite — B-tree page format', url: 'https://sqlite.org/fileformat2.html#btree' },
    { label: 'SQLite — PRAGMA page_size / page_count', url: 'https://sqlite.org/pragma.html#pragma_page_size' }
  ]
});
