<!-- مولّد تلقائيًا من build.mjs — لا تعدّله يدويًا. -->
# المحطات · Stations

| # | المحطة | Station | التصنيف |
|---|---|---|---|
| 1 | العلاقة مش جدول: التكرار والترتيب | A relation is not a table: duplicates and order | relational |
| 2 | المفتاح الأساسي: مين بيمنع التكرار؟ | Primary key: who stops the duplicate? | relational |
| 3 | المفتاح الطبيعي مقابل البديل: لما الإيميل يتغيّر | Natural vs surrogate key: when the email changes | relational |
| 4 | المفتاح المركّب: الهوية من عمودين | Composite key: identity from two columns | relational |
| 5 | المفاتيح المرشّحة: مين فيهم فعلًا مميّز؟ | Candidate keys: which one really is unique? | relational |
| 6 | NULL: ليه صفوف اختفت من الفلتر؟ | NULL: why did rows vanish from the filter? | relational |
| 7 | UNIQUE مقابل PRIMARY KEY: مين بيسمح بـ NULL؟ | UNIQUE vs PRIMARY KEY: which one allows NULL? | relational |
| 8 | المفتاح الأجنبي: إيه اللي يحصل لصفوف الأبناء؟ | Foreign keys: what happens to the child rows? | relational |
| 9 | المفتاح الأجنبي المكتوب ومش المفعّل | The foreign key that is written but not enforced | relational |
| 10 | الأنواع: عمود INTEGER بياخد نص | Types: an INTEGER column that takes text | relational |
| 11 | 1NF: التليفونات المتكرّرة في أعمدة | 1NF: repeated phones in columns | design |
| 12 | 1NF: قائمة داخل خلية واحدة | 1NF: a list inside one cell | design |
| 13 | 2NF: عمود بيعتمد على نص المفتاح | 2NF: a column that depends on half the key | design |
| 14 | 3NF: اسم القسم بيعتمد على حاجة تانية | 3NF: the department name depends on something else | design |
| 15 | BCNF: لما 3NF مش كفاية | BCNF: when 3NF is not enough | design |
| 16 | الاعتماد الوظيفي: اختبره بالبيانات | Functional dependency: test it with data | design |
| 17 | التحليل بلا فقدان: رجّع الجدول ولاقيه زي ما هو | Lossless decomposition: rebuild it and compare | design |
| 18 | ER: من الرسم إلى جداول | ER: from the diagram to tables | design |
| 19 | التعدّد: 1:1 و1:N وM:N بأرقام حقيقية | Cardinality: 1:1, 1:N and M:N as real numbers | design |
| 20 | الكيان الضعيف: رقم البند بيبدأ من 1 كل طلب | Weak entity: line numbers restart per order | design |
| 21 | INNER JOIN: العميل اللي اختفى | INNER JOIN: the customer who vanished | query |
| 22 | FULL OUTER JOIN: الاتجاهين مرة واحدة | FULL OUTER JOIN: both directions at once | query |
| 23 | WHERE مقابل ON في LEFT JOIN | WHERE vs ON in a LEFT JOIN | query |
| 24 | NOT IN مع NULL: صفر صفوف من غير سبب | NOT IN with NULL: zero rows for no reason | query |
| 25 | الربط الذاتي: مين مدير مين؟ | Self join: who reports to whom? | query |
| 26 | CROSS JOIN: الربط اللي نسي شرطه | CROSS JOIN: the join with no condition | query |
| 27 | الفهرس التلقائي: المحرّك بيبني فهرسًا وقت التنفيذ | Automatic index: the engine builds one on the fly | query |
| 28 | GROUP BY مقابل DISTINCT | GROUP BY vs DISTINCT | query |
| 29 | HAVING: فلتر على المجموعة مش على الصف | HAVING: filtering groups, not rows | query |
| 30 | التجميع مع NULL: متوسط بيضحك عليك | Aggregates with NULL: an average that lies | query |
| 31 | استعلام فرعي مترابط: بيتنفّذ لكل صف | Correlated subquery: it runs per row | query |
| 32 | EXISTS مقابل IN: خطتان مختلفتان | EXISTS vs IN: two different plans | query |
| 33 | جدول مشتق: مين فوق المتوسط؟ | Derived table: who is above average? | query |
| 34 | CTE: سمّي الخطوات بدل ما تتعشّق | CTE: name the steps instead of nesting | query |
| 35 | CTE متكرّرة: مستويات الشجرة كلها | Recursive CTE: every level of the tree | query |
| 36 | ثلاثة ترتيبين لنفس الدرجات | Three rankings for the same scores | query |
| 37 | المجموع التراكمي: إطار النافذة | Running total: the window frame | query |
| 38 | LAG: إيه اللي اتغيّر عن الشهر اللي فات؟ | LAG: what changed since last month? | query |
| 39 | NTILE: أعلى 25% يعني إيه بالظبط؟ | NTILE: what does "top 25%" actually mean? | query |
| 40 | الإجماليات الفرعية: مجموع فوق مجموع | Subtotals: a total over a total | query |
| 41 | مسح كامل مقابل بحث بالفهرس | Full scan versus index seek | engine |
| 42 | الفهرس المركّب: ترتيب الأعمدة بيفرق | Composite index: column order matters | engine |
| 43 | الفهرس المغطّي: من غير ما يفتح الجدول | Covering index: never opening the table | engine |
| 44 | فهرس جزئي وفهرس على تعبير | Partial index and expression index | engine |
| 45 | شجرة B-tree: من الجذر للورقة | B-tree: from root to leaf | engine |
| 46 | الانتقائية: نفس الخطة وتكلفة عشرة أضعاف | Selectivity: same plan, ten times the cost | engine |
| 47 | ليه المحرّك مش بيستخدم الفهرسة؟ | Why is the engine ignoring the index? | engine |
| 48 | الفهرس مش مجاني: تكلفة الكتابة | Indexes are not free: the write cost | engine |
| 49 | rowid: الجدول نفسه شجرة B-tree | rowid: the table itself is a B-tree | engine |
| 50 | ORDER BY من غير فرز | ORDER BY without sorting | engine |
| 51 | كود الآلة الافتراضية: اللي المحرّك بينفّذه فعلًا | The virtual machine code the engine actually runs | engine |
| 52 | الفهرس الفريد: قيد وسرعة معًا | Unique index: a constraint and a speed-up at once | engine |
| 53 | OR على عمودين: فهرسان في استعلام واحد | OR across two columns: two indexes, one query | engine |
| 54 | count(*): نفس الرقم وطرق قراءة مختلفة | count(*): same number, different reads | engine |
| 55 | حجم الفهرس: بتدفع مساحة كام؟ | Index size: how many pages do you pay for? | engine |
| 56 | الذرية: تحويل فشل في النص | Atomicity: a transfer that fails halfway | txn |
| 57 | الالتزام: إمتى البيانات تبقى حقيقية؟ | Commit: when does data become real? | txn |
| 58 | القراءة القذرة: بيانات ما اتلزمتش | Dirty read: data that was never committed | txn |
| 59 | قراءتان في معاملة واحدة، وقيمتان | Two reads in one transaction, two answers | txn |
| 60 | الصفوف الشبحية: صف جديد بيغيّر العدّ | Phantoms: a new row changes the count | txn |
| 61 | مستويات العزل: جرّب الأربعة | Isolation levels: try all four | txn |
| 62 | أقفال الملف: من SHARED لـEXCLUSIVE | File locks: from SHARED to EXCLUSIVE | txn |
| 63 | الجمود: انتظار دائري | Deadlock: a circular wait | txn |
| 64 | MVCC: لقطة لكل معاملة | MVCC: a snapshot per transaction | txn |
| 65 | SAVEPOINT: تراجع جزئي جوه معاملة | SAVEPOINT: a partial rollback inside a transaction | txn |
| 66 | القفل المتفائل: تحديث بشرط الإصدار | Optimistic locking: update on version | txn |
| 67 | الكتابة الملتوية: كل واحدة صح، والمجموع غلط | Write skew: each write is fine, the total is broken | txn |
| 68 | القيد المؤجّل: أدخل الابن قبل الأب | Deferred constraints: insert the child before the parent | txn |
| 69 | المعاملة الطويلة: مين بيستنى مين؟ | Long transactions: who waits for whom? | txn |
| 70 | كاشف الشذوذ: أي شذوذ ظهر في المستوى ده؟ | Anomaly detector: which anomaly appeared? | txn |
| 71 | CHECK: القاعدة جوه الجدول | CHECK: the rule lives in the table | program |
| 72 | NOT NULL وDEFAULT: الغياب مش قيمة | NOT NULL and DEFAULT: absence is not a value | program |
| 73 | قيد فريد جزئي: اشتراك نشط واحد | Partial unique index: one active subscription | program |
| 74 | مفتاح أجنبي مركّب: الربط بعمودين | Composite foreign key: joining on two columns | program |
| 75 | VIEW: استعلام له اسم | VIEW: a query with a name | program |
| 76 | الإدراج في عرض: INSTEAD OF | Inserting into a view: INSTEAD OF | program |
| 77 | عرض محسوب: جدول + triggers | A materialised view: table plus triggers | program |
| 78 | سجل تدقيق بـtrigger | An audit log by trigger | program |
| 79 | أكتر من trigger: الترتيب والتكرار | Several triggers: order and recursion | program |
| 80 | الإجراءات المخزّنة: البدائل الحقيقية | Stored procedures: the real alternatives | program |
| 81 | التقسيم: جدول لكل شهر | Partitioning: one table per month | ops |
| 82 | تقليم الأقسام: متقرأش اللي مش محتاجه | Partition pruning: skip what you do not need | ops |
| 83 | التجزئة: قاعدتان، ومفتاح واحد | Sharding: two databases, one key | ops |
| 84 | النسخ المتماثل: تأخير النسخة | Replication: replica lag | ops |
| 85 | النسخة الاحتياطية: التحقق جزء منها | Backup: verification is part of it | ops |
| 86 | استعادة لنقطة زمنية (PITR) | Point-in-time recovery (PITR) | ops |
| 87 | الترحيل: تغيير الجدول من غير ما تخسر بيانات | Migration: change the table without losing data | ops |
| 88 | انحراف المخطّط: نسختان مختلفتان | Schema drift: two versions, two schemas | ops |
| 89 | نسخة متسقة أثناء الكتابة | A consistent copy while writes continue | ops |
| 90 | إعادة بناء الفهارس: REINDEX | Rebuilding indexes: REINDEX | ops |
| 91 | صفوف مقابل مستندات: نفس الطلب | Rows versus documents: the same order | nosql |
| 92 | CAP: الاتساق أم التوافر وقت الانقسام | CAP: consistency or availability during a partition | nosql |
| 93 | الاتساق القوي مقابل النهائي | Strong versus eventual consistency | nosql |
| 94 | Redis: أربع هياكل، أربعة أسئلة | Redis: four structures, four questions | nosql |
| 95 | المستندات: استعلام في العمق | Documents: querying inside the depth | nosql |
| 96 | N+1: أبطأ مشكلة في تاريخ ORMs | N+1: the classic ORM performance bug | nosql |
| 97 | حقن SQL: ليه التركيب النصي خطر | SQL injection: why string building is dangerous | nosql |
| 98 | OLTP مقابل OLAP: سؤالان على نفس البيانات | OLTP versus OLAP: two questions, one table | analytics |
| 99 | مخطط النجمة: حقائق وأبعاد | Star schema: facts and dimensions | analytics |
| 100 | التخزين العمودي: اقرأ العمود اللي تحتاجه | Columnar storage: read the column you need | analytics |
