#!/usr/bin/env node
/* iLab@home invisible ownership mark.
   The owner's signature is written as zero-width characters (they take no space and are not visible) inside a
   normal code comment of each file. Nothing on screen changes. Only this tool (or detector.html) can read it back.

   Use:
     node tools/watermark/wm.js mark   <files...>      add or refresh the mark
     node tools/watermark/wm.js detect <files or URLs...>  read the mark
   Zero-width code: U+2060 start, U+200B = 0, U+200C = 1, U+2063 end. UTF-8 bytes of the signature, 8 bits each. */
const fs = require('fs');
const SIG = '© 2026 iLab@home · Bilarab Al Musallami · All rights reserved';
const Z0 = '​', Z1 = '‌', ZS = '⁠', ZE = '⁣';

function encode(s) { return ZS + [...Buffer.from(s, 'utf8')].map(b => b.toString(2).padStart(8, '0').replace(/0/g, Z0).replace(/1/g, Z1)).join('') + ZE; }
function decodeAll(text) {
  const out = []; const re = new RegExp(ZS + '([' + Z0 + Z1 + ']+)' + ZE, 'g'); let m;
  while ((m = re.exec(text))) { const bits = m[1].replace(new RegExp(Z0, 'g'), '0').replace(new RegExp(Z1, 'g'), '1');
    const bytes = []; for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
    out.push(Buffer.from(bytes).toString('utf8')); }
  return out;
}
const strip = t => t.replace(new RegExp(ZS + '[' + Z0 + Z1 + ']+' + ZE, 'g'), '');
/* a comment that holds the mark, in the right syntax for the file type */
function wrap(file, mark) {
  if (/\.(js|mjs|cjs|css)$/.test(file)) return '/*' + mark + '*/';
  if (/\.(html?|svg|xml)$/.test(file)) return '<!--' + mark + '-->';
  return null;
}
function markFile(f) {
  let t = strip(fs.readFileSync(f, 'utf8')); const c = wrap(f, encode(SIG)); if (!c) return console.log('skip (type) ' + f);
  t = t.replace(/^\/\*\*\//, '').replace('<head><!---->', '<head>');
  if (/\.(html?|svg|xml)$/.test(f)) { const i = t.indexOf('<head>') >= 0 ? t.indexOf('<head>') + 6 : (t.indexOf('>', t.indexOf('<svg')) + 1 || 0); t = t.slice(0, i) + c + t.slice(i); }
  else if (/^@charset/.test(t)) { const e = t.indexOf(';') + 1; t = t.slice(0, e) + c + t.slice(e); } else t = c + t;
  fs.writeFileSync(f, t); console.log('marked ' + f);
}
async function read(src) { if (/^https?:/.test(src)) { const r = await fetch(src); return await r.text(); } return fs.readFileSync(src, 'utf8'); }
(async () => {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === 'mark') args.forEach(markFile);
  else if (cmd === 'detect') { let found = 0;
    for (const a of args) { try { const m = decodeAll(await read(a)); if (m.length) found++; console.log((m.length ? 'OWNER MARK  ' : 'no mark     ') + a + (m.length ? '  →  ' + [...new Set(m)].join(' | ') : '')); } catch (e) { console.log('error       ' + a + '  ' + e.message); } }
    process.exit(found ? 0 : 2); }
  else console.log('usage: wm.js mark <files> | detect <files or URLs>');
})();
module.exports = { encode, decodeAll, SIG };
