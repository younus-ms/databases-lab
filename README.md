# مختبر قواعد البيانات — 100 محطة تفاعلية

**Databases Lab** · ملف HTML واحد، يعمل أوفلاين، بمحرّك SQLite حقيقي (WebAssembly) جوه الصفحة.

![المختبر](screenshot.png)

## إيه ده؟

مئة محطة، كل واحدة بتشغّل قاعدة بيانات حقيقية في المتصفح: بتكتب أو تعدّل الاستعلام، تشوف الصفوف راجعة، وتشوف المحرّك عمل إيه — خطة التنفيذ، الفهرس اللي استخدمه، الصفحات اللي قرأها، القفل اللي خده، والشذوذ (anomaly) اللي ظهر أو ما ظهرش. مش صور ولا محاكاة: `sql.js` بيترجم SQLite 3.49.1 لـ WebAssembly، فكل رقم في الشاشة مقروء من المحرّك نفسه (`EXPLAIN QUERY PLAN`، `sqlite3_status`، `PRAGMA page_count`، `sqlite_stat1`، `PRAGMA database_list`).

## التشغيل

1. افتح `Databases-Lab.html` بأي متصفح حديث (Chrome/Edge/Firefox/Safari) — دبل كليك، مفيش سيرفر ومفيش إنترنت.
2. من الشاشة الرئيسية اختار محطة، أو استخدم البحث والفلاتر بالتصنيف.
3. زرار اللغة في الهيدر بيبدّل **عربي / English**، والاختيار بيتحفظ. الافتراضي بيتحدد من `?lang=ar` أو `?lang=en` في اللينك، وإلا من لغة المتصفح.

## المحطات

جدول المئة محطة كامل بالعربي والإنجليزي والتصنيف: [`docs/stations.md`](docs/stations.md).

التصنيفات: النموذج العلائقي والمفاتيح · التطبيع · ER · الربط · التجميع · الاستعلامات الفرعية · دوال النوافذ · الفهارس وB-tree · خطط التنفيذ · المعاملات وACID · مستويات العزل · الأقفال والجمود · MVCC · القيود · العروض والإجراءات والـtriggers · التقسيم · النسخ المتماثل · التجزئة · النسخ الاحتياطي وPITR · SQL مقابل NoSQL · CAP · نماذج الاتساق · Redis · MongoDB · ORMs وN+1 · الحقن · الترحيلات · OLTP/OLAP · مخطط النجمة · ETL · التخزين العمودي · تحسين الاستعلامات.

## البنية

```
template.html        هيكل الصفحة (هيدر، فهرس، منطقة محطة، سجل)
styles.css           التصميم، RTL/LTR، الوضع الليلي
sql-wasm.js          sql.js 1.13 — محمّل SQLite المُترجم
sql-wasm.wasm        المحرّك نفسه (مضمّن base64 جوه الـHTML وقت البناء)
engine.js            تهيئة المحرّك، الجلسة، EXPLAIN، الإحصاءات، أدوات العرض
sim.js               لاعبان تعليميان: جلسة معاملات ثانية، ولاعب أقفال
core.js              الترجمة ar/en، الفهرس، الورشة، التشغيل والتحقّق
station-NN-*.js      محطة لكل ملف (100 ملف)
build.mjs            يدمج كل ده في Databases-Lab.html
verify.mjs           بوّابة المحتوى: يشغّل كل محطة على sql.js الحقيقي في node
shot.mjs             بوّابة الصورة: كروم بلا واجهة + لقطة شاشة
```

شرح الكود بالتفصيل، بالعربي والإنجليزي، مع تعليقات المصدر: [`docs/CODE-GUIDE.ar.md`](docs/CODE-GUIDE.ar.md) · [`docs/CODE-GUIDE.en.md`](docs/CODE-GUIDE.en.md). والمصادر والنسخة والتبسيطات: [`SOURCES.md`](SOURCES.md).

## البناء من المصدر

```bash
cd dblab
npm install            # puppeteer-core فقط، للقطات
node build.mjs         # → Databases-Lab.html
node verify.mjs        # 100 محطة على محرّك حقيقي
node shot.mjs --hash '#/s45' --out shots/s45.png
```

## ملاحظات أمانة

- كل محطة بتقول صراحةً إيه اللي حقيقي وإيه اللي مبسّط (في صندوق «إيه الحقيقي هنا»).
- لاعبان في المحطات 56–70 (جلسة معاملات ثانية ولاعب الأقفال) نموذج تعليمي مبني على دلالات SQLite الموثّقة وعزل SQL-92 — مش جدولة خيوط حقيقية، والفرق مكتوب في المحطة وفي `SOURCES.md`.
- رسم شجرة B-tree في المحطة 45 محسوب من `PRAGMA page_size` وقواعد تنسيق الصفحات الموثّقة، مش مقروء من داخل ملف القاعدة.

---

# Databases Lab — 100 interactive stations

One offline HTML file with a real SQLite engine (WebAssembly) running inside the page.

## What it is

A hundred stations, each one runs a real database in the browser: you write or edit the query, see the rows come back, and see what the engine did — the plan, the index used, the pages read, the lock taken, the isolation anomaly appearing or not. Not pictures, not a simulation: `sql.js` compiles SQLite 3.49.1 to WebAssembly, so every number on screen is read from the engine itself (`EXPLAIN QUERY PLAN`, `sqlite3_status`, `PRAGMA page_count`, `sqlite_stat1`, `PRAGMA database_list`).

## Running it

1. Open `Databases-Lab.html` in any modern browser. Double click; no server, no internet.
2. Pick a station from the home screen, or search and filter by category.
3. The header language button switches **Arabic / English** and remembers your choice. The default comes from `?lang=ar` or `?lang=en` in the URL, otherwise from the browser language.

## Stations

Full table of all 100, in Arabic and English with categories: [`docs/stations.md`](docs/stations.md).

## Layout

Same shape as the Hard Ideas Lab: `template.html` + `styles.css` + one file per station + `build.mjs` merging everything into a single HTML. `engine.js` owns the engine session, EXPLAIN, statistics and view helpers; `sim.js` owns the two teaching players; `core.js` owns i18n, the index and the workbench.

## Build from source

```bash
npm install && node build.mjs && node verify.mjs
```

## Honesty notes

- Every station states what is real and what is simplified in its own "what is real here" box.
- The two players in stations 56–70 (second transaction session, lock player) are a teaching model built on documented SQLite locking and SQL-92 isolation semantics, not real thread scheduling; the difference is stated in the station and in `SOURCES.md`.
- The B-tree drawing in station 45 is computed from `PRAGMA page_size` and documented page-format rules, not read out of the database file.

---

## التشغيل على لينكس · Running on Linux

```bash
./run.sh        # يقدّم الملف على http://localhost:8000 ويطبع الرابط
```
أو افتح `Databases-Lab.html` بالنقر المزدوج: نفس الملف يعمل بدون سيرفر وبدون إنترنت.
الخطوات على ويندوز فوق زي ما هي؛ لينكس محتاج بس `python3` (موجود في أي توزيعة).

![تشغيل المعمل على لينكس · the lab running on Linux](screenshot-linux.png)

### ما تم التحقق منه · What was verified

- بُني الملف واتفتح في Chrome (headless) على لينكس في ٢٧ ديسمبر ٢٠٢٦: الصفحة اترسمت، ومفيش أخطاء JavaScript في الـ console.
- `run.sh` اتجرّب على لينكس وقدّم الصفحة برد 200.
- الصورة أعلاه لقطة من التشغيل الفعلي، مش رسم توضيحي.
- لم يُجرَّب على ويندوز في الجولة دي؛ خطوات ويندوز فوق متوثّقة من قبل.

Verified on Linux on 27 December 2026: the file was built and opened in headless Chrome with no JavaScript
console errors, `run.sh` served the page over HTTP (200), and the screenshot above comes from that run. It was
not re-tested on Windows in this pass; the Windows steps above are the earlier documented ones.
