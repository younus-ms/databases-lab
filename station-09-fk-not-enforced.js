/* ---- station-09-fk-not-enforced.js ----
   المحطة 9: القيد مكتوب… ومش شغّال.
   الدرس: في SQLite لازم تفتح `PRAGMA foreign_keys = ON` لكل اتصال. من غيره البيانات اليتيمة بتدخل. */
LAB.define({
  num: 9,
  cat: 'relational',
  title: { ar: 'المفتاح الأجنبي المكتوب ومش المفعّل', en: 'The foreign key that is written but not enforced' },
  subtitle: { ar: 'PRAGMA foreign_keys + foreign_key_check', en: 'PRAGMA foreign_keys + foreign_key_check' },
  card: {
    ar: 'أقفل الفحص، دخّل طلب لعميل مش موجود، وبعدين خلي المحرّك يدوّر على اليتامى بنفسه.',
    en: 'Turn the check off, insert an order for a missing customer, then let the engine hunt the orphans itself.'
  },
  fact: {
    ar: 'في SQLite تعريف المفتاح الأجنبي بيتخزّن، لكن تنفيذه بيتفعّل باتصال: `PRAGMA foreign_keys = ON`. الاتصال اللي نسي السطر ده بيقبل صفوف يتيمة بهدوء، و`PRAGMA foreign_key_check` هو اللي بيكشفها بعدين.',
    en: 'In SQLite the foreign key definition is stored, but enforcement is per-connection: `PRAGMA foreign_keys = ON`. A connection that forgot that line accepts orphan rows quietly, and `PRAGMA foreign_key_check` is what finds them later.'
  },
  setup: `PRAGMA foreign_keys = ON;
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  total REAL NOT NULL
);
INSERT INTO customers (id,name) VALUES (1,'منى'),(2,'علي');
INSERT INTO orders (id,customer_id,total) VALUES (1,1,100.0),(2,2,50.0);`,
  query: 'SELECT o.id, o.customer_id, c.name, o.total\nFROM orders o LEFT JOIN customers c ON c.id = o.customer_id;',
  rows: 4,
  task: {
    ar: 'الفحص مفعّل دلوقتي: جرّب <code>INSERT INTO orders (id,customer_id,total) VALUES (3,99,10);</code> — هيترفض. اضغط زر <b>اقفل الفحص</b> وجرّب تاني: هيدخل. وبعدها شغّل <code>PRAGMA foreign_key_check;</code> وشوف المحرّك بيلاقي إيه.',
    en: 'The check is on now: try <code>INSERT INTO orders (id,customer_id,total) VALUES (3,99,10);</code> — it is refused. Press <b>turn the check off</b> and try again: it goes in. Then run <code>PRAGMA foreign_key_check;</code> and see what the engine finds.'
  },
  hint: {
    ar: '`foreign_key_check` بيرجّع صف لكل يتيم: اسم الجدول، رقم الصف، والجدول الأب. ده أداة تدقيق دورية مش بديل عن تفعيل القيد.',
    en: '`foreign_key_check` returns one row per orphan: table name, rowid, and the parent table. It is a periodic audit tool, not a replacement for enabling the constraint.'
  },
  solution: 'PRAGMA foreign_key_check;',
  tools: function (ctx) {
    var api = ctx.api, h = LAB.h;
    var box = h.el('div', 'ctl');
    box.innerHTML = '<div class="ctl-head"><span class="ctl-label">' + LAB.t('حالة الفحص', 'Enforcement') + '</span><span class="ctl-val" id="fkState">ON</span></div>';
    var row = h.el('div', 'runbar');
    var off = h.el('button', 'btn ghost small', LAB.t('اقفل الفحص', 'Turn check off'));
    var on = h.el('button', 'btn ghost small', LAB.t('شغّل الفحص', 'Turn check on'));
    function setState(v) { var el = document.getElementById('fkState'); if (el) el.textContent = v; }
    off.addEventListener('click', function () { ctx.session().run('PRAGMA foreign_keys = OFF;'); setState('OFF'); ctx.run('SELECT count(*) AS orders FROM orders;'); });
    on.addEventListener('click', function () { ctx.session().run('PRAGMA foreign_keys = ON;'); setState('ON'); ctx.run('PRAGMA foreign_key_check;'); });
    row.appendChild(off); row.appendChild(on);
    box.appendChild(row);
    api.panel.appendChild(box);
  },
  check: function (c) {
    if (c.error && /FOREIGN KEY constraint failed/.test(c.error)) {
      return { ok: true, msg: LAB.t('اترفض لأن الفحص مفعّل. اقفله بالزر وجرّب نفس الجملة.', 'Refused because the check is on. Turn it off with the button and run the same statement.') };
    }
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (/foreign_key_check/i.test(c.sql || '') && (!c.set || !c.set.values.length)) {
      return { ok: true, msg: LAB.t('النتيجة فاضية: مفيش يتامى دلوقتي. اقفل الفحص، دخّل طلب لعميل 99، وشغّل نفس الأمر تاني.', 'Empty result: no orphans yet. Turn the check off, insert an order for customer 99, and run it again.') };
    }
    if (/foreign_key_check/i.test(c.sql || '') && c.set && c.set.values.length === 0) {
      return { ok: true, msg: LAB.t('النتيجة فاضية: مفيش يتامى دلوقتي. اقفل الفحص، دخّل طلب لعميل 99، وشغّل نفس الأمر تاني.', 'Empty result: no orphans yet. Turn the check off, insert an order for customer 99, and run it again.') };
    }
    if (/foreign_key_check/i.test(c.sql || '') && c.set && c.set.values.length) {
      return { ok: true, msg: LAB.t('المحرّك لقى ' + c.set.values.length + ' صف يتيم (customer_id مش موجود في customers).', 'The engine found ' + c.set.values.length + ' orphan row(s): a customer_id with no customer.') };
    }
    if (c.res && c.res.changes === 1) {
      return { ok: true, msg: LAB.t('الصف الدخيل اتكتب. شغّل <code>PRAGMA foreign_key_check;</code> عشان المحرّك يكشفه.', 'The orphan row went in. Run <code>PRAGMA foreign_key_check;</code> to have the engine expose it.') };
    }
    return { ok: false, msg: LAB.t('جرّب تدخّل طلب لعميل رقم 99.', 'Try inserting an order for customer 99.') };
  },
  takeaway: {
    ar: 'قيد موجود في المخطّط ومش مفعّل = ثقة زائفة. في الإنتاج: فعّل `foreign_keys` في كل اتصال (أو في إعداد التطبيق)، وشغّل `foreign_key_check` في نسخة احتياطية قبل أي ترحيل، عشان تعرف حجم الفوضى قبل ما تصلحها.',
    en: 'A constraint in the schema that is not enforced is false confidence. In production: enable `foreign_keys` on every connection (or in the app config), and run `foreign_key_check` against a backup before any migration, so you know the size of the mess before fixing it.'
  },
  sources: [
    { label: 'SQLite — foreign keys are off by default', url: 'https://sqlite.org/foreignkeys.html#fk_enable' },
    { label: 'SQLite — PRAGMA foreign_key_check', url: 'https://sqlite.org/pragma.html#pragma_foreign_key_check' }
  ]
});
