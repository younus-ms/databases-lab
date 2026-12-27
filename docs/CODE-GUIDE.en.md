# Code guide — Databases Lab

How the source is laid out and how it becomes one HTML file. The source itself is commented in Arabic; this is the map.

## 1. Architecture

```
template.html   ← fixed shell (header, index, station area, log)
styles.css      ← design
sql-wasm.js     ← sql.js (SQLite 3.49.1 → WASM)
sql-wasm.wasm   ← the engine bytes
engine.js       ← LAB.sqlInit / LAB.Session / EXPLAIN / stats / view helpers
sim.js          ← two teaching players (transactions, locks)
core.js         ← i18n, index, workbench, run and check
station-NN-*.js ← 100 files, one station each
build.mjs       ← merges everything into Databases-Lab.html
```

No bundler, no framework. `build.mjs` reads the template and the stations, wraps the WASM as base64, and writes a single file.

## 2. `engine.js` — engine and session

- `LAB.sqlInit()` decodes the base64 WASM from `<script id="sql-wasm-b64">` and boots `initSqlJs` once, caching the promise.
- `LAB.Session` wraps `db.exec()`:
  - `open(sql)` runs the station's `setup`.
  - `run(sql)` runs the user's query and returns `{ set, ms, changes, error, statements }`.
  - `plan(sql)` takes `EXPLAIN QUERY PLAN` for the last `SELECT`/DML and renders the tree (SCAN / SEARCH / USE TEMP B-TREE / MULTI-INDEX OR).
  - `vdbe(sql)` returns raw `EXPLAIN` — the virtual machine program.
  - `schema()` reads `pragma_table_info` for every table and refreshes after DDL.
  - `stats()` reads `page_count`, `page_size`, `freelist_count`.
- `LAB.splitStatements()` splits on `;` while respecting string literals, comments, **and `BEGIN … END` trigger bodies** — otherwise a trigger gets cut in half.
- `LAB.h` holds the view helpers: `grid` (result table with correct RTL/LTR), `plan`, `metrics` (ms / pages / rows chips), `editor`, `runbar`.

## 3. `sim.js` — the two teaching players

- `LAB.txn` is a second transaction session on the same database: it can open a transaction, read, write and roll back, and you see what your own session sees at that moment. That is what makes dirty reads and phantoms appear or not appear.
- `LAB.lockPlayer` is a multi-resource lock player: who holds which lock, who waits, and when a circular wait becomes a deadlock. Ordering and detection follow documented semantics; it is not real thread scheduling.

## 4. `core.js` — UI and execution

- i18n: `LAB.t(ar, en)` returns the current language. `LAB.lang` persists in `localStorage`; the default comes from `?lang=` then the browser language.
- `LAB.define(station)` registers a station: `num`, `cat`, `title`, `fact`, `setup`, `query`, `rows`, `task`, `hint`, `solution`, `check`, plus optional flags `fresh` (new session per run), `runEach` (run each statement separately), `expectError` (the error is the lesson).
- `openStation()` builds the setup + editor + run bar, runs `setup` in a fresh session, then the first query.
- `check()` lets each station test its own result — row count, a specific value, or an expected error — and the verdict shows immediately.

## 5. Station files

Each file starts with an Arabic comment (station number and lesson), then `LAB.define({...})`: the facts, the seed data, the first query, the task, and the check. Stations that demonstrate an error say so explicitly.

## 6. `build.mjs`

Reads `template.html`, injects `styles.css`, `sql-wasm.js`, the station files in order and `core.js`, base64-wraps `sql-wasm.wasm`, generates `docs/stations.md` from the station metadata, and writes `Databases-Lab.html`. It prints the station count and file size.

## 7. Two gates before publishing

- `verify.mjs` loads `sql-wasm.js` in node, builds a session per station, runs `setup` + `query` + `solution` + `check`, and reports any failure with its message.
- `shot.mjs` drives headless Chrome at the built file, screenshots a station (`--hash '#/s45'`) in a chosen language, and the image is inspected before publishing.

## 8. Adding a station

1. Create `station-101-name.js` in the same shape with `num: 101`.
2. Add it to `build.mjs` (or let the glob pick it up).
3. `node build.mjs && node verify.mjs`, then a screenshot.
