// Local lab check (file:// preview, no Shopify CDN): CLS and LCP under 4x CPU throttle.
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const qa = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch();
for (const [w, h, mobile] of [[1672, 941, false], [390, 844, true]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
  const p = await c.newPage();
  const cdp = await c.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.addInitScript(() => {
    window.__cls = 0; window.__lcp = 0; window.__lcpEl = '';
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__lcp = e.startTime; window.__lcpEl = e.element ? e.element.tagName + '.' + e.element.className : ''; })).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  await p.goto('file://' + path.join(qa, 'preview/index.html'), { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => ({ cls: +window.__cls.toFixed(4), lcp: Math.round(window.__lcp), lcpEl: window.__lcpEl }));
  console.log(w + 'px', JSON.stringify(r));
  await c.close();
}
await b.close();
