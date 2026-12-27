// أداة التصوير والفحص: تفتح الملف في كروم بلا واجهة، تنتظر تحميل المحطة،
// تصوّرها، وتطبع أي خطأ في الـ console. تُستخدم لإنتاج لقطات التسليم وللفحص.
//   node shot.mjs --hash "#/s1" --out /workspace/shots/s1.png [--w 1440 --h 1000]
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';

const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const file = path.resolve(arg('file', '/workspace/dblab/Databases-Lab.html'));
const hash = arg('hash', '#/');
const out = arg('out', '/workspace/shots/shot.png');
const W = parseInt(arg('w', '1440'), 10), H = parseInt(arg('h', '1000'), 10);
const full = args.includes('--full');
const wait = parseInt(arg('wait', '900'), 10);
const click = arg('click', null);       // selector to click before shooting
const typeText = arg('type', null);     // text typed into the SQL editor
const typeFile = arg('type-file', null);
const lang = arg('lang', null);

fs.mkdirSync(path.dirname(out), { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--allow-file-access-from-files', '--font-render-hinting=none']
});
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
const errs = [];
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));

const url = 'file://' + file + (lang ? '?lang=' + lang : '') + hash;
await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => window.LAB && window.LAB.sqlVersion, { timeout: 20000 });
await new Promise((r) => setTimeout(r, wait));
if (click) { try { await page.click(click); await new Promise((r) => setTimeout(r, 500)); } catch (e) { errs.push('click failed: ' + e.message); } }
const typeBody = typeFile ? fs.readFileSync(typeFile, 'utf8') : typeText;
if (typeBody) {
  await page.evaluate((t) => { const ta = document.querySelector('textarea.sql'); if (ta) { ta.value = t; } }, typeBody);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button.btn')].find((x) => /شغّل|Run/.test(x.textContent)); if (b) b.click(); });
  await new Promise((r) => setTimeout(r, 500));
}
await page.screenshot({ path: out, fullPage: full });
const info = await page.evaluate(() => ({
  title: document.title,
  h1: (document.querySelector('.station h1') || document.querySelector('.hero h1') || {}).textContent || '',
  rows: document.querySelectorAll('.rgrid tbody tr').length,
  metrics: [...document.querySelectorAll('.metric .mv')].map((e) => e.textContent),
  feedback: (document.querySelector('.feedback') || {}).textContent || ''
}));
console.log(JSON.stringify({ out, info, errors: errs }, null, 1));
await browser.close();
