// فحص المحتوى: يحمّل كل ملفات المحطات في نود، يشغّل السكربت التمهيدي
// والاستعلام الابتدائي والحل على محرّك SQLite الحقيقي، ويطبع نتيجة الفحص.
//   node verify.mjs [رقم المحطة]
import initSqlJs from './sql-wasm.js';
import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(new URL(import.meta.url).pathname);
const only = process.argv[2] ? parseInt(process.argv[2], 10) : null;
const SQL = await initSqlJs({ wasmBinary: fs.readFileSync(path.join(root, 'sql-wasm.wasm')) });

// بدائل مصغّرة لدوال المتصفح التي تستخدمها ملفات المحطات.
const LAB = {
  stations: [],
  define(s) { this.stations.push(s); },
  lang: 'ar',
  t: (ar, en) => ar,
  pick: (o) => (o == null ? '' : typeof o === 'string' ? o : (o.ar != null ? o.ar : o.en)),
  fmt: (v, d) => (v == null ? '—' : String(v)),
  ms: (v) => v + ' ms',
  esc: (s) => String(s == null ? '' : s),
  h: { esc: (s) => String(s == null ? '' : s) }
};
global.LAB = LAB;
global.window = { LAB };

class Session {
  constructor(seed) {
    this.db = new SQL.Database();
    try { this.db.run('PRAGMA foreign_keys = ON'); } catch (e) {}
    if (seed) this.db.run(seed);
  }
  run(sql) {
    const t0 = performance.now();
    try {
      const sets = this.db.exec(sql);
      return { ok: true, sets, changes: this.db.getRowsModified(), ms: performance.now() - t0, sql };
    } catch (e) {
      return { ok: false, sets: [], error: e.message, ms: performance.now() - t0, sql };
    }
  }
  schema() {
    const out = [];
    const r = this.db.exec("SELECT type,name,sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'view' THEN 1 ELSE 2 END, name");
    if (!r.length) return out;
    for (const v of r[0].values) {
      const [type, name] = v;
      const o = { type, name, cols: [], rows: null };
      if (type === 'table') {
        try {
          const c = this.db.exec('PRAGMA table_info(' + JSON.stringify(name) + ')');
          o.cols = (c[0] ? c[0].values : []).map((x) => ({ name: x[1], type: x[2] || '', notnull: !!x[3], pk: !!x[5] }));
          const cnt = this.db.exec('SELECT count(*) FROM "' + name.replace(/"/g, '""') + '"');
          o.rows = cnt[0].values[0][0];
        } catch (e) {}
      }
      out.push(o);
    }
    return out;
  }
  plan(sql) {
    try {
      const r = this.db.exec('EXPLAIN QUERY PLAN ' + sql);
      return r.length ? r[0].values.map((v) => ({ id: v[0], parent: v[1], detail: String(v[3]) })) : [];
    } catch (e) { return []; }
  }
}
LAB.Session = Session;

const files = fs.readdirSync(root).filter((f) => /^station-\d+.*\.js$/.test(f))
  .sort((a, b) => parseInt(a.slice(8), 10) - parseInt(b.slice(8), 10));

let bad = 0;
for (const f of files) {
  const src = fs.readFileSync(path.join(root, f), 'utf8');
  const before = LAB.stations.length;
  try { new Function('LAB', 'window', src)(LAB, global.window); } catch (e) { console.log(`✗ ${f}: لا يُحمّل — ${e.message}`); bad++; continue; }
  const s = LAB.stations[LAB.stations.length - 1];
  if (LAB.stations.length === before || !s) { console.log(`✗ ${f}: لم يسجّل محطة`); bad++; continue; }
  if (only && s.num !== only) continue;

  const problems = [];
  let session;
  try { session = new Session(s.setup); } catch (e) { problems.push('setup: ' + e.message); }
  const q = session ? session.run(s.query || 'SELECT 1') : null;
  if (q && !q.ok) problems.push('query: ' + q.error);
  let sol = null;
  if (session && s.fresh) session = new Session(s.setup);
  if (session && s.solution) {
    if (s.runEach) {
      let err = null;
      for (const q of s.solution.split(';').map((x) => x.trim()).filter(Boolean)) {
        const r = session.run(q);
        if (!r.ok) err = err || r;
      }
      sol = { ok: true, error: null, sets: [], sql: s.solution, changes: 0, ms: 0 };
    } else sol = session.run(s.solution);
    if (!sol.ok && !s.expectError) problems.push('solution error: ' + sol.error);
  }
  let verdict = null;
  if (s.check && sol) {
    const set = sol.sets && sol.sets.length ? sol.sets[sol.sets.length - 1] : null;
    try {
      verdict = s.check({ res: sol, set, error: sol.error, plan: session.plan(s.solution), tags: {}, session, sql: s.solution, api: {} });
    } catch (e) { problems.push('check threw: ' + e.message); }
  }
  const ok = problems.length === 0 && (!verdict || verdict.ok);
  if (!ok) bad++;
  const t = s.title.ar || '';
  console.log(`${ok ? '✓' : '✗'} ${String(s.num).padStart(3)} ${t.slice(0, 46).padEnd(48)} rows=${q && q.ok && q.sets.length ? q.sets[0].values.length : '-'}${verdict ? ' | check: ' + (verdict.ok ? 'ok' : 'FAIL') : ''}${problems.length ? ' | ' + problems.join(' ; ') : ''}`);
  if (verdict && !verdict.ok) console.log('     ↳ ' + String(verdict.msg).replace(/\s+/g, ' ').slice(0, 160));
}
console.log(bad ? `\n${bad} محطة تحتاج مراجعة` : '\nكل المحطات سليمة');
process.exit(bad ? 1 : 0);
