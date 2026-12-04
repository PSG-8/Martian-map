// node rend.js <lang> <outdir> [fps] [startFrame]  — resumable; relaunches the browser if it crashes
const { chromium } = require('playwright'); const [, , lang, out, fps = '24', start = '0'] = process.argv; const fs = require('fs');
async function open() { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto(`http://localhost:5077/film?lang=${lang}`); await p.waitForFunction(() => window.ready, null, { timeout: 90000 }); return { b, p }; }
(async () => { fs.mkdirSync(out, { recursive: true }); let { b, p } = await open();
  const T = await p.evaluate(() => TOTAL); fs.writeFileSync(out + '/scenes.json', JSON.stringify(await p.evaluate(() => ({ total: TOTAL, scenes: SCENES }))));
  const N = Math.ceil(T * +fps); let i = +start, tries = 0;
  while (i < N) { try { await p.evaluate(v => setTime(v), i / +fps); await p.screenshot({ path: `${out}/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 }); i++; tries = 0;
      if (i % 50 === 0) { await p.evaluate(() => new Promise(r => setTimeout(r, 0))); } if (i % 300 === 0) console.log(i, '/', N); }
    catch (e) { console.log('retry at', i, String(e).slice(0, 120)); if (++tries > 5) throw e; try { await b.close(); } catch {} ({ b, p } = await open()); } }
  console.log('total', T.toFixed(2), 'frames', N); await b.close(); })();
