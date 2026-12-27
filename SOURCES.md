# المصادر · Sources

كل رقم أو خطة في المختبر مقروءة من المحرّك وقت التشغيل، مش مكتوبة بيدي. ده سجل المحرّك والمراجع، وإيه اللي مبسّط بالظبط.

## المحرّك · Engine

| البند | القيمة |
|---|---|
| المحرّك | SQLite **3.49.1** (`SELECT sqlite_version()`) |
| الغلاف | sql.js **1.13.0** — SQLite مُترجم إلى WebAssembly |
| التشغيل | جوه الصفحة، أوفلاين، بدون سيرفر (WASM مضمّن base64) |
| قياسات مقروءة | `EXPLAIN QUERY PLAN`، `EXPLAIN` (VDBE)، `PRAGMA page_size/page_count/freelist_count`، `sqlite_stat1`، `sqlite3_status` (via sql.js)، `PRAGMA database_list`، `PRAGMA foreign_key_check` |
| ميزات مُتحقَّق منها في هذه النسخة | `FULL OUTER JOIN`، `STRICT` tables، `PRAGMA defer_foreign_keys`، `pragma_table_info` / `pragma_page_count`، `VACUUM INTO`، `RETURNING`، دوال نوافذ كاملة |
| غير موجود في هذه النسخة (والمحطات بتقول كده) | `generate_series`، `GROUP BY ROLLUP`، إجراءات مخزّنة بمعنى T-SQL/PL-pgSQL، أقفال صفوف صريحة |

الأرقام المقيسة اللي المحطات بتبني عليها (المحرّك هو اللي أنتجها، مش تقديرات):

- محطة 31: استعلام فرعي مترابط **156 ms** مقابل ربط **12 ms** على نفس البيانات.
- محطة 27: فهرس تلقائي **14.97 ms** مقابل فهرس دائم **5.23 ms** (الخطة اتغيّرت من `SCAN` إلى `SEARCH ... AUTOMATIC INDEX`).
- محطة 46: نفس خطة البحث، انتقائية 90% = **19.5 ms**، انتقائية 10% = **1.86 ms**، و`sqlite_stat1` = `40000 20000`.
- محطة 53: خطة `MULTI-INDEX OR` مؤكَّدة بـ`EXPLAIN QUERY PLAN`.

## المرجع الأساسي لكل عائلة محطات

| المحطات | المرجع |
|---|---|
| 1–10 | Codd, *A Relational Model of Data for Large Shared Data Banks* (1970)؛ SQLite *Datatypes In SQLite*؛ SQL:1999/SQL:2016 للأنواع و`NULL` |
| 11–17 | Codd 1971/1972 (normal forms)؛ Boyce–Codd؛ Fagin للاعتماد متعدد القيم؛ Atkinson & Maier للتحلّل بلا فقدان |
| 18–20 | Chen, *The Entity-Relationship Model* (1976)؛ Elmasri & Navathe (weak entities، cardinality) |
| 21–26 | SQLite *Query Planning*؛ PostgreSQL *Joins*؛ SQL:2016 لـ`LEFT/FULL OUTER JOIN` ودلالات `NULL` في `NOT IN` |
| 27–30، 31–35 | SQLite *The Next-Generation Query Planner*؛ *EXPLAIN QUERY PLAN*؛ *Partial Indexes* |
| 36–40 | ISO SQL:2003 window functions (SQLite *Window Functions*، بما فيها `NTILE`, `LAG`, `ROW_NUMBER`) |
| 41–55 | SQLite *Query Planning*، *The SQLite B-Tree*، *Database File Format* (§1.6 B-tree pages، §2.1 record format)، *EXPLAIN* (VDBE) |
| 56–70 | SQLite *Transactions*، *Locking and Concurrency*، *PRAGMA defer_foreign_keys*؛ Berenson et al., *A Critique of ANSI SQL Isolation Levels* (1995)؛ Adya (write skew)؛ Kung & Robinson (optimistic locking) |
| 71–80 | SQLite *CREATE TABLE* (CHECK, DEFAULT, NOT NULL)، *CREATE TRIGGER*، *CREATE VIEW*، *Partial Indexes* |
| 81–90 | SQLite *VACUUM / VACUUM INTO*، *REINDEX*، *PRAGMA integrity_check*؛ Kleppmann, *Designing Data-Intensive Applications* (ch. 3, 5, 6) |
| 91–95 | DDIA ch. 2 (document vs relational)؛ Redis docs (data types, complexity)؛ MongoDB docs (embedded documents, `$elemMatch`) |
| 96–97 | Fowler (N+1)؛ OWASP *SQL Injection Prevention Cheat Sheet*؛ SQLite *sqlite3_prepare* + bound parameters |
| 98–100 | Kimball & Ross, *The Data Warehouse Toolkit* (star schema، facts/dimensions)؛ Abadi et al., *Column-Oriented Database Systems* (2008) |

## إيه اللي مبسّط، وفين مكتوب

| المحطة | التبسيط | إيه الحقيقي |
|---|---|---|
| 26 | جدول `big_orders` مولَّد اصطناعيًا (20 ألف صف) لتوضيح أثر `CROSS JOIN` | عدد الصفوف الناتج حقيقي ومقروء، والزمن مقيس |
| 45 | رسم شجرة B-tree محسوب من `PRAGMA page_size` وقواعد تنسيق الصفحات الموثّقة | أرقام الصفحات والارتفاع والمسح مقيسة بـ`page_count` و`EXPLAIN`؛ الرسم تمثيل لقواعد الملف مش قراءة بايتات |
| 56–70 | لاعبان تعليميان: «جلسة معاملة ثانية» و«لاعب الأقفال» بيحاكوا توقيت جلستين وأقفال الملف وانتظار الجمود | دلالات الأقفال والعزل مبنية على توثيق SQLite وSQL-92؛ الشذوذ اللي بيتعرض هو الشذوذ المعرَّف رسميًا. الجلسة الأصلية (اللي بتكتب فيها) حقيقية بالكامل على المحرّك |
| 83–86 | النسخ المتماثل والتجزئة والنسخ الاحتياطي بتتعرض بقاعدتين/ملفين حقيقيين على المحرّك (`ATTACH`, `VACUUM INTO`, نسخ ملف) مش بسيرفرات | العمليات نفسها بتنفّذ على المحرّك، وتأخير النسخة ممثَّل بخطوات قابلة للقياس |
| 91–95 | Redis وMongoDB ممثَّلين بجداول (`redis_like`, مستندات JSON في أعمدة) لأن المختبر ملف واحد بمحرّك واحد | الاستعلامات والبنية والتكلفة معروضة بصدق؛ والمحطة بتقول صراحة إنها نمذجة على SQLite مش Redis/Mongo حقيقي |
| 96 | N+1 متعمَّد: 100 استعلام بدل استعلام واحد، والزمن مقيس | المشكلة حقيقية ومقيسة، مش تقدير |
| 100 | تخزين عمودي ممثَّل بجدول لكل عمود مقابل جدول صفوف | عدد الأعمدة المقروءة والزمن مقيسان؛ الفرق في التكلفة حقيقي في المحرّك |

## ليه ملف واحد أوفلاين

نفس شكل مختبر الأفكار الصعبة: ملف HTML واحد، بدون شبكة، عشان يفتح بعد سنين من غير تثبيت ولا سيرفر. الـWASM مضمّن base64 جوه الملف، فمفيش أي طلب خارجي وقت التشغيل.
