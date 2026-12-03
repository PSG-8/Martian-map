// renders a timed HTML page to numbered JPEG frames (deterministic: setTime(t) per frame)
const { chromium } = require('playwright'); const [, , page, outdir, total, fps] = process.argv;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + page); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  const N = Math.ceil(+total * +fps); const t0 = Date.now();
  for (let i = 0; i < N; i++) { await p.evaluate(v => setTime(v), i / +fps); await p.screenshot({ path: `${outdir}/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 88 });
    if (i % 300 === 0) console.log(i, '/', N, Math.round((Date.now() - t0) / 1000) + 's'); }
  await b.close(); console.log('done', N); })();
