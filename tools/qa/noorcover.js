// v58: Noor (the nurse character) must never stand on text, buttons or the cart bar. Phones + desktop, Arabic + English, with items in the cart.
const H = require('./h.js'); const { devices } = require('playwright'); const fs = require('fs');
const OUT = __dirname + '/out/noor'; fs.mkdirSync(OUT, { recursive: true });
const B = process.env.QA_BASE || 'http://localhost:5055/';
const PAGES = [['', null], ['tests', null], ['tests?c=packages', null], ['app', 'patient'], ['app/tests', 'patient'], ['app/tests?c=packages', 'patient'], ['app/cart', 'patient'], ['consult', null]];
const DEVS = [['Galaxy S24', devices['Galaxy S24']], ['iPhone SE', devices['iPhone SE']], ['Galaxy S9+', devices['Galaxy S9+']], ['laptop', { viewport: { width: 1366, height: 768 } }]];
let bad = 0, checked = 0;
(async () => {
  for (const lang of ['ar', 'en']) for (const [dn, ctxOpts] of DEVS) for (const [route, role] of PAGES) {
    const { b, p, errors } = await H.open({ ctxOpts, role, lang });
    await p.addInitScript(() => { try { localStorage.setItem('lah_cart', JSON.stringify({ tests: ['cbc', 'vitd'], packages: ['basic'] })); sessionStorage.removeItem('lah_noor'); } catch(e) {} });
    await p.goto(B + '#/' + route); await p.waitForTimeout(2500);
    for (const y of [0, 0.5, 1.2]) { await p.evaluate(f => scrollTo(0, innerHeight * f), y); await p.waitForTimeout(y ? 2600 : 4500);
      const r = await p.evaluate(() => {
        const n = document.getElementById('nurse'); if (!n || n.style.display === 'none' || !n.classList.contains('in') || n.classList.contains('away') || (n.querySelector('.ns-bub.on'))) return { shown: false };
        const body = n.querySelector('.ns-body').getBoundingClientRect(); const R = { l: body.left + body.width * .18, r: body.right - body.width * .18, t: body.top + body.height * .06, b: body.bottom - 4 };
        const hits = []; const seen = new Set();
        const els = [...document.querySelectorAll('#app *, .tabbar *, .cart-bar, footer *')].filter(e => !n.contains(e));
        for (const e of els) { const s = getComputedStyle(e); if (s.visibility === 'hidden' || +s.opacity === 0) continue;
          const isText = [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim().length > 1); const isCtl = e.matches('a, button, input, select, .cart-bar');
          if (!isText && !isCtl) continue; const q = e.getBoundingClientRect(); if (!q.width || !q.height) continue;
          const ox = Math.min(R.r, q.right) - Math.max(R.l, q.left), oy = Math.min(R.b, q.bottom) - Math.max(R.t, q.top);
          if (ox > 6 && oy > 6) { const k = (e.className && String(e.className).slice(0, 30)) + ':' + (e.innerText || '').trim().slice(0, 30); if (!seen.has(k)) { seen.add(k); hits.push(k); } } }
        return { shown: true, hits: hits.slice(0, 4) }; });
      checked++;
      if (r.shown && r.hits.length) { bad++; const f = `${lang}-${dn.replace(/\W/g, '')}-${route.replace(/\W/g, '_') || 'home'}-${y}.png`; await p.screenshot({ path: OUT + '/' + f });
        console.log('COVER', lang, dn, '#/' + route, 'scroll', y, JSON.stringify(r.hits)); } }
    if (errors.length) console.log('JS', lang, dn, route, errors.join(' / ').slice(0, 160));
    await b.close(); }
  console.log(`checked ${checked} views; Noor on top of something: ${bad}`); process.exit(bad ? 1 : 0);
})();
