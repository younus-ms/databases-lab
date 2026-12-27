/* ---- station-84-replication.js ----
   المحطة 84: النسخ المتماثل: تطبيق السجل.
   الدرس: النسخة التانية بتتحدّث بتطبيق سجل التغييرات، والتأخير رقم حقيقي. */
LAB.define({
  num: 84,
  cat: 'ops',
  title: { ar: 'النسخ المتماثل: تأخير النسخة', en: 'Replication: replica lag' },
  subtitle: { ar: 'log shipping', en: 'log shipping' },
  card: {
    ar: 'الأساسي بيكتب في سجل، والنسخة بتطبّق السجل. بينهم تأخير — وده اللي بيخلي «اقرأ من النسخة» خطرًا.',
    en: 'The primary writes to a log; the replica applies it. Between them there is lag — which is what makes "read from the replica" risky.'
  },
  fact: {
    ar: 'النسخ المتماثل بيبعت التغييرات للنسخة إما بعبارات (statement-based) أو بصفوف (row-based) أو ببلوكات (physical). في كل الحالات فيه <b>تأخير</b>: النسخة متأخرة بعدد من التغييرات. القراءة من النسخة بتكسب سرعة وبتخسر حداثة.',
    en: 'Replication ships changes to the replica as statements, rows, or blocks. In every case there is <b>lag</b>: the replica trails by some number of changes. Reading from a replica gains speed and loses freshness.'
  },
  setup: `CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT NOT NULL, total REAL NOT NULL, at TEXT NOT NULL);
CREATE TABLE orders_replica (id INTEGER PRIMARY KEY, customer TEXT NOT NULL, total REAL NOT NULL, at TEXT NOT NULL);
CREATE TABLE repl_log (seq INTEGER PRIMARY KEY, sql_text TEXT NOT NULL, applied INTEGER NOT NULL DEFAULT 0);
INSERT INTO orders (id,customer,total,at) VALUES (1,'منى',100.0,'2026-12-01'),(2,'علي',250.0,'2026-12-01');
INSERT INTO orders_replica SELECT * FROM orders;
INSERT INTO repl_log (seq,sql_text) VALUES
  (1,'INSERT INTO orders_replica (id,customer,total,at) VALUES (3,''سارة'',75.0,''2026-12-02'');'),
  (2,'INSERT INTO orders_replica (id,customer,total,at) VALUES (4,''عمر'',120.0,''2026-12-02'');'),
  (3,'UPDATE orders_replica SET total = 260.0 WHERE id = 2;');`,
  query: 'SELECT (SELECT count(*) FROM orders) AS primary_rows, (SELECT count(*) FROM orders_replica) AS replica_rows, (SELECT count(*) FROM repl_log WHERE applied = 0) AS pending;',
  rows: 4,
  task: {
    ar: 'شغّل: الأساسي عنده صفان، والنسخة صفان، وفيه 3 تغييرات معلّقة. اضغط زر <b>طبّق دفعة</b> (بيطبّق أول تغيير غير مطبّق) وشغّل الاستعلام تاني: النسخة بتلحق تدريجيًا. ده التأخير بالأرقام.',
    en: 'Run it: the primary has two rows, the replica two, and three changes are pending. Press <b>apply a batch</b> (it applies the first unapplied change) and run again: the replica catches up gradually. That is lag in numbers.'
  },
  hint: {
    ar: 'في الواقع السجل مش نص SQL عادة (بيبقى صفوفًا أو بلوكات)، لكن المنطق نفسه: تطبيق بالترتيب، وتأخير يقاس بعدد التغييرات أو بالثواني.',
    en: 'In reality the log is usually rows or blocks rather than SQL text, but the logic is the same: apply in order, and lag measured in changes or seconds.'
  },
  solution: 'SELECT (SELECT count(*) FROM orders) AS primary_rows, (SELECT count(*) FROM orders_replica) AS replica_rows, (SELECT count(*) FROM repl_log WHERE applied = 0) AS pending;',
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (!c.set) return { ok: false, msg: LAB.t('مفيش نتيجة.', 'No result.') };
    var r = c.set.values[0];
    return { ok: true, msg: LAB.t('الأساسي ' + r[0] + ' · النسخة ' + r[1] + ' · معلّق ' + r[2] + '. لما المعلّق يوصل صفر، النسخة بقت متزامنة (لحظيًا).', 'Primary ' + r[0] + ' · replica ' + r[1] + ' · pending ' + r[2] + '. When pending hits zero the replica is in sync (for that instant).') };
  },
  tools: function (ctx) {
    var api = ctx.api, h = LAB.h;
    var box = h.el('div', 'ctl');
    box.innerHTML = '<div class="ctl-head"><span class="ctl-label">' + LAB.t('عامل النسخ', 'Replica worker') + '</span></div>';
    var row = h.el('div', 'runbar');
    var b1 = h.el('button', 'btn ghost small', LAB.t('طبّق دفعة', 'Apply a batch'));
    var b2 = h.el('button', 'btn ghost small', LAB.t('طبّق الكل', 'Apply all'));
    function applyOne(s) {
      var r = s.run('SELECT seq, sql_text FROM repl_log WHERE applied = 0 ORDER BY seq LIMIT 1');
      if (!r.sets.length || !r.sets[0].values.length) return false;
      var seq = r.sets[0].values[0][0], sql = r.sets[0].values[0][1];
      s.run(sql);
      s.run('UPDATE repl_log SET applied = 1 WHERE seq = ' + seq);
      return true;
    }
    b1.addEventListener('click', function () { applyOne(ctx.session()); ctx.run(ctx.editor.value); });
    b2.addEventListener('click', function () { var s = ctx.session(); while (applyOne(s)) {} ctx.run(ctx.editor.value); });
    row.appendChild(b1); row.appendChild(b2);
    box.appendChild(row);
    api.panel.appendChild(box);
  },
  takeaway: {
    ar: 'النسخة المتماثلة بتحل القراءة الثقيلة، لكنها بتخلق سؤالًا: هل تقرأ بيانات قديمة؟ لو الإجابة ممنوعة (رصيد، مخزون، حالة طلب)، اقرأ من الأساسي. ولو مسموحة، حدّد أقصى تأخير مقبول وقِسه — التأخير مش عيب، العيب إنك مش عارفه.',
    en: 'A replica serves heavy reads but creates a question: are you willing to read stale data? If not (balance, stock, order status), read the primary. If yes, set a maximum acceptable lag and measure it — lag is not a defect; not knowing it is.'
  },
  sources: [
    { label: 'SQLite — VACUUM INTO and backups', url: 'https://sqlite.org/lang_vacuum.html' },
    { label: 'SQLite — session extension (change sets)', url: 'https://sqlite.org/sessionintro.html' }
  ]
});
