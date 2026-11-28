// v59: catches mirrored or squeezed content (like the loyalty card that turned into a thin mirrored strip after a tap).
// Opens every menu screen for each account (Arabic + English, iPhone + laptop), taps the loyalty card, and looks for
// readable text drawn mirrored (negative scaleX on it or a parent) and cards squeezed to a sliver.
const H = require('./h.js'); const { devices } = require('playwright');
const B = process.env.QA_BASE || 'http://localhost:5055/';
let bad = 0, views = 0;
const scan = p => p.evaluate(() => {
  const out = []; const mir = e => { for (let x = e; x && x !== document.body; x = x.parentElement) { const t = getComputedStyle(x).transform; if (t && t.startsWith('matrix(') && parseFloat(t.slice(7)) < 0) return x; } return null; };
  for (const e of document.querySelectorAll('#app *')) {
    const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight * 3) continue;
    const s = getComputedStyle(e); if (s.visibility === 'hidden' || +s.opacity === 0) continue;
    const txt = [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim().length > 2);
    if (txt) { const m = mir(e); if (m && !m.closest('.ic, svg, [aria-hidden=true]') && !m.matches('.ic, svg')) out.push('MIRRORED: ' + (e.textContent || '').trim().slice(0, 30) + ' (by ' + m.className + ')'); }
    if (e.matches('.card, .loyal, .pkg, .oitem') && r.width < 120 && innerWidth > 300 && (e.textContent || '').trim().length > 20) out.push('SQUEEZED: ' + e.className + ' ' + Math.round(r.width) + 'px');
  }
  return [...new Set(out)].slice(0, 5); });
(async () => {
  for (const role of ['patient', 'leader', 'staff', 'doctor', 'nurse']) for (const lang of ['ar', 'en']) for (const [dn, ctxOpts] of [['iPhone 13', devices['iPhone 13']], ['laptop', { viewport: { width: 1366, height: 768 } }]]) {
    const { b, p, errors } = await H.open({ ctxOpts: dn === 'laptop' ? ctxOpts : ctxOpts, role, lang, desktop: dn === 'laptop' });
    await p.goto(B + '#/app'); await p.waitForTimeout(1800);
    const routes = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="#/app"]')].map(a => a.getAttribute('href').split('?')[0]))].slice(0, 30));
    if (!routes.includes('#/app/loyalty') && role === 'patient') routes.push('#/app/loyalty');
    for (const h of routes) { await p.goto(B + h); await p.waitForTimeout(1100);
      if (h === '#/app/loyalty' && await p.locator('#lcard').count()) { await p.locator('#lcard').click(); await p.waitForTimeout(700); }
      const r = await scan(p); views++; if (r.length) { bad++; console.log('BAD', role, lang, dn, h, JSON.stringify(r)); } }
    if (errors.length) console.log('JS', role, lang, dn, errors.join(' / ').slice(0, 160));
    await b.close(); }
  console.log(`views ${views}; problems ${bad}`); process.exit(bad ? 1 : 0);
})();
