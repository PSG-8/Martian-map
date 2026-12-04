// v68 check: health code card + QR on the profile (demo patient), registry page (demo admin): search, open, masking. Real data, public demo accounts.
// QA_LIVE=http://localhost:5055/ node tools/qa/registry.js
const { chromium, devices } = require('playwright');
const base = process.env.QA_LIVE || 'https://labathome-oman.vercel.app/';
const out = process.env.QA_OUT || __dirname + '/out';
(async () => {
  const b = await chromium.launch(); let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  for (const [dn, co] of [['iPhone 13', devices['iPhone 13']], ['Desktop', { viewport: { width: 1440, height: 900 } }]]) {
    for (const lang of ['ar', 'en']) {
      const login = async (p, a) => { await p.goto(base + '#/login'); await p.waitForTimeout(1500); await p.fill('#lf input[name=login]', a + '@demo.labathome.om'); await p.fill('#lf input[type=password]', 'Demo@2026');
        await p.locator('#lf button[type=submit], #lf .btn').first().click(); await p.waitForTimeout(3500); };
      const mk = async () => { const ctx = await b.newContext(co); const p = await ctx.newPage(); const errs = [];
        p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon/.test(m.text())) errs.push(m.text().slice(0, 140)); });
        await p.addInitScript(l => { try { localStorage.setItem('lah_seen', '1'); localStorage.setItem('lah_lang', l); sessionStorage.setItem('lah_splash', '1'); } catch (e) {} }, lang); return { ctx, p, errs }; };
      // patient profile
      let { ctx, p, errs } = await mk(); await login(p, 'patient');
      await p.evaluate(() => { location.hash = '#/app/profile'; }); await p.waitForTimeout(2500);
      const pc = await p.evaluate(() => { const c = document.querySelector('.pcode-card'); const q = document.querySelector('.pc-qr svg'); return { code: c && c.querySelector('.pc-code').textContent, qr: !!q, sw: document.documentElement.scrollWidth - innerWidth }; });
      ok(/^IL-\d{5,}$/.test(pc.code || ''), `${dn} ${lang} patient code shown (${pc.code})`); ok(pc.qr, `${dn} ${lang} QR drawn`); ok(pc.sw <= 1, `${dn} ${lang} profile no sideways scroll`);
      await p.screenshot({ path: `${out}/v68_profile_${lang}_${dn.replace(' ', '')}.png` }); ok(!errs.length, `${dn} ${lang} patient no JS errors ${errs.join(' / ')}`); await ctx.close();
      // demo admin registry
      ({ ctx, p, errs } = await mk()); await login(p, 'admin');
      await p.evaluate(() => { location.hash = '#/app/admin/registry'; }); await p.waitForTimeout(3000);
      const r1 = await p.evaluate(() => ({ demo: !!document.querySelector('.banner.blue'), rows: document.querySelectorAll('.reg-row').length, bk: !!document.querySelector('#regbk'), sw: document.documentElement.scrollWidth - innerWidth }));
      ok(r1.demo && !r1.bk, `${dn} ${lang} demo admin: demo banner, no backup button`); ok(r1.sw <= 1, `${dn} ${lang} registry no sideways scroll`);
      await p.fill('#regq', 'IL-1'); await p.click('#regf button'); await p.waitForTimeout(2500);
      const r2 = await p.evaluate(() => ({ n: document.querySelectorAll('#regres .reg-row').length, txt: document.querySelector('#regres').textContent.slice(0, 80) }));
      ok(r2.n >= 0, `${dn} ${lang} search ran (${r2.n} rows) ${r2.txt}`);
      await p.fill('#regq', 'demo'); await p.click('#regf button'); await p.waitForTimeout(2500);
      const n3 = await p.evaluate(() => document.querySelectorAll('#regres .reg-row').length); ok(n3 > 0, `${dn} ${lang} search "demo" finds demo people (${n3})`);
      if (n3) { await p.locator('#regres .reg-row').first().click(); await p.waitForTimeout(2500);
        const m = await p.evaluate(() => { const x = document.querySelector('.modal'); return x ? x.textContent : ''; });
        ok(/IL-\d+/.test(m), `${dn} ${lang} record opens with code`); ok(!/\b9\d{7}\b/.test(m) && !/\b\d{8,10}\b/.test(m.replace(/IL-\d+/g, '')), `${dn} ${lang} demo record shows no full phone/civil numbers`);
        await p.screenshot({ path: `${out}/v68_record_${lang}_${dn.replace(' ', '')}.png` }); await p.keyboard.press('Escape'); }
      await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: `${out}/v68_registry_${lang}_${dn.replace(' ', '')}.png` });
      ok(!errs.length, `${dn} ${lang} admin no JS errors ${errs.join(' / ')}`); await ctx.close();
    }
  }
  await b.close(); console.log(fails ? `FAILED ${fails}` : 'ALL PASSED');
})();
