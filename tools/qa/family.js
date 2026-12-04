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
    const dw = await p.evaluate(() => { const d = document.querySelector('#famf input[name=dob]'), f = d.closest('form'); return d.getBoundingClientRect().right - f.getBoundingClientRect().right; }); ok(dw <= 1, tag + ': date field inside the form (' + Math.round(dw) + ')');
    await p.locator('#famf button.btn:not([data-g])').click(); await p.waitForTimeout(800);
    ok((await p.textContent('#fame')).length > 3, tag + ': civil ID required message');
    await p.fill('#famf input[name=civil_id]', '1' + String(Date.now()).slice(-7));
    await p.locator('#famf button.btn:not([data-g])').click(); await p.waitForTimeout(1200);
    ok(await p.locator('[data-fam]').count() >= 1, tag + ': child appears with an open button');
    await p.locator('[data-fam]').first().click(); await p.waitForTimeout(1500);
    ok(await p.locator('[data-famback]').count() === 1, tag + ': inside the child account, the back strip shows');
    const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(w <= 1, tag + ': no sideways scroll (' + w + ')');
    await p.locator('[data-famback]').first().click(); await p.waitForTimeout(1500);
    ok(await p.locator('[data-famback]').count() === 0, tag + ': back in the parent account');
    await p.goto(B + '#/app/family'); await p.waitForTimeout(1200);
    await p.selectOption('#famf select[name=relation]', 'mother'); ok(await p.locator('#famg').isHidden(), tag + ': gender hidden for mother');
    await p.fill('#famf input[name=full_name]', 'Aisha'); await p.fill('#famf input[name=dob]', '1962-01-09'); await p.fill('#famf input[name=civil_id]', '2' + String(Date.now()).slice(-7));
    await p.locator('#famf button.btn:not([data-g])').click(); await p.waitForTimeout(1200);
    ok((await p.textContent('.content')).includes('Aisha'), tag + ': adult mother added');
    const menu = await p.evaluate(() => !!document.querySelector('a[href="#/app/family"]')); ok(menu || dn !== 'laptop', tag + ': menu has children’s accounts');
    ok(errors.length === 0, tag + ': no JS errors ' + errors.join(' / ').slice(0, 150)); await b.close(); }
  for (const role of ['admin', 'nurse']) for (const o of [{ ctxOpts: devices['Galaxy S24'] }, { desktop: true }]) {
    const tag = role + (o.desktop ? ' desktop' : ' phone'); const { b, p, errors } = await H.open(Object.assign({ role, lang: 'ar' }, o));
    await p.goto(B + '#/app/family'); await p.waitForTimeout(1500);
    ok(await p.locator('[data-fam="self"]').count() === 1, tag + ': book-for-myself card');
    ok(await p.locator('#famf').count() === 1, tag + ': can add family');
    await p.locator('[data-fam="self"]').click(); await p.waitForTimeout(1500);
    ok(await p.locator('[data-famback]').count() === 1, tag + ': inside booking profile with back strip');
    await p.locator('[data-famback]').first().click(); await p.waitForTimeout(1200);
    ok(errors.length === 0, tag + ': no JS errors ' + errors.join(' / ').slice(0, 150)); await b.close(); }
  console.log(fail.length ? '\n' + fail.length + ' FAILED' : '\nALL PASSED'); process.exit(fail.length ? 1 : 0);
})();
