// Functional checks for the redesigned homepage sections (local preview).
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const qa = path.dirname(fileURLToPath(import.meta.url));
const url = 'file://' + path.join(qa, 'preview/index.html');
const scratch = process.argv[2];
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass, detail }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : '')); };
const browser = await chromium.launch();

// ---------- desktop ----------
let ctx = await browser.newContext({ viewport: { width: 1672, height: 941 } });
let page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && !/fonts|ERR_FILE|favicon/.test(m.text()) && errors.push(m.text()));
await page.goto(url, { waitUntil: 'networkidle' });
await page.evaluate(() => { window.__ev = []; const p = window.dataLayer = window.dataLayer || []; const push = p.push.bind(p); p.push = (o) => { window.__ev.push(o.event); return push(o); }; });
const pos = () => page.$eval('.bic', (e) => parseFloat(e.style.getPropertyValue('--pos')));
ok('slider starts at 47%', (await pos()) === 47, String(await pos()));
const box = await page.$eval('.bic', (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
await page.mouse.move(box.x + box.w * 0.47, box.y + box.h / 2); await page.mouse.down();
await page.mouse.move(box.x + box.w * 0.8, box.y + box.h / 2, { steps: 8 }); await page.mouse.up();
ok('mouse drag moves divider', Math.abs((await pos()) - 80) < 2, String(await pos()));
await page.focus('.bic__range'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
ok('keyboard arrows move divider', Math.abs((await pos()) - 78) < 1.5, String(await pos()));
await page.keyboard.press('Home'); ok('Home key goes to 0%', (await pos()) === 0);
const clip = await page.$eval('.bic__before', (e) => getComputedStyle(e).clipPath); ok('before image clipped by --pos', /inset/.test(clip), clip);
const ratio = await page.$eval('.bic img', (i) => { const r = i.getBoundingClientRect(); return [r.width / r.height, getComputedStyle(i).objectFit]; });
ok('images fill frame with object-fit: cover (no stretch)', ratio[1] === 'cover', ratio.join(' '));

// header dropdown
await page.click('.bh-header__drop summary');
ok('Services dropdown opens', await page.$eval('.bh-header__drop', (d) => d.open));
const svcLinks = await page.$$eval('.bh-header__panel a', (as) => as.map((a) => a.getAttribute('href')));
ok('Services dropdown has service links', svcLinks.length >= 6, svcLinks.join(' '));
await page.keyboard.press('Escape'); ok('Escape closes dropdown', !(await page.$eval('.bh-header__drop', (d) => d.open)));
const hrefs = await page.$$eval('.bh-header a, .bella-hero2 a', (as) => as.map((a) => a.textContent.trim().replace(/\s+/g, ' ') + ' → ' + a.getAttribute('href')));
ok('header + hero links present', hrefs.length > 8, hrefs.join(' | '));
ok('one H1 in redesigned sections', (await page.$$('h1')).length === 1);

// upload
const input = await page.$('.bella-upload input[type=file]');
await input.setInputFiles([path.join(scratch, 't0.jpg'), path.join(scratch, 't1.jpg'), path.join(scratch, 'notes.txt')]);
const items = await page.$$eval('.bella-upload__item', (l) => l.length);
ok('valid photos previewed, invalid rejected', items === 2, items + ' previews');
const err = await page.$eval('[data-error]', (e) => e.textContent);
ok('rejection explained in role=alert', /supported photo type/.test(err), err);
const href = await page.$eval('[data-continue]', (a) => a.getAttribute('href'));
ok('continue link carries photo count', /quantity=2$/.test(href), href);
const status = await page.$eval('[data-status]', (e) => e.textContent);
ok('status never claims an upload happened', /Not uploaded yet/.test(status), status);
await input.setInputFiles([path.join(scratch, 't0.jpg')]);
ok('duplicate file not added twice', (await page.$$eval('.bella-upload__item', (l) => l.length)) === 2);
await page.click('.bella-upload__remove');
ok('remove button removes a photo', (await page.$$eval('.bella-upload__item', (l) => l.length)) === 1);
ok('count updates after removal', /quantity=1$/.test(await page.$eval('[data-continue]', (a) => a.getAttribute('href'))));
// drag and drop
const dt = await page.evaluateHandle(() => { const d = new DataTransfer(); d.items.add(new File([new Uint8Array(10)], 'room.png', { type: 'image/png' })); return d; });
await page.dispatchEvent('.bella-upload__panel', 'drop', { dataTransfer: dt });
ok('drag and drop adds photos', (await page.$$eval('.bella-upload__item', (l) => l.length)) === 2);
const ev = await page.evaluate(() => window.__ev);
ok('analytics events fired', ['bella_compare_interact', 'bella_upload_initiated', 'bella_photos_selected', 'bella_upload_failed'].every((e) => ev.includes(e)), ev.join(', '));
ok('no JS errors (desktop)', errors.length === 0, errors.join(' | '));
await ctx.close();

// ---------- mobile ----------
ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
page = await ctx.newPage(); const merr = []; page.on('pageerror', (e) => merr.push(e.message));
await page.goto(url, { waitUntil: 'networkidle' });
ok('no horizontal scroll at 375', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
const order = await page.evaluate(() => ['.bella-hero2__heading', '.bella-hero2__text', '.bella-hero2__ctas .bella-btn--primary', '.bella-hero2__ctas .bella-btn--outline', '.bic', '.bella-hero2__benefits', '.bella-upload__panel', '.bella-trust__bar'].map((s) => document.querySelector(s).getBoundingClientRect().top));
ok('mobile content order matches spec', order.every((v, i) => i === 0 || v > order[i - 1]), order.map(Math.round).join(' < '));
const small = await page.$$eval('.bh-header a, .bh-header summary, .bella-home a, .bella-home label.bella-btn, .bella-home button', (els) => els.filter((e) => { const d = e.closest('details:not([open])'); if (d && !e.matches('summary')) return false; if (getComputedStyle(e).display === 'none' || !e.offsetParent) return false; const r = e.getBoundingClientRect(); return r.width && (r.height < 44 || r.width < 44); }).map((e) => e.className + ' ' + e.textContent.trim().slice(0, 20)));
ok('visible touch targets ≥ 44px', small.length === 0, small.join(' | '));
const mb = await page.$eval('.bic', (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
await page.evaluate(({ x, y }) => window.scrollTo(0, 0), mb);
const m0 = await page.$eval('.bic', (e) => e.getBoundingClientRect().top);
const posM = () => page.$eval('.bic', (e) => parseFloat(e.style.getPropertyValue('--pos')));
// synthesize a touch drag via pointer events
await page.$eval('.bic', (el) => {
  const r = el.getBoundingClientRect(); const y = r.top + r.height / 2;
  const fire = (t, x) => el.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, isPrimary: true, button: 0 }));
  fire('pointerdown', r.left + r.width * 0.5); fire('pointermove', r.left + r.width * 0.25); fire('pointerup', r.left + r.width * 0.25);
});
ok('touch drag moves divider', Math.abs((await posM()) - 25) < 2, String(await posM()));
await page.click('.bh-header__burger summary');
ok('mobile menu opens', await page.$eval('.bh-header__burger', (d) => d.open));
ok('mobile menu has order CTA', (await page.$$('.bh-header__sheet .bella-btn')).length === 1);
ok('no JS errors (mobile)', merr.length === 0, merr.join(' | '));
await ctx.close();
await browser.close();
fs.writeFileSync(path.join(qa, 'functional-results.json'), JSON.stringify(results, null, 1));
console.log(`\n${results.filter((r) => r.pass).length}/${results.length} passed`);
