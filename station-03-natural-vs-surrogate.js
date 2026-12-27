/* ---- station-03-natural-vs-surrogate.js ----
   المحطة 3: مفتاح طبيعي مقابل مفتاح بديل.
   الدرس: لو ربطت الجداول بقيمة بتتغيّر (إيميل)، التاريخ بيفقد الربط.
   زر «غيّر الإيميل» بينفّذ UPDATE حقيقي، والاستعلام بعده بيكشف الأثر. */
LAB.define({
  num: 3,
  cat: 'relational',
  title: { ar: 'المفتاح الطبيعي مقابل البديل: لما الإيميل يتغيّر', en: 'Natural vs surrogate key: when the email changes' },
  subtitle: { ar: 'الربط بقيمة قابلة للتغيير', en: 'joining on a mutable value' },
  card: {
    ar: 'سجل بيتابع الموظفين بالإيميل. غيّر إيميل منى وشوف كام سطر فقد الاسم في التقرير.',
    en: 'An audit log tracks staff by email. Change Mona\'s email and watch the report lose her name.'
  },
  fact: {
    ar: 'المفتاح الطبيعي قيمة من العالم الحقيقي (إيميل، رقم قومي)، والمفتاح البديل رقم مولّد ما لوش معنى خارج الجدول. لو الربط بمفتاح طبيعي والإيميل اتغيّر، كل صف قديم بقى يتيم.',
    en: 'A natural key is a real-world value (email, national id); a surrogate key is a generated number with no meaning outside the table. Join on a natural key and change it, and every old row is orphaned.'
  },
  setup: `CREATE TABLE staff (
  id    INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name  TEXT NOT NULL
);
CREATE TABLE audit (
  staff_email TEXT NOT NULL,
  action      TEXT NOT NULL,
  at          TEXT NOT NULL
);
INSERT INTO staff (id, email, name) VALUES
  (1, 'mona@corp.example', 'منى'),
  (2, 'ali@corp.example',  'علي');
INSERT INTO audit (staff_email, action, at) VALUES
  ('mona@corp.example', 'login',  '2026-12-01'),
  ('mona@corp.example', 'export', '2026-12-02'),
  ('ali@corp.example',  'login',  '2026-12-03');`,
  query: "SELECT a.at, a.action, s.name\nFROM audit a\nJOIN staff s ON s.email = a.staff_email\nORDER BY a.at;",
  rows: 4,
  task: {
    ar: 'شغّل التقرير: 3 سطور وكلها بأسماء. اضغط زر <b>غيّر إيميل منى</b> (UPDATE حقيقي)، وبعدين شغّل نفس التقرير تاني. الاسم اختفى من سطرين. أصلح الاستعلام بحيث الربط يبقى بالمفتاح البديل <code>staff.id</code>.',
    en: 'Run the report: 3 lines, all named. Press <b>change Mona\'s email</b> (a real UPDATE), then run the same report again: her name vanishes from two lines. Fix the query so it joins on the surrogate <code>staff.id</code>.'
  },
  hint: {
    ar: 'الحل محتاج عمودين في `audit`: مفتاح الموظف. أضِفه واملأه، وبعدها الربط بيبقى `ON s.id = a.staff_id` ومش بيتأثر بتغيير الإيميل.',
    en: 'The fix needs a staff key column on `audit`. Add it, fill it, then join `ON s.id = a.staff_id` — unaffected by email changes.'
  },
  solution: "SELECT a.at, a.action, s.name\nFROM audit a\nJOIN staff s ON s.email = a.staff_email\nORDER BY a.at;",
  tools: function (ctx) {
    var api = ctx.api, h = LAB.h;
    var box = h.el('div', 'ctl');
    box.innerHTML = '<div class="ctl-head"><span class="ctl-label">' + LAB.t('أدوات المحطة', 'Station tools') + '</span></div>';
    var b1 = h.el('button', 'btn ghost small', LAB.t('غيّر إيميل منى', "Change Mona's email"));
    var b2 = h.el('button', 'btn ghost small', LAB.t('رجّع الإيميل القديم', 'Restore the old email'));
    b1.addEventListener('click', function () {
      ctx.session().run("UPDATE staff SET email = 'mona.salem@corp.example' WHERE id = 1;");
      ctx.run('SELECT id, email, name FROM staff;');
    });
    b2.addEventListener('click', function () {
      ctx.session().run("UPDATE staff SET email = 'mona@corp.example' WHERE id = 1;");
      ctx.run("SELECT a.at, a.action, s.name FROM audit a JOIN staff s ON s.email = a.staff_email ORDER BY a.at;");
    });
    var row = h.el('div', 'runbar'); row.appendChild(b1); row.appendChild(b2);
    box.appendChild(row);
    api.panel.appendChild(box);
  },
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    var sql = (c.sql || '').toLowerCase();
    if (/s\.id\s*=\s*a\.staff_id/.test(sql) && c.set && c.set.values.length === 3) {
      return { ok: true, msg: LAB.t('تمام: الربط بالمفتاح البديل، والـ3 سطور رجعت بأسمائها.', 'Correct: joined on the surrogate key, and all 3 lines have their names back.') };
    }
    if (c.set && c.set.values.length === 3 && c.set.values.every(function (r) { return r[2] != null; })) {
      return { ok: true, msg: LAB.t('الـ3 سطور كاملة بأسماء. (لو ده بعد ما رجّعت الإيميل، جرّب تربط بالمفتاح البديل عشان ما يحصلش تاني.)', 'All 3 lines are named. (If that is after restoring the email, try the surrogate join so it cannot break again.)') };
    }
    return { ok: false, msg: LAB.t('النتيجة ناقصة أسماء: ' + (c.set ? (3 - c.set.values.filter(function (r) { return r[2] != null; }).length) : '?') + ' سطر فقد الاسم.', 'Rows are missing names: ' + (c.set ? (3 - c.set.values.filter(function (r) { return r[2] != null; }).length) : '?') + ' lost it.') };
  },
  takeaway: {
    ar: 'اختيار المفتاح قرار تصميم مش تفصيلة. المفتاح الطبيعي بيوصف الواقع، لكن لو الواقع بيتغيّر (إيميل، رقم تليفون، اسم) الربط بيه بيتكسر بصمت. المفتاح البديل بيثبّت الهوية، والقيمة الحقيقية بتتغيّر في مكانها بأمان.',
    en: 'Choosing the key is a design decision, not a detail. A natural key describes reality, but when reality changes (email, phone, name) joins on it break silently. A surrogate key pins identity; the real value can change in place safely.'
  },
  sources: [
    { label: 'SQLite — FOREIGN KEY / joins', url: 'https://sqlite.org/lang_select.html' },
    { label: 'Hall, Owlett & Todd — relations and keys', url: 'https://dl.acm.org/doi/10.1145/320434.320440' }
  ]
});
