/* ---- station-73-partial-unique.js ----
   المحطة 73: قيد فريد جزئي: اشتراك واحد نشط لكل مستخدم.
   الدرس: UNIQUE على جزء من الصفوف، مش على الكل. حقيقي في SQLite. */
LAB.define({
  num: 73,
  cat: 'program',
  title: { ar: 'قيد فريد جزئي: اشتراك نشط واحد', en: 'Partial unique index: one active subscription' },
  subtitle: { ar: 'UNIQUE ... WHERE', en: 'UNIQUE ... WHERE' },
  card: {
    ar: 'مستخدم عنده اشتراكات قديمة كتير، ونشط واحد بس. القيد الجزئي بيفرض ده.',
    en: 'A user may have many past subscriptions and only one active. A partial index enforces exactly that.'
  },
  fact: {
    ar: '`CREATE UNIQUE INDEX ... WHERE active = 1` بيفرض التميّز على الصفوف المطابقة للشرط بس. فالتاريخ القديم (غير النشط) بيتكرّر بحرية، والنشط ممنوع يتكرّر — وده قيد أعمال حقيقي مش ممكن بـ`UNIQUE` عادي.',
    en: '`CREATE UNIQUE INDEX ... WHERE active = 1` enforces uniqueness only on rows matching the condition. Old (inactive) history can repeat freely; active rows cannot — a real business rule that plain `UNIQUE` cannot express.'
  },
  setup: `CREATE TABLE subscriptions (
  id        INTEGER PRIMARY KEY,
  user_id   INTEGER NOT NULL,
  plan      TEXT NOT NULL,
  active    INTEGER NOT NULL DEFAULT 1,
  started   TEXT NOT NULL
);
CREATE UNIQUE INDEX idx_one_active ON subscriptions(user_id) WHERE active = 1;
INSERT INTO subscriptions (id,user_id,plan,active,started) VALUES
  (1, 10, 'basic', 0, '2025-01-01'),
  (2, 10, 'pro',   1, '2026-01-01'),
  (3, 11, 'basic', 0, '2025-06-01'),
  (4, 11, 'basic', 0, '2025-09-01');`,
  query: "INSERT INTO subscriptions (id,user_id,plan,active,started) VALUES (5, 10, 'pro-plus', 1, '2026-12-01');",
  rows: 4,
  expectError: true,
  task: {
    ar: 'المستخدم 10 عنده اشتراك نشط واحد (pro) واشتراك قديم. جرّب تضيف اشتراكًا نشطًا تاني له: هيترفض. وبعدين جرّب تضيف اشتراكًا قديمًا (active = 0) لنفس المستخدم: هيتقبل.',
    en: 'User 10 has one active subscription (pro) and one old one. Try adding a second active subscription: refused. Then try adding an old one (active = 0) for the same user: accepted.'
  },
  hint: {
    ar: 'الفهرس الجزئي بيفرض القيد على الصفوف اللي شرطه يتحقق. عشان كده `WHERE active = 1` في الفهرس هو اللي بيمنع التكرار النشط بس.',
    en: 'The partial index constrains the rows matching its condition. That is why `WHERE active = 1` blocks only duplicate active rows.'
  },
  solution: "INSERT INTO subscriptions (id,user_id,plan,active,started) VALUES (5, 10, 'pro-plus', 1, '2026-12-01');",
  check: function (c) {
    if (c.error && /UNIQUE constraint failed/.test(c.error)) return { ok: true, msg: LAB.t('الفهرس الجزئي رفض اشتراكًا نشطًا ثانيًا لنفس المستخدم. جرّب active = 0: هيتقبل لأن الشرط ما ينطبقش عليه.', 'The partial index refused a second active subscription for the same user. Try active = 0: accepted, because the condition does not apply.') };
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (c.res && c.res.changes) return { ok: true, msg: LAB.t('اتقبل. لو ده اشتراك نشط، يبقى المستخدم ما كانش عنده نشط — جرّب مستخدم 10 (عنده pro نشط).', 'Accepted. If this was an active row, the user had none — try user 10 (who has an active pro).') };
    return { ok: true, msg: LAB.t('شغّل عبارة إدراج.', 'Run an insert.') };
  },
  takeaway: {
    ar: 'أغلب قواعد الأعمال فيها كلمة «نشط» أو «حالي» أو «مفتوح». الفهرس الجزئي بيترجم الكلمة دي إلى قيد حقيقي. وده أرخص وأدق من trigger بيتحقق قبل الإدراج، ومن كود تطبيق ممكن يتخطّى.',
    en: 'Most business rules contain the word "active", "current" or "open". A partial index turns that word into a real constraint — cheaper and more precise than a checking trigger, and impossible for application code to bypass.'
  },
  sources: [
    { label: 'SQLite — partial indexes', url: 'https://sqlite.org/partialindex.html' },
    { label: 'SQLite — CREATE UNIQUE INDEX', url: 'https://sqlite.org/lang_createindex.html' }
  ]
});
