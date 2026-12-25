// Company site checker (company-site/). Real browser, many devices, Arabic + English.
// Run: npx serve -l 5056 company-site   then   node tools/qa/company.js   (COMPANY_BASE to test the live site)
const { chromium, devices } = require('playwright');
const B = process.env.COMPANY_BASE || 'http://localhost:5056/';
const DEVS = [['Galaxy S24', devices['Galaxy S24']], ['iPhone SE', devices['iPhone SE']], ['Galaxy S9+ 320', { viewport: { width: 320, height: 658 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }],
  ['iPhone 15 Pro Max', devices['iPhone 15 Pro Max'] || devices['iPhone 14 Pro Max']], ['iPad Mini', devices['iPad Mini']], ['Laptop 1366', { viewport: { width: 1366, height: 768 } }], ['Desktop 1920', { viewport: { width: 1920, height: 1080 } }]];
const fail = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail.push(m); };
(async () => {
  const b = await chromium.launch();
  for (const [dn, opt] of DEVS) for (const lang of ['ar', 'en']) {
    const tag = `${dn} ${lang}`; const c = await b.newContext({ ...opt }); const p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) errs.push(m.text().slice(0, 140)); });
    await p.goto(B + '?lang=' + lang); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
    ok(await p.evaluate(l => document.documentElement.getAttribute('data-l') === l && document.documentElement.dir === (l === 'ar' ? 'rtl' : 'ltr'), lang), tag + ': language and direction set');
    // walk the whole page (observers, lazy images), then measure
    const H = await p.evaluate(() => document.body.scrollHeight); for (let y = 0; y < H; y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
    await p.waitForTimeout(400);
    const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(w <= 1, tag + `: no sideways scroll (${w})`);
    const out = await p.evaluate(() => [...document.querySelectorAll('main *, header *, footer *')].filter(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && s.visibility !== 'hidden' && (r.right > innerWidth + 2 || r.left < -2) && !e.closest('.chips') && !e.closest('.live-cards') && !e.closest('.hero-art') && !e.closest('svg') && s.position !== 'fixed'; }).map(e => e.tagName + '.' + e.className).slice(0, 3));
    ok(out.length === 0, tag + ': nothing sticks out of the screen ' + out.join(' '));
    const imgs = await p.evaluate(() => [...document.images].filter(i => i.offsetParent && i.getAttribute('src') && !(i.complete && i.naturalWidth > 0)).map(i => i.getAttribute('src')));
    ok(imgs.length === 0, tag + ': all visible images loaded ' + imgs.join(' '));
    const anchors = await p.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => h.length > 1 && !document.getElementById(h.slice(1))));
    ok(anchors.length === 0, tag + ': every in-page link has a target ' + anchors.join(' '));
    const app = await p.evaluate(() => [...document.querySelectorAll('a')].filter(a => /labathome-oman\.vercel\.app/.test(a.href)).length); ok(app >= 3, tag + `: links to the platform (${app})`);
    const small = await p.evaluate(() => [...document.querySelectorAll('a.btn, button')].filter(e => { const r = e.getBoundingClientRect(); return e.offsetParent && r.width > 0 && (r.height < 40 || r.width < 40); }).map(e => (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 20)).slice(0, 3));
    ok(small.length === 0, tag + ': tap targets at least 40px ' + small.join(' | '));
    // before / after
    await p.evaluate(() => document.getElementById('problem').scrollIntoView()); await p.waitForTimeout(200);
    await p.locator('[data-ba="after"]').click();
    ok(await p.evaluate(() => document.getElementById('ba-before').hidden && !document.getElementById('ba-after').hidden && getComputedStyle(document.getElementById('ba-before')).display === 'none'), tag + ': before/after switches');
    await p.locator('[data-ba="before"]').click();
    // party hub: nodes on wide screens, chips on narrow
    await p.evaluate(() => document.getElementById('solution').scrollIntoView()); await p.waitForTimeout(200);
    const sel = (await p.locator('#nodes [data-i]').first().isVisible()) ? '#nodes' : '#chips';
    const names = [];
    for (let i = 0; i < 7; i++) { await p.locator(`${sel} [data-i="${i}"]`).click(); names.push(await p.locator('#panel h3').innerText()); }
    ok(new Set(names).size === 7, tag + `: all 7 parties open their panel (${sel})`);
    // journey: van reaches the last stop and the phone shows the report
    await p.evaluate(() => { const li = [...document.querySelectorAll('#road li')].pop(); li.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(1100);
    const j = await p.evaluate(() => ({ on: document.querySelectorAll('#road li.on').length, t: getComputedStyle(document.getElementById('vanmark')).transform, shot: (document.querySelector('[data-shot-img].on') || {}).getAttribute && document.querySelector('[data-shot-img].on').getAttribute('data-shot-img') }));
    ok(j.on === 6 && j.t !== 'none' && j.shot === 'report', tag + `: van follows the visit (${j.on} stops, shot ${j.shot})`);
    // switch language and back
    await p.evaluate(() => scrollTo(0, 0)); await p.locator('.hd [data-lang]').click(); await p.waitForTimeout(200);
    const other = lang === 'ar' ? 'en' : 'ar';
    ok(await p.evaluate(l => document.documentElement.getAttribute('data-l') === l && localStorage.getItem('ilab_lang') === l, other), tag + ': language button switches and remembers');
    await p.locator('.hd [data-lang]').click();
    // mobile menu
    if (await p.locator('[data-menu]').isVisible()) { await p.locator('[data-menu]').click(); ok(await p.locator('#mnav').isVisible(), tag + ': menu opens'); await p.locator('#mnav a[href="#team"]').click(); await p.waitForTimeout(700); ok(!(await p.locator('#mnav').isVisible()), tag + ': menu closes after choosing'); }
    // smoothness while scrolling
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
    const fr = await p.evaluate(async () => { let n = 0, worst = 0, last = performance.now(); const t0 = last; let y = 0; await new Promise(r => { const f = now => { n++; worst = Math.max(worst, now - last); last = now; y += 14; scrollTo(0, y); if (now - t0 < 2000) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }); return { fps: Math.round(n / 2), worst: Math.round(worst) }; });
    ok(fr.worst < 120, tag + `: smooth scrolling (${fr.fps} fps, worst frame ${fr.worst} ms)`);
    ok(errs.length === 0, tag + ': no JS errors ' + errs.slice(0, 2).join(' / '));
    await c.close();
  }
  await b.close();
  console.log(fail.length ? `\n${fail.length} FAILED` : '\nALL PASSED'); process.exit(fail.length ? 1 : 0);
})();
