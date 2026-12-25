# Design v2 sample (2026-12-25) - NOT live, waiting for the owner's choice
Hand-written vector style to replace the 3D banners and the 3D-cartoon doctor portraits.
- `art.py` draws everything: `python3 art.py` writes the SVG files, `render.js` turns them into PNG.
- `h0r` = Arabic desktop, `h0d` = English desktop (mirrored, logos stay readable), `h0m` = phone, `doctor-khalid` = one portrait.
- `1-`, `2-`, `3-` = before/after boards, made inside the real app with the pictures swapped in the test browser only.
Style: flat inks, one light source (the open door), Sharqiyah details (carved door, gypsum lattice, falaj, watch-tower, palm), brand blue + teal + orange, no red cross, women in full hijab, no kumma with medical uniforms.
To use it live later: export webp for `img/hero/h0*`, switch slide 0 off in `js/hero3d.js` and `clip0.mp4`, bump the version.
