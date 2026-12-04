// v69 check (mock data): medical profile save, follow-up reminders on home, booking warning needs a tick, order medical notes for the nurse, rules page.
// node tools/qa/med.js   (local server on :5055)
const H = require('./h.js'); const { chromium } = require('playwright');
const base = process.env.QA_BASE || 'http://localhost:5055/';
const out = process.env.QA_OUT || __dirname + '/out';
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const browser = await chromium.launch();
  for (const [dn, o] of [['iPhone13', {}], ['Desktop', { desktop: true }]]) for (const lang of ['ar', 'en']) {
    const tag = `${dn} ${lang}`;
    // patient: profile -> save -> home reminders -> booking warning modal
    { const { ctx, p, errors } = await H.open(Object.assign({ browser, role: 'patient', lang }, o));
      await p.goto(base + '#/app/profile'); await p.waitForTimeout(1800);
      ok(await p.locator('#medf').count() === 1, `${tag} profile has medical card`);
      await p.locator('#medf input[value=diabetes]').check(); await p.locator('#medf input[value=insulin]').check();
      await p.fill('#medf input[name=en]', 'Ahmed'); await p.fill('#medf input[name=ep]', '90000000');
      await p.locator('#medf button.btn').click(); await p.waitForTimeout(1200);
      const saved = await p.evaluate(() => window.__lahMed.med().conditions || []); ok(saved.includes('diabetes'), `${tag} profile saved (${saved})`);
      await p.screenshot({ path: `${out}/v69_profile_${lang}_${dn}.png`, fullPage: false });
      await p.evaluate(() => { location.hash = '#/app'; }); await p.waitForTimeout(2200);
      const sug = await p.evaluate(() => { const c = document.querySelector('.med-sug'); return c ? { rules: c.querySelectorAll('.med-rule').length, add: !!c.querySelector('[data-medadd]') } : null; });
      ok(sug && sug.rules >= 1, `${tag} home shows follow-up reminders ${JSON.stringify(sug)}`);
      if (sug && sug.add) { await p.locator('[data-medadd]').click(); await p.waitForTimeout(900); ok(await p.evaluate(() => window.__lahMed.cart().includes('hba1c')), `${tag} add-due puts HbA1c in cart`); }
      const w = await p.evaluate(() => window.__lahMed.warn(['fbs'], false));
      ok(w.includes('w_fast_insulin'), `${tag} insulin + fasting test gives a warning (${w})`);
      ok((await p.evaluate(async () => (await window.__lahMed.warn(['cbc'], false)).length)) === 0, `${tag} no warning for a non-fasting test`);
      await p.evaluate(() => { window.__mc = window.__lahMed.confirm(['fbs']); }); await p.waitForTimeout(500);
      const dis = await p.evaluate(() => document.querySelector('.modal [data-y]').disabled); ok(dis, `${tag} continue is locked until the tick`);
      await p.screenshot({ path: `${out}/v69_warn_${lang}_${dn}.png` });
      await p.locator('#mwok').check(); ok(!(await p.evaluate(() => document.querySelector('.modal [data-y]').disabled)), `${tag} tick unlocks continue`);
      await p.locator('.modal [data-y]').click(); ok(await p.evaluate(() => window.__mc), `${tag} confirm resolves true`);
      const sw = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(sw <= 1, `${tag} no sideways scroll`);
      ok(!errors.length, `${tag} patient no JS errors ${errors.join(' / ')}`); await ctx.close(); }
    // nurse: order page shows medical notes
    { const { ctx, p, errors } = await H.open(Object.assign({ browser, role: 'nurse', lang }, o));
      await p.goto(base + '#/app/order/o1'); await p.waitForTimeout(2500);
      const m = await p.evaluate(() => { const c = document.querySelector('#medord'); return c ? { banners: c.querySelectorAll('.banner').length, tel: !!c.querySelector('a[href^="tel:"]') } : null; });
      ok(m && m.banners >= 1 && m.tel, `${tag} nurse sees medical notes + emergency phone ${JSON.stringify(m)}`);
      await p.screenshot({ path: `${out}/v69_order_${lang}_${dn}.png` });
      ok(!errors.length, `${tag} nurse no JS errors ${errors.join(' / ')}`); await ctx.close(); }
    // owner/admin: rules page
    { const { ctx, p, errors } = await H.open(Object.assign({ browser, role: 'leader', lang }, o));
      await p.goto(base + '#/app/rules'); await p.waitForTimeout(2000);
      const n = await p.locator('.rl-row').count(); ok(n === 3, `${tag} rules page lists rules (${n})`);
      await p.screenshot({ path: `${out}/v69_rules_${lang}_${dn}.png` });
      ok(!errors.length, `${tag} rules no JS errors ${errors.join(' / ')}`); await ctx.close(); }
  }
  await browser.close(); console.log(fails ? `FAILED ${fails}` : 'ALL PASSED');
})();
