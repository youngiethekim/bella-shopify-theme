// Screenshots of the local preview at every QA viewport.
// Desktop reference size comes from qa/reference/*.webp|png when present; else 1672x941.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const qa = path.dirname(fileURLToPath(import.meta.url));
const url = 'file://' + path.join(qa, 'preview/index.html');
const shots = path.join(qa, 'screenshots');
fs.mkdirSync(shots, { recursive: true });

let ref = { w: 1672, h: 941 };
const refFile = fs.readdirSync(path.join(qa, 'reference')).find((f) => /\.(webp|png|jpe?g)$/i.test(f));
const widths = [1920, 1672, 1648, 1440, 1280, 1024, 768, 430, 390, 375];
const browser = await chromium.launch();
if (refFile) {
  const p = await browser.newPage();
  await p.goto('file://' + path.join(qa, 'reference', refFile));
  ref = await p.evaluate(() => ({ w: document.images[0].naturalWidth, h: document.images[0].naturalHeight }));
  await p.close();
}
console.log('reference size', ref, refFile || '(no reference file; using 1672x941)');
const report = [];
for (const w of widths) {
  const mobile = w <= 430;
  const ctx = await browser.newContext({ viewport: { width: w, height: w === ref.w ? ref.h : mobile ? 844 : 941 }, deviceScaleFactor: 1, hasTouch: mobile, isMobile: mobile });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const m = await page.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
    const h1 = document.querySelector('.bella-hero2__heading');
    const lines = h1 ? Math.round(h1.getBoundingClientRect().height / parseFloat(getComputedStyle(h1).lineHeight)) : 0;
    return {
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      header: r('.bh-header__bar'), logo: r('.bh-header__logo'), cta: r('.bh-header__cta'),
      h1: r('.bella-hero2__heading'), h1Lines: lines, h1Font: h1 && getComputedStyle(h1).fontFamily.split(',')[0],
      text: r('.bella-hero2__text'), primary: r('.bella-hero2__ctas .bella-btn--primary'), secondary: r('.bella-hero2__ctas .bella-btn--outline'),
      compare: r('.bic'), benefits: r('.bella-hero2__benefits'), upload: r('.bella-upload__panel'), trust: r('.bella-trust__bar'),
      fontsLoaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family + ' ' + f.weight),
    };
  });
  await page.screenshot({ path: path.join(shots, `home-${w}.png`), fullPage: true });
  if (w === ref.w) await page.screenshot({ path: path.join(shots, `home-${w}-viewport.png`) });
  report.push({ width: w, ...m, errors });
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(shots, 'metrics.json'), JSON.stringify(report, null, 1));
for (const r of report) console.log(r.width, 'overflowX', r.overflowX, 'h1', r.h1, r.h1Lines + ' lines', r.h1Font, 'cmp', r.compare, 'upload', r.upload, 'trust', r.trust, r.errors.length ? 'ERR ' + r.errors.join(' | ') : '');
console.log('fonts', report[1].fontsLoaded.join(', '));
