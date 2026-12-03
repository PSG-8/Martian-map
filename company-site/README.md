# iLab@home company site

Standalone site (separate Vercel project) about the problem, the innovative solution and the team, with links to the platform.
Vanilla HTML/CSS/JS, no build step. Both languages live in `index.html` (`<span class="ar">` / `<span class="en">`); `assets/site.js` switches them.

- Edit text: `index.html` (keep each Arabic and English pair together).
- Edit the seven parties of the solution hub: the `P` list at the top of `assets/site.js`.
- Colours and layout: `assets/site.css` (tokens at the top).
- App screenshots: `assets/img/app-*-{ar,en}.webp` (taken from the live platform with the public demo account).
- After changing the inline script in `<head>`, update its sha256 in `vercel.json` (Content-Security-Policy).
- Bump `?v=N` on `site.css` / `site.js` in `index.html` when they change.
- Check: `npx serve -l 5056 company-site` then `node tools/qa/company.js` (7 devices × Arabic/English).
