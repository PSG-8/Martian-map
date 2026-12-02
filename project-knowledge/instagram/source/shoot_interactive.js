// Renders the interactive story templates (1080x1920, exact Instagram story size) from interactive.html.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const DIR = __dirname, OUT = path.join(DIR, '..', 'interactive'); fs.mkdirSync(OUT, { recursive: true });
const noor = fs.readFileSync(path.join(DIR, 'noor.svg.txt'), 'utf8').replace(/`/g, '');
const html = fs.readFileSync(path.join(DIR, 'interactive.html'), 'utf8').replace('__NOOR__', noor);
fs.writeFileSync(path.join(DIR, '_interactive.build.html'), html);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 2000 }, deviceScaleFactor: 1 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(DIR, '_interactive.build.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1500);
  for (const id of await p.$$eval('.f', a => a.map(e => e.id))) await (await p.$('#' + id)).screenshot({ path: path.join(OUT, id + '.png') });
  fs.unlinkSync(path.join(DIR, '_interactive.build.html'));
  console.log('done', errs); await b.close(); })();
