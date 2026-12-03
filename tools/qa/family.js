// v63 family accounts: add a child, open the child's account, see the strip, go back. Phone + desktop, Arabic + English.
const H = require('./h.js'); const { devices } = require('playwright');
const B = process.env.QA_BASE || 'http://localhost:5055/';
const fail = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail.push(m); };
(async () => {
  for (const [dn, o] of [['Galaxy S24', { ctxOpts: devices['Galaxy S24'] }], ['iPhone SE', { ctxOpts: devices['iPhone SE'] }], ['laptop', { desktop: true }]]) for (const lang of ['ar', 'en']) {
    const tag = dn + ' ' + lang; const { b, p, errors } = await H.open(Object.assign({ role: 'patient', lang }, o));
    await p.goto(B + '#/app/family'); await p.waitForTimeout(1500);
    ok(await p.locator('#famf').count() === 1, tag + ': family page with add form');
    await p.fill('#famf input[name=full_name]', 'Mariam'); await p.locator('#famf [data-g="female"]').click(); await p.fill('#famf input[name=dob]', '2017-03-04');
    await p.locator('#famf button.btn:not([data-g])').click(); await p.waitForTimeout(1200);
    ok(await p.locator('[data-fam]').count() >= 1, tag + ': child appears with an open button');
    await p.locator('[data-fam]').first().click(); await p.waitForTimeout(1500);
    ok(await p.locator('[data-famback]').count() === 1, tag + ': inside the child account, the back strip shows');
    const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(w <= 1, tag + ': no sideways scroll (' + w + ')');
    await p.locator('[data-famback]').first().click(); await p.waitForTimeout(1500);
    ok(await p.locator('[data-famback]').count() === 0, tag + ': back in the parent account');
    const menu = await p.evaluate(() => !!document.querySelector('a[href="#/app/family"]')); ok(menu || dn !== 'laptop', tag + ': menu has children’s accounts');
    ok(errors.length === 0, tag + ': no JS errors ' + errors.join(' / ').slice(0, 150)); await b.close(); }
  console.log(fail.length ? '\n' + fail.length + ' FAILED' : '\nALL PASSED'); process.exit(fail.length ? 1 : 0);
})();
