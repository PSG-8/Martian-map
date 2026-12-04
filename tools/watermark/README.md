# Invisible ownership mark

Every own file of the app and the company site carries a hidden signature:
`© 2026 iLab@home · Bilarab Al Musallami · All rights reserved`.

- **Code and pages** (`.html`, `.js`, `.css`): the signature is written with zero-width characters inside an
  empty comment at the top of the file. It takes no space and nothing on screen changes.
- **PNG images** (app icons, share images): the signature sits in the lowest bit of the blue channel of the
  first pixels. The change is invisible.

Vendored libraries (`js/vendor/`) are not marked, because they are not our work.

## Check a file or a live page

```bash
node tools/watermark/wm.js detect https://labathome-oman.vercel.app/js/app.js
```

```bash
python3 tools/watermark/img_mark.py detect icons/icon-512.png
```

Without a terminal: open `tools/watermark/detector.html`, paste the page source, press **Check**.

## Re-mark after big edits

Marking is safe to repeat (the old mark is replaced, never doubled).

```bash
node tools/watermark/wm.js mark index.html sw.js css/app.css js/api.js js/app.js js/art.js js/guide.js js/hero3d.js js/i18n.js js/legal.js js/mascot.js js/motion.js js/pdf.js js/qr.js js/store.js company-site/index.html company-site/legal.html company-site/assets/site.js company-site/assets/site.css
```

## What this does and does not do

It proves where a copied file came from. It does not stop copying: the repository is public, and anything a
browser can run can be read. Legal protection comes from copyright (Royal Decree 65/2008) and the notice on
the legal page.
