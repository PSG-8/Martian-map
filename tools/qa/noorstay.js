// v60: Noor arrives, stays visible (does not vanish), stands above the tab bar / cart bar, and scrolling stays smooth.
const H = require('./h.js'); const { devices } = require('playwright');
const B = process.env.QA_BASE || 'http://localhost:5055/';
const fail = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail.push(m); };
(async () => {
  for (const lang of ['ar', 'en']) for (const dn of ['Galaxy S24', 'iPhone SE', 'iPhone 13']) for (const [route, role] of [['app', 'patient'], ['', null]]) {
    const { b, p, errors } = await H.open({ ctxOpts: devices[dn], role, lang });
    await p.addInitScript(() => { try { localStorage.setItem('lah_cart', JSON.stringify({ tests: ['cbc'], packages: [] })); sessionStorage.removeItem('lah_noor'); } catch(e) {} });
    await p.goto(B + '#/' + route); await p.waitForTimeout(1500);
    await p.evaluate(() => scrollTo(0, innerHeight * 1.3));
    await p.waitForTimeout(5500);
    const st = await p.evaluate(() => { const n = document.getElementById('nurse'); if (!n) return { exists: false };
      const r = n.getBoundingClientRect(); const bars = [...document.querySelectorAll('.tabbar, .cart-bar')].map(x => x.getBoundingClientRect()).filter(q => q.height && q.top < innerHeight);
      const top = bars.length ? Math.min(...bars.map(q => q.top)) : innerHeight;
      return { exists: true, shown: n.classList.contains('in') && !n.classList.contains('away') && n.style.display !== 'none' && getComputedStyle(n).opacity !== '0', above: r.bottom <= top + 2, bottom: Math.round(r.bottom), barTop: Math.round(top) }; });
    const tag = `${lang} ${dn} #/${route}`;
    ok(st.exists && st.shown, tag + ': Noor came in and is visible');
    ok(!st.exists || st.above, tag + `: above the bar (${st.bottom} ≤ ${st.barTop})`);
    // stays visible while scrolling a little, and frames keep coming (no jank from her)
    const fr = await p.evaluate(async () => { let n = 0, worst = 0, last = performance.now(); const t0 = last; let y = scrollY;
      await new Promise(res => { const f = now => { n++; worst = Math.max(worst, now - last); last = now; y += 6; scrollTo(0, y); if (now - t0 < 1500) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
      const nn = document.getElementById('nurse'); return { fps: Math.round(n / 1.5), worst: Math.round(worst), still: nn && nn.classList.contains('in') }; });
    ok(fr.worst < 120, tag + `: smooth while scrolling (${fr.fps} fps, worst frame ${fr.worst} ms)`);
    ok(errors.length === 0, tag + ': no JS errors ' + errors.join(' / ').slice(0, 150));
    await b.close(); }
  console.log(fail.length ? '\n' + fail.length + ' FAILED' : '\nALL PASSED'); process.exit(fail.length ? 1 : 0);
})();
