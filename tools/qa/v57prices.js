// v57: owner prices (packages with live discount, every fee), package saving never negative, legal pages, storage note, sign-up consent.
const H = require('./h.js'); const { devices } = require('playwright'); const fs = require('fs');
const OUT = __dirname + '/out/v57'; fs.mkdirSync(OUT, { recursive: true });
const B = process.env.QA_BASE || 'http://localhost:5055/';
const fail = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail.push(m); };
const wide = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
(async () => {
  for (const lang of ['ar', 'en']) for (const dev of ['Galaxy S24', 'iPhone SE', null]) {
    const tag = lang + '-' + (dev || 'desktop').replace(/\s/g, ''); const ctxOpts = dev ? devices[dev] : { viewport: { width: 1366, height: 768 } };
    // owner: package prices + fees
    { const { b, p, errors } = await H.open({ ctxOpts, role: 'leader', lang });
      await p.goto(B + '#/app/admin/catalog'); await p.waitForTimeout(1800);
      const rows = await p.locator('[data-pk]').count(); ok(rows > 3, tag + ' owner sees package price rows (' + rows + ')');
      const r = p.locator('[data-pk]').first(); const full = await r.evaluate(e => e.querySelector('.xs.muted b').textContent);
      await r.locator('[data-pkd]').fill('20'); await p.waitForTimeout(200);
      const price = await r.locator('[data-pkp]').inputValue(); ok(Math.abs(parseFloat(price) - parseFloat(full) * 0.8) < 0.01, tag + ' discount 20% → price ' + price + ' of ' + full);
      await r.locator('[data-pkp]').fill(String(parseFloat(full) + 5)); await p.waitForTimeout(200);
      ok(/red/.test(await r.locator('[data-pkinfo]').innerHTML()), tag + ' price above the tests → red warning');
      ok(await wide(p) <= 1, tag + ' catalog: no sideways scroll');
      await p.locator('.card').first().screenshot({ path: OUT + '/pk-' + tag + '.png' }).catch(() => {});
      await p.goto(B + '#/app/admin/settings'); await p.waitForTimeout(1500);
      ok(await p.locator('[data-fee]').count() === 5, tag + ' settings: 5 more fees editable');
      ok(await wide(p) <= 1, tag + ' settings: no sideways scroll');
      ok(errors.length === 0, tag + ' owner: no JS errors ' + errors.join(' / ').slice(0, 200)); await b.close(); }
    // demo admin: read only
    { const { b, p, errors } = await H.open({ ctxOpts, role: 'admin', lang });
      await p.goto(B + '#/app/admin/catalog'); await p.waitForTimeout(1500);
      ok(await p.locator('[data-pks]').count() === 0 && await p.locator('[data-pkp]:disabled').count() > 0, tag + ' demo admin: package prices read-only');
      ok(errors.length === 0, tag + ' demo admin: no JS errors'); await b.close(); }
    // visitor: tests page saving never negative, legal pages, storage note
    { const { b, p, errors } = await H.open({ ctxOpts, lang });
      await p.addInitScript(() => { try { localStorage.removeItem('lah_ck'); } catch(e) {} });
      await p.goto(B + '#/tests?c=packages'); await p.waitForTimeout(1800);
      const neg = await p.evaluate(() => [...document.querySelectorAll('.pkg .chip.teal')].filter(c => /-/.test(c.textContent)).length); ok(neg === 0, tag + ' no negative "save" on packages');
      ok(await p.locator('#ckbar').count() === 1, tag + ' storage note shows on first visit');
      await p.locator('#ckbar').screenshot({ path: OUT + '/ck-' + tag + '.png' }).catch(() => {});
      await p.locator('#ckbar button').click(); await p.waitForTimeout(200);
      await p.goto(B + '#/about'); await p.waitForTimeout(800); ok(await p.locator('#ckbar').count() === 0, tag + ' storage note gone after OK');
      for (const k of ['privacy', 'terms', 'cookies']) { await p.goto(B + '#/legal/' + k); await p.waitForTimeout(900);
        const n = await p.locator('.legal .card').count(); ok(n >= 4, tag + ' legal/' + k + ' has ' + n + ' sections'); ok(await wide(p) <= 1, tag + ' legal/' + k + ': no sideways scroll'); }
      await p.screenshot({ path: OUT + '/legal-' + tag + '.png' });
      ok(await p.locator('footer .foot-legal a[href^="#/legal"]').count() === 3, tag + ' footer has the 3 legal links');
      await p.goto(B + '#/register'); await p.waitForTimeout(1200);
      const role = p.locator('a.role[href="#/register/patient"], [data-role="patient"]').first(); if (await role.count()) { await role.click(); await p.waitForTimeout(800); }
      const cons = await p.locator('input[name=consent]').count();
      if (cons) { ok(await p.locator('input[name=consent]').evaluate(e => e.required), tag + ' sign-up consent required');
        ok(await p.locator('label.check a[href="#/legal/privacy"]').count() === 1, tag + ' consent links to privacy policy'); }
      else ok(false, tag + ' sign-up form found');
      ok(errors.length === 0, tag + ' visitor: no JS errors ' + errors.join(' / ').slice(0, 200)); await b.close(); }
  }
  const m = fs.readFileSync(__dirname + '/../../js/mascot.js', 'utf8'); ok(m.includes('واشيبي جاني دوار') && !m.includes('واشيبي طحت'), 'Noor: "واشيبي جاني دوار"');
  console.log(fail.length ? '\n' + fail.length + ' FAILED' : '\nALL PASSED'); process.exit(fail.length ? 1 : 0);
})();
