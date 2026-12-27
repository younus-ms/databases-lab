/* ---- station-66-optimistic-locking.js ----
   المحطة 66: القفل المتفائل: عمود إصدار.
   الدرس: UPDATE ... WHERE version = ? — لو حد سبقك، الصفوف المتغيّرة = صفر. ده إشارة التعارض. */
LAB.define({
  num: 66,
  cat: 'txn',
  title: { ar: 'القفل المتفائل: تحديث بشرط الإصدار', en: 'Optimistic locking: update on version' },
  subtitle: { ar: 'WHERE version = ?', en: 'WHERE version = ?' },
  card: {
    ar: 'جلستان قرأت الإصدار 1. الأولى تنجح، والتانية بتحدّث صفر صفوف — فتعرف إنها اتأخرت.',
    en: 'Two sessions read version 1. The first succeeds; the second updates zero rows — and knows it lost.'
  },
  fact: {
    ar: 'القفل المتفائل مش قفلًا: هو شرط في جملة التحديث. `UPDATE ... SET ..., version = version + 1 WHERE id = ? AND version = ?` بتنجح بس لو الإصدار ما اتغيّرش. لو عدد الصفوف المتغيّرة صفر، يبقى حد سبقك — والتطبيق يعيد القراءة والقرار.',
    en: 'Optimistic locking is not a lock: it is a predicate in the update. `UPDATE ... SET ..., version = version + 1 WHERE id = ? AND version = ?` succeeds only if the version is unchanged. Zero changed rows means someone beat you — and the application re-reads and re-decides.'
  },
  setup: `CREATE TABLE docs (id INTEGER PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1);
INSERT INTO docs (id,title,body,version) VALUES (1,'تقرير','النص الأصلي',1);`,
  query: "UPDATE docs SET body = 'نسخة منى', version = version + 1 WHERE id = 1 AND version = 1;",
  rows: 4,
  fresh: true,
  task: {
    ar: 'شغّل التحديث: صف واحد بيتغيّر والإصدار يبقى 2. شغّل نفس العبارة تاني (بنفس شرط الإصدار = 1): صفر صفوف. ده معنى «حد سبقك». بعدها شوف الصف: <code>SELECT * FROM docs;</code>',
    en: 'Run the update: one row changes and the version becomes 2. Run the identical statement again (still requiring version = 1): zero rows. That is "someone beat you". Then look at the row: <code>SELECT * FROM docs;</code>'
  },
  hint: {
    ar: 'في التطبيق: اقرأ الصف بالإصدار، اعرض البيانات للمستخدم، وعند الحفظ استخدم الشرط. لو النتيجة صفر، اعرض رسالة «اتغيّر من حد تاني» بدل ما تكتب فوق شغله.',
    en: 'In the application: read the row with its version, show the data, and on save use the condition. Zero rows means show "changed by someone else" instead of overwriting their work.'
  },
  solution: "UPDATE docs SET body = 'نسخة منى', version = version + 1 WHERE id = 1 AND version = 1;",
  check: function (c) {
    if (c.error) return { ok: false, msg: LAB.h.esc(c.error) };
    if (c.res.changes === 0) return { ok: true, msg: LAB.t('صفر صفوف متغيّرة: الإصدار اتغيّر قبلك. ده بالظبط إشارة التعارض اللي التطبيق لازم يلتقطها — مش خطأ، معلومة.', 'Zero rows changed: the version moved before you. That is exactly the conflict signal an application must catch — not an error, information.') };
    if (c.res.changes === 1) return { ok: true, msg: LAB.t('صف واحد اتغيّر والإصدار زاد. جرّب تشغّل نفس العبارة تاني: هترجّع صفر لأن شرط الإصدار ما بقاش صحيح.', 'One row changed and the version incremented. Run the same statement again: zero rows, because the version condition no longer holds.') };
    return { ok: true, msg: LAB.t('شغّل العبارة وشوف عدد الصفوف المتغيّرة.', 'Run the statement and watch the changed-row count.') };
  },
  takeaway: {
    ar: 'القفل المتفائل مناسب لو التعارض نادر: مفيش انتظار، ومفيش أقفال طويلة، والتطبيق بيتعامل مع التعارض كحالة عادية. وهو الأداة اللي بتحل مشكلة اللقطة (محطة 64) والكتابة الملتوية (محطة 67) بدون مستوى عزل أعلى.',
    en: 'Optimistic locking suits rare conflicts: no waiting, no long locks, and the application treats a conflict as a normal case. It is the tool that fixes the snapshot problem (station 64) and write skew (station 67) without a stronger isolation level.'
  },
  sources: [
    { label: 'SQLite — UPDATE and changes()', url: 'https://sqlite.org/lang_update.html' },
    { label: 'SQLite — changes() function', url: 'https://sqlite.org/lang_corefunc.html#changes' }
  ]
});
