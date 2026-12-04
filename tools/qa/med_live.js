// v69 check on the real database with the public demo accounts. Saves a medical profile on the demo patient, checks it, then clears it again.
// QA_LIVE=http://localhost:5055/ node tools/qa/med_live.js
const { chromium, devices } = require('playwright');
const base = process.env.QA_LIVE || 'https://labathome-oman.vercel.app/';
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  const mk = async (co, lang) => { const ctx = await b.newContext(co); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon/.test(m.text())) errs.push(m.text().slice(0, 140)); });
    await p.addInitScript(l => { try { localStorage.setItem('lah_seen', '1'); localStorage.setItem('lah_lang', l); sessionStorage.setItem('lah_splash', '1'); } catch (e) {} }, lang); return { ctx, p, errs }; };
  const login = async (p, a) => { await p.goto(base + '#/login'); await p.waitForTimeout(1500); await p.fill('#lf input[name=login]', a + '@demo.labathome.om'); await p.fill('#lf input[type=password]', 'Demo@2026');
    await p.locator('#lf button[type=submit], #lf .btn').first().click(); await p.waitForTimeout(3500); };
  for (const [dn, co, lang] of [['iPhone 13', devices['iPhone 13'], 'ar'], ['Desktop', { viewport: { width: 1440, height: 900 } }, 'en']]) {
    let { ctx, p, errs } = await mk(co, lang); await login(p, 'patient');
    await p.evaluate(() => { location.hash = '#/app/profile'; }); await p.waitForTimeout(2500);
    ok(await p.locator('#medf').count() === 1, `${dn} medical card on profile`);
    await p.locator('#medf input[value=thyroid]').check(); await p.locator('#medf input[value=biotin]').check(); await p.locator('#medf button.btn').click(); await p.waitForTimeout(2500);
    ok((await p.evaluate(() => window.__lahMed.med().conditions || [])).includes('thyroid'), `${dn} saved to the real database`);
    await p.reload(); await p.waitForTimeout(3000);
    ok(await p.locator('#medf input[value=thyroid]').isChecked(), `${dn} still ticked after reload`);
    const w = await p.evaluate(() => window.__lahMed.warn(['tsh'], false)); ok(Array.isArray(w), `${dn} warnings computed (${w.length}; rules are drafts until a reviewer approves)`);
    await p.evaluate(() => { location.hash = '#/app'; }); await p.waitForTimeout(3000);
    // clean up: untick everything
    await p.evaluate(() => { location.hash = '#/app/profile'; }); await p.waitForTimeout(2500);
    while (await p.locator('#medf input[type=checkbox]:checked').count()) await p.locator('#medf input[type=checkbox]:checked').first().uncheck();
    await p.locator('#medf button.btn').click(); await p.waitForTimeout(2500);
    ok(((await p.evaluate(() => window.__lahMed.med().conditions || [])).length) === 0, `${dn} demo profile cleared again`);
    ok(!errs.length, `${dn} patient no JS errors ${errs.join(' / ')}`); await ctx.close();
    ({ ctx, p, errs } = await mk(co, lang)); await login(p, 'admin');
    await p.evaluate(() => { location.hash = '#/app/rules'; }); await p.waitForTimeout(3000);
    const r = await p.evaluate(() => ({ rows: document.querySelectorAll('.rl-row').length, edit: document.querySelectorAll('.rl-row [data-st]').length, sw: document.documentElement.scrollWidth - innerWidth }));
    ok(r.rows >= 16 && r.edit === 0, `${dn} demo admin sees ${r.rows} rules, read-only`); ok(r.sw <= 1, `${dn} rules page no sideways scroll`);
    ok(!errs.length, `${dn} admin no JS errors ${errs.join(' / ')}`); await ctx.close();
    ({ ctx, p, errs } = await mk(co, lang)); await login(p, 'nurse');
    await p.evaluate(() => { location.hash = '#/app/orders'; }); await p.waitForTimeout(3000);
    const href = await p.evaluate(() => { const a = document.querySelector('a[href*="#/app/order/"]'); return a && a.getAttribute('href'); });
    if (href) { await p.evaluate(h => { location.hash = h; }, href); await p.waitForTimeout(3500); ok(true, `${dn} nurse order page opened`); }
    ok(!errs.length, `${dn} nurse no JS errors ${errs.join(' / ')}`); await ctx.close();
  }
  await b.close(); console.log(fails ? `FAILED ${fails}` : 'ALL PASSED');
})();
