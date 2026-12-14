// Side-by-side, 50% overlay and pixel-diff of the approved reference vs. the
// rendered 1672px viewport screenshot. Run `npm run shots` first.
// Needs qa/reference/bella-approved-design.(webp|png|jpg) — copy it from ../references/.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { fileURLToPath } from 'node:url';
const qa = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.join(qa, 'reference');
const repoRef = path.join(qa, '..', 'references');
if (fs.existsSync(repoRef)) for (const f of fs.readdirSync(repoRef)) if (/approved/i.test(f)) fs.copyFileSync(path.join(repoRef, f), path.join(refDir, f));
const refFile = fs.readdirSync(refDir).find((f) => /\.(webp|png|jpe?g)$/i.test(f));
if (!refFile) { console.error('No reference image in qa/reference or references/. Add bella-approved-design.webp and rerun.'); process.exit(2); }

const b = await chromium.launch();
const p = await b.newPage();
// decode the reference (webp included) to PNG through the browser
const refUrl = 'file://' + path.join(refDir, refFile);
await p.goto(refUrl);
const { w, h } = await p.evaluate(() => ({ w: document.images[0].naturalWidth, h: document.images[0].naturalHeight }));
await p.setViewportSize({ width: w, height: h });
await p.setContent(`<body style="margin:0"><img src="${refUrl}" style="display:block">`);
await p.waitForLoadState('networkidle');
const refPng = path.join(qa, 'comparisons/reference.png');
await p.screenshot({ path: refPng, clip: { x: 0, y: 0, width: w, height: h } });

const shot = path.join(qa, `screenshots/home-${w}-viewport.png`);
if (!fs.existsSync(shot)) { console.error(`Missing ${shot}; run npm run shots (it reads the reference size).`); process.exit(2); }
const A = PNG.sync.read(fs.readFileSync(refPng)), B = PNG.sync.read(fs.readFileSync(shot));
const diff = new PNG({ width: w, height: h });
const n = pixelmatch(A.data, B.data, diff.data, w, h, { threshold: 0.15, includeAA: false });
fs.writeFileSync(path.join(qa, 'comparisons/diff.png'), PNG.sync.write(diff));
const toUrl = (f) => 'file://' + f;
await p.setViewportSize({ width: w * 2 + 20, height: h });
await p.setContent(`<body style="margin:0;display:flex;gap:20px;background:#fff"><img src="${toUrl(refPng)}"><img src="${toUrl(shot)}"></body>`);
await p.waitForLoadState('networkidle');
await p.screenshot({ path: path.join(qa, 'comparisons/side-by-side.png') });
await p.setViewportSize({ width: w, height: h });
await p.setContent(`<body style="margin:0;position:relative"><img src="${toUrl(refPng)}" style="position:absolute;inset:0"><img src="${toUrl(shot)}" style="position:absolute;inset:0;opacity:.5"></body>`);
await p.waitForLoadState('networkidle');
await p.screenshot({ path: path.join(qa, 'comparisons/overlay.png') });
await b.close();
console.log(`reference ${w}x${h}; ${n} differing pixels (${(100 * n / (w * h)).toFixed(2)}%). Wrote comparisons/side-by-side.png, overlay.png, diff.png`);
