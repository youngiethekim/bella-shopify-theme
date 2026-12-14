// Typography candidates for the hero headline, rendered at the 1672px reference metrics,
// for side-by-side matching against qa/reference once the approved image is available.
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const qa = path.dirname(fileURLToPath(import.meta.url));
const fonts = [
  ['DM Serif Display', 'DM+Serif+Display', 400, '-0.045em'],
  ['Libre Caslon Display', 'Libre+Caslon+Display', 400, '-0.03em'],
  ['Cormorant Garamond', 'Cormorant+Garamond:wght@500', 500, '-0.02em'],
  ['Fraunces', 'Fraunces:opsz,wght@9..144,400', 400, '-0.04em'],
  ['Playfair Display', 'Playfair+Display', 400, '-0.035em'],
  ['Bodoni Moda', 'Bodoni+Moda:opsz,wght@6..96,400', 400, '-0.035em'],
];
const html = `<!doctype html><html><head>${fonts.map((f) => `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${f[1]}&display=block">`).join('')}
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500&display=block">
<style>body{margin:0;background:#F5F1EB;font-family:Jost;color:#201D18;padding:30px 40px}.row{display:flex;align-items:flex-end;gap:40px;border-bottom:1px solid #d9d0c4;padding:18px 0}
h1{margin:0;font-size:76px;line-height:.99;width:600px}.meta{font-size:15px;color:#5a554d;width:260px}.meta b{display:block;font-size:18px;color:#201D18}
.stat{font-size:40px;line-height:1}</style></head><body>
${fonts.map((f) => `<div class="row"><h1 style="font-family:'${f[0]}';font-weight:${f[2]};letter-spacing:${f[3]}">Make every listing<br>irresistible.</h1>
<div><div class="stat" style="font-family:'${f[0]}';font-weight:${f[2]}">4.9 ★ &nbsp;11,000+</div></div>
<div class="meta"><b>${f[0]}</b>weight ${f[2]} · tracking ${f[3]} · 76/75px</div></div>`).join('')}</body></html>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: path.join(qa, 'comparisons/typography-candidates.png'), fullPage: true }); await b.close();
