// Smoothness + errors check: public home and key app screens on a mid phone (4x CPU slowdown) and desktop.
// Measures long tasks (main thread blocked > 50 ms), dropped frames while scrolling, layout shift (CLS), LCP, JS errors, sideways scroll.
// QA_LIVE=http://localhost:5055/ node tools/qa/smooth.js
const { chromium, devices } = require('playwright');
const base = process.env.QA_LIVE || 'https://labathome-oman.vercel.app/';
const out = process.env.QA_OUT || __dirname + '/out';
const pages = (process.env.QA_PAGES || '#/,#/login,#/tests').split(',');
(async () => {
  const b = await chromium.launch(); const rows = [];
  for (const [dn, co, slow] of [['Phone (4x slow CPU)', devices['Galaxy S9+'] || devices['Pixel 5'], 4], ['Desktop', { viewport: { width: 1440, height: 900 } }, 1]]) {
    for (const lang of ['ar', 'en']) for (const h of pages) {
      const ctx = await b.newContext(co); const p = await ctx.newPage(); const errs = [];
      p.on('pageerror', e => errs.push(e.message.slice(0, 120))); p.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 120)); });
      await p.addInitScript(l => { try { localStorage.setItem('lah_seen', '1'); localStorage.setItem('lah_ck', '1'); localStorage.setItem('lah_lang', l); sessionStorage.setItem('lah_splash', '1'); } catch (e) {}
        window.__lt = []; window.__cls = 0; window.__lcp = 0;
        try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: true }); } catch (e) {}
        try { new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); } catch (e) {}
        try { new PerformanceObserver(l => l.getEntries().forEach(e => { window.__lcp = Math.round(e.startTime); })).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) {} }, lang);
      const cdp = await ctx.newCDPSession(p); if (slow > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
      const t0 = Date.now(); await p.goto(base + h, { waitUntil: 'load' }); const load = Date.now() - t0; await p.waitForTimeout(2500);
      const ltLoad = await p.evaluate(() => window.__lt.slice()); await p.evaluate(() => { window.__lt = []; });
      // scroll the whole page and count slow frames
      const sc = await p.evaluate(async () => { const H = document.documentElement.scrollHeight - innerHeight; const fr = []; let last = performance.now(); let run = true;
        const tick = t => { fr.push(t - last); last = t; if (run) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
        for (let y = 0; y <= H; y += Math.max(120, innerHeight / 3)) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); }
        await new Promise(r => setTimeout(r, 400)); run = false; const janky = fr.filter(d => d > 50).length; return { frames: fr.length, janky, worst: Math.round(Math.max(...fr)), H }; });
      const m = await p.evaluate(() => ({ cls: Math.round(window.__cls * 1000) / 1000, lcp: window.__lcp, sw: document.documentElement.scrollWidth - innerWidth, lt: window.__lt.slice() }));
      const r = { dn, lang, h, load, lcp: m.lcp, cls: m.cls, ltLoad: ltLoad.length, ltLoadMax: ltLoad.length ? Math.max(...ltLoad) : 0, scrollJank: `${sc.janky}/${sc.frames}`, worstFrame: sc.worst, ltScroll: m.lt.length, sw: m.sw, errs: errs.length ? errs.join(' | ') : '' };
      rows.push(r); console.log(JSON.stringify(r));
      if (lang === 'ar') await p.screenshot({ path: `${out}/smooth_${dn.split(' ')[0]}_${h.replace(/[#/]/g, '') || 'home'}.png` });
      await ctx.close();
    }
  }
  await b.close();
})();
