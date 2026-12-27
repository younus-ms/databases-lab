// ==========================================================================
// سكربت البناء: يدمج القالب + الأنماط + محرّك SQLite (JS + wasm base64)
// + طبقة الجلسة + المحرّك الأساسي + كل ملفات المحطات في ملف HTML واحد.
//   node build.mjs   →   Databases-Lab.html
// السبب: التطبيق لازم يفتح بالدبل كليك من فلاشة، بدون سيرفر وبدون إنترنت.
// ==========================================================================
import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(new URL(import.meta.url).pathname);
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const readB64 = (p) => fs.readFileSync(path.join(root, p)).toString('base64');

// المحطات: كل ملف بالشكل station-NN-*.js محطة واحدة، والترتيب أبجدي بالأرقام.
const stationFiles = fs.readdirSync(root)
  .filter((f) => /^station-\d+.*\.js$/.test(f))
  .sort((a, b) => parseInt(a.slice(8), 10) - parseInt(b.slice(8), 10));

const stations = stationFiles.map((f) => `/* ---- ${f} ---- */\n` + read(f)).join('\n\n');

let html = read('template.html');
html = html.replace('/*{{STYLES}}*/', () => read('styles.css'))
  .replace('/*{{SQLJS}}*/', () => read('sql-wasm.js'))
  .replace('/*{{WASM}}*/', () => readB64('sql-wasm.wasm'))
  .replace('/*{{ENGINE}}*/', () => read('engine.js'))
  .replace('/*{{SIM}}*/', () => read('sim.js'))
  .replace('/*{{CORE}}*/', () => read('core.js'))
  .replace('/*{{STATIONS}}*/', () => stations);

if (html.includes('</script>', html.indexOf('<script>') + 9) === false) { /* noop */ }
fs.writeFileSync(path.join(root, 'Databases-Lab.html'), html);

// فهرس المحطات: يُستخدم في README تلقائيًا حتى لا يتعارض الجدول مع الكود.
const rows = [];
for (const f of stationFiles) {
  const src = read(f);
  const num = (src.match(/num:\s*(\d+)/) || [])[1];
  const ar = (src.match(/title:\s*\{\s*ar:\s*'([^']*)'/) || [])[1] || '';
  const en = (src.match(/title:\s*\{\s*ar:\s*'[^']*',\s*en:\s*'([^']*)'/) || [])[1] || '';
  const cat = (src.match(/cat:\s*'([^']*)'/) || [])[1] || '';
  rows.push(`| ${num} | ${ar} | ${en} | ${cat} |`);
}
fs.writeFileSync(path.join(root, 'docs', 'stations.md'),
  `<!-- مولّد تلقائيًا من build.mjs — لا تعدّله يدويًا. -->\n# المحطات · Stations\n\n| # | المحطة | Station | التصنيف |\n|---|---|---|---|\n${rows.join('\n')}\n`);

console.log('stations:', stationFiles.length,
  '| built:', (Buffer.byteLength(html) / 1024 / 1024).toFixed(2) + ' MB');
