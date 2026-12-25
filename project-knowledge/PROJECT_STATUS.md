# Project status — last updated 2026-12-04

> **v72 - on branch `claude/laughing-johnson-a03pqn`, NOT deployed, waiting for the owner's approval (2026-12-25).** Live is still v71.
> App home: 9 painted banners that move with touch, mouse and phone tilt (`js/living.js`: WebGL + depth maps `z*.webp`, steam, palms, drip, tap points); the old 3D scenes and phone clips are still in the repo (`H3_PAINTED=false` brings the 3D back, old pictures are in `lab-at-home`), picture cards with the old moving drawings on top, picture closing band (red cross van gone). Company site: picture hero and a picture in 6 sections. Logo lockup = mark with the name centred under it.
> Doctor and nurse pictures in booking are untouched; the owner will say when. Sources and scripts: `project-knowledge/preview/design-v3/source/`.

## v69 + DB v69 (LIVE 2026-12-04, dpl_9h7qZzx1QNV3dxtifj4VYHDf44MY, cache `lah-v69`): medical profile, reminders, booking warnings, rules review
- SQL: `sql/v69_medical_profile.sql`, applied as migrations v69a/v69b/v69c after a dry run.
  - Tables `med_rules` and `med_acks`. RLS is on and anon/authenticated have no table rights, so everything goes through RPCs.
  - RPCs: `med_profile_save`, `med_rules_public` (approved rules only), `order_med`, `med_ack`, `med_rules_admin`, `med_rule_review`, `med_reviewer_set`.
- Profile → "ملفي الطبي".
  - Condition and medicine chips plus an emergency contact, stored in `app_users.meta.med`.
  - Keys are checked against fixed lists on the server. `profile_update` cannot write `med`.
- Patient home:
  - With a profile: a follow-up tests card, due or next date worked out from completed orders, with an add-to-cart button for due tests.
  - Without a profile: a prompt card.
- Booking (own bookings only):
  - Matching approved warnings show in a modal. Pay stays locked until the patient ticks "I have read this".
  - The tick is logged in `med_acks`.
- Order page: a "Patient medical notes" card for whoever may see the order (`_can_see`).
  - Shows the warnings, conditions, medicines, allergies and emergency phone (staff only), plus when the patient read the warnings.
  - Family orders show no profile.
- `#/app/rules`:
  - Visible to the owner and to doctors marked `meta.rules_reviewer` by the owner.
  - Reviewers can approve, send back to draft or turn off a rule, with a note. Every change goes to `security_audit`.
  - The demo admin can look but not edit.
- **All 16 seed rules are DRAFTS.** Patients see no reminders or warnings until the owner or an assigned doctor approves them on `#/app/rules`.
- Tests: `tools/qa/med.js` (mock, phone + desktop, AR/EN) and `tools/qa/med_live.js` (real DB with demo accounts; saves, then clears the demo patient's profile).
- Bug fixed during testing: the profile is now saved to the cached user, so the ticks survive a reload.
- Smoothness pass (`tools/qa/smooth.js`, phone at 4x slow CPU and desktop):
  - Road van and pins: the road SVG is sampled once instead of measured every frame (that was a forced layout per frame while scrolling).
  - Noor: blinking no longer forces a layout. The greeting bubble closes after about 1/3 screen of scrolling, so it no longer covers the home page.
  - Tests page: package descriptions keep a 2-line box, so the cards don't jump when the Arabic font loads (CLS 0.148 → 0.015).
  - Live result: no JS errors, no sideways scroll, CLS ≤ 0.034.
  - Still open: a ~0.4–0.5 s one-time first layout on slow phones, mostly Arabic text shaping. content-visibility was not brought back because it blanked sections in v32.
- Live checks passed: med_live, registry. Local: menutest 384/0, backtest 23/0, family, med.

## v68 + DB v67/v68 (LIVE 2026-12-04, dpl_6QZ1zEJu4JBR7kvXZkmjCQCggZ2u, cache `lah-v68`)
- Health code for every account: `IL-10001`, `IL-10002`… (family members too, new accounts get one automatically). Shown on the profile with a QR and a copy button (`js/vendor/qrcode.js`, MIT, loaded only on that screen).
- Owner menu → "سجل المستخدمين" (`#/app/admin/registry`): search by code, name, phone or civil ID; open a full record (family, bookings, who opened it); sign-ups today and last 7 days in Muscat time; backup download (owner only, no passwords). Every search and opened record goes to `security_audit`.
- Demo admin sees demo accounts only, names shortened, numbers hidden (enforced in the database).
- Checks: `tools/qa/registry.js` passed locally and live (iPhone 13 + desktop, AR/EN); menutest 380/0, backtest 23/0, family.js passed.
- Not yet: the code on each card in the family page (needs `family_list` to return it).

## v67 (LIVE 2026-12-04, cache `lah-v67`): ownership, legal, error reports
- Footer copyright: "© 2026 آي لاب@هوم · بلعرب المسلمي" / "© 2026 iLab@home · Bilarab Al Musallami", with links to the company site and its legal page.
- Company site: new `legal.html` (privacy under PDPL 6/2022, terms, copyright RD 65/2008 in the owner's name, cookies, medical disclaimer), stricter headers, `/.well-known/security.txt`.
- Invisible ownership mark in every own file of the app and the company site (code, pages, PNG icons). Check with `tools/watermark/` (see its README). Verified on the live app.
- Error reports: `js/errs.js` sends errors to Sentry project `ilabathome-app` (org `utas-4r`, Germany region) from the live site only, max 5 per visit, no names, emails, phones or IDs (scrubbed). CSP allows the Sentry ingest host.
- `sql/v67_patient_code_registry.sql` applied on 2026-12-04 (see v68).

## v66 + DB v66 (LIVE 2026-12-04): `sql/v66_civil_required.sql`
- Civil ID required for everyone: sign-up (patients and doctors), adding a family member, and booking for a family member. Same civil ID cannot be used twice.
- Date of birth keeps the phone's own date picker, styled to match the other fields (calendar icon, placeholder, same height).
- Desktop banners keep auto-rotating; the 3D banner is lighter (30 fps cap, pauses while scrolling). Noor raises her hand and says "السلام عليكم" on her first greeting.
- Checks: live-accounts 158 screens 0 issues, menutest 376, backtest 23, family.js passed.

## v64 + DB v60 (LIVE 2026-12-03, dpl_FTSESd9gHNUVewJ7FCYZPXLbnqwn): `sql/v60_family_all.sql`
- Family accounts for everyone ("حسابات العائلة"): any account (patient, nurse, doctor, courier, lab, company, staff, owner) adds a child, spouse, mother or father (adults too, up to 120 years, max 10), with consent recorded. Mother/father set gender automatically.
- Non-patient accounts get "احجز فحص لنفسك": a linked patient "booking profile" (meta.relation = 'self', created once by `family_self`), opened with one tap; back with one tap. Order rules unchanged (only patient accounts order).
- Every add and switch is in `security_audit`. Dry run (rolled back) proved: nested blocked, bad relation blocked, one self profile only, patients get ALREADY_PATIENT, strangers FORBIDDEN.
- Live check: demo nurse + demo owner open the booking profile and return, 0 JS errors. Local: family.js, backtest 23, menutest 374, v57prices, v56sec all pass.

## v63 + DB v59 (LIVE 2026-12-03, dpl_H83maFB4ibUbWXDxPgYzjZLpwugV): `sql/v59_family.sql`
- Children's accounts for patients (superseded by v64). v62: logo replaces "@" in top bar/menus; shorter storage note.

## Videos v2 (for owner's review, NOT in the app): `videos/v2/`
- Idea explainer v2 (English voice af_heart, Arabic subtitles), 74 s. Owner liked it; asked for moving 3D drawings in the new film and sign-up guide. Old videos in the app stay unchanged until the owner decides.

## Company site (LIVE 2026-12-03): https://ilabathome.vercel.app
- v2 (dpl_8peV2BZNLsmjtQWgmjM9NBBokPzj): the logo replaces the "@" in the wordmark; Noor's banners (5 slides, auto-play, pause on hover/focus/off-screen, swipe, counter on phones); About us: vision, mission, 5 goals, 6 values; جُوخه; lead card same size and calm colour as the others. App v61 (dpl_6MykjKfHLwtjV9RhW9yefoJigJpp) links to it from About and the footer. Redirect for `/company-site/` (trailing slash) added in vercel.json, applies at the next app deploy.
- Separate Vercel project `ilabathome` (prj_OzgeWVSpRTmOCz4xkdHfjJCTQ9Fr), root directory `company-site/`, deployment dpl_5ndWnsMbrUB9GiqSkPUhBo3TzGEt. Protection: standard (public production URL), same as the app.
- Focus: the community problem, then the innovative solution and how it runs through every party (family, nurse, courier/cold chain, partner lab, doctor, employers, team), a visit in six steps with real app screens, what's new, comparison, impact (Vision 2040), partnership business model, roadmap (phase 2 = we are here), compliance (PDPL 6/2022, no diagnosis), platforms (room for future projects), team (Bilarab first: platform developer), contact (app's phone and email), FAQ. Arabic default + English.
- Checker: `tools/qa/company.js` (7 devices × Arabic/English: sideways scroll, images, links, before/after, 7-party hub, journey van, language switch, menu, smooth scroll, JS/CSP errors). Passed locally and with the live security headers.
- The app's `vercel.json` now redirects `/company-site` to the company site (takes effect at the next app deploy). Not linked from the app yet: waiting for the owner's OK on the design.
- Next (owner's plan): link it from the app's About/footer, family accounts (parent manages children's profiles), then videos.

## v60 (LIVE 2026-11-29, dpl_Gfd5ZBWFFL8sC1ChXhSjwRypPAjK; live: Noor in and visible on iPhone 13 + Galaxy S24)
- Noor: v58's "step aside when text is under her" (a check every second + a watcher on every page change) made her vanish right after walking in and made pages lag. Removed. Kept the simple part: she stands above the tab bar / cart bar (re-measured on scroll and when the cart changes) and only writes her position when it changes. New check `tools/qa/noorstay.js`: arrives, stays visible, above the bar, 61 fps while scrolling.

## v59 (LIVE 2026-11-28, dpl_DyexCdQskB27K6XRJmRffyqjXiJm; live: loyalty card tap 358 px, not mirrored)
- Loyalty card: tapping it turned the card into a thin mirrored strip. Cause: the card used the class name `flip`, which is also the site's "mirror this icon in Arabic" class (`html[dir=rtl] .flip{display:inline-flex;transform:scaleX(-1)}`). Renamed to `turned`, and the flip is now a 2D squeeze that works the same in Safari and Chrome. Noor's somersault class renamed `somer` for the same reason. Missed before because no checker tapped the card: new `tools/qa/mirrorchk.js` (208 views) does.
- Noor steps aside whenever text or a button is under her (`noorcover.js`: 0 of 192 views).

## v58 + DB v58 (LIVE 2026-11-28, dpl_2KWc3V6BVEWGHucbrYXXt31vTn2b; live 140 screens 0 issues; Noor overlap 0/192): `sql/v58_staff_numbers.sql`
- Temperature in Arabic shows °C (°م could be read as مساءً).
- Noor stands above the cart bar and the tab bar wherever they really are, and moves when the cart bar appears (checker: `tools/qa/noorcover.js`).
- Every active doctor and nurse shows experience, rating, reviews and visits/consultations (pilot starting figures added to real counts; real activity keeps adding on top). No more "—".

## v57 + DB v57 (LIVE 2026-11-28, dpl_CMB6Y8MQV9EbYeUwLkrU6bqB16wS; live: 140 account screens 0 issues, vitamins 14.000, legal pages): `sql/v57_prices.sql`
- Prices: vitamin package was 22.000 while its tests cost 16.000 (showed a negative saving) → 14.000. Checkout now never charges a package more than its tests. Packages show a saving only when there is one.
- Owner sets every price: Catalog page → package prices (type a price or a discount %, live saving) + test prices; Settings → home visit, self-kit, consultation, result consultation, dental home visit, invite reward. Every price change is in the activity log.
- Legal: `js/legal.js` + `#/legal/privacy|terms|cookies` (Arabic/English, Oman PDPL), footer links, sign-up consent links to both and is required, Google button note, one-time storage note (essential storage only, no ads/tracking).
- Noor: "واشيبي جاني دوار". Tools, subscriptions and security tips for the owner: `TOOLS_AND_SECURITY_AR.md`.
- Fixed: the service worker list still pointed at v55 files (now all v57).

## v56 + DB v55/v55b/v56 — security hardening (LIVE 2026-11-27, deployment dpl_DzYpKgqoLwTADBin2QjFYahixJug; live check: 140 screens on Samsung + iPhone SE, 0 issues), full report: `SECURITY_AUDIT.md`
- Fixed: Google sign-in could enter any existing account with the same email (team/owner accounts on labathome.om) → now patients only; tables closed to direct access; owner by internal id, protected from delete/demote/suspend, no second real admin; email change for team/staff/owner needs the current password; "log out of all devices"; audit log + owner-only security card on Safety & privacy (failed sign-ins, sessions).
- Owner (leader) has every power (`sql/v56_owner_all_powers.sql`): on top of admin, booking, consultations and doctor notes, the owner can move a real visit step by step ("المالك: انقل إلى …" on the order), receive at the lab, enter and publish results, and use nurse/company/fleet screens. Nobody else gained anything.
- Waiting for the owner: real owner email, backups, two-step sign-in, separate production database, own domain (see the report).

## v55 + DB v54 (2026-11-27)
- Doctor profile: "الملف التعريفي ›" on every doctor card opens a profile sheet (photo, specialty, years, consultations, rating, languages, bio). Real doctors got bios; pilot nurses got visit counts (owner's request).
- Noor: "واشيبي طحت، جاني دوار"; after she leaves (phones), her head peeks from the corner saying "أرجع لك؟" and one tap brings her back without a refresh.

## v54 + DB v53 (2026-11-26)
- Booking checked in the database: real and demo patients book fine; doctor/nurse/staff accounts get ONLY_PATIENTS by design. That error had no text (showed a generic error at the last step); now a clear message, and the booking screen says it up front for those accounts.
- 8 more experienced pilot nurses with bios and specialties (women: Aisha Al Habsi 18 y, Khawla Al Mamari 15, Shamsa Al Kharusi 21, Zainab Al Ghafri 12, Hind Al Saadi 16; men: Hamad Al Mukhaini 17, Nasser Al Jabri 14, Ali Al Wahaibi 11); bios added to the 4 earlier ones. Nurse cards show pilot nurses as available today. Real nurses now 9 women, 5 men.

## v53 (2026-11-26)
- Noor round 2: a real somersault (jump, over, land), falls and gets up ("وابوي طحت!"), gets dizzy ("حبابي جاني دوار"), a full dance with arms and legs (no "see my dance" line), more welcomes ("يا هلا بالطش والرش"…), motivation and info lines, "حبوتي", many more hearts; "I need help" points down at the help button only; before leaving she asks "أخدمك بشي ولا أروح أكمل شغلي مع المستخدمين الثانيين؟".

## v52 (2026-11-26)
- Noor (js/mascot.js) is more fun: random warm welcomes ("حيّ الله من زارنا"، "توّه ما نوّر البرنامج"…), each extra tap a funny line with a move (dance, spin, wiggle, jump) and floating hearts, idle moves every ~30 s, and "show me where" buttons (book, my results, doctor, help) that scroll to the button on the page and light it up (or take you there). Reduced-motion respected.

## v51 site + v52 database (2026-11-26): `sql/v52_staff_and_nurses.sql`
- New real (pilot) staff with portraits: Dr. Khalid Al Harthi (family), Dr. Saif Al Rawahi (consultant internal medicine), Dr. Maryam Al Siyabi (paediatrics), dentists Dr. Faisal Al Busaidi and Dr. Shatha Al Maskari; nurses Salim Al Amri and Yousef Al Hajri (male), Fatma Al Hashmi and Muna Al Shukaili (female). Passwords in chat only.
- Fixed: real users saw demo nurses (always "available") and could book one nobody works from; real nurses only showed if they ticked "available today" (pilot nurses now always count); new bookings only notify nurses of the same world. Real men had no male nurse before.
- Privacy: a database guard stops any notification about a real order reaching a demo account (40 old ones removed). Demo nurses that carried team members' names renamed (Nawal Al Rashdi, Khadija Al Abri). Patient waiting text no longer names the demo doctor for real users.
- Still open: no real lab or courier accounts; real orders are advanced by the owner (manual mode).

## v51 database (LIVE 2026-11-26): `sql/v51_consult_auto_by_test.sql`
- The automatic consultation message is now a warm letter like a doctor's note: "عزيزي/عزيزتي {name} ❤️", a thank-you specific to the test (premarital, screening, sugar, lipids, thyroid, vitamins, kidney, liver, blood count, urine/stool, allergy, flu/TB, full check-up), the out-of-range results by name/value/unit said calmly ("no need to worry, the doctor will check the cause"), a test-specific wish, signed "فريق آي لاب@هوم ❤️ (رسالة تلقائية)". No order: topic line (children, fever, teeth ...). Emergencies still first. Tested on real orders in rolled-back transactions.

## v50 site + v50 database (LIVE 2026-11-26): `sql/v50_consult_auto_reply.sql`
- If nobody (doctor) answers a consultation within 2 minutes of booking or of the patient's last message, the patient gets one warm automatic message matched to the topic (diabetes, pressure, pregnancy, children, fever, teeth, anaemia/vitamins, heart, thyroid, kidney/liver, pain, results, general) with 🤍 and a prayer; chest pain / breathing / fainting / bleeding -> call 9999. Labelled "automatic message from the iLab@home team" in the chat (never as the doctor), no diagnosis, max 3 per consultation, 24 h window. pg_cron job `consult-auto-reply` every minute. Live-checked with a demo consultation (then cancelled).

## v48 (2026-11-26)
- Portraits (same 3D style, full hijab) for Dr. Salma, Dr. Amal Al Hinai (the account tasnim@labathome.om, renamed by the owner in v49) and a new consultant, Dr. Huda Al Mahrouqi (doctor.huda@labathome.om, real account, consultations + result reviews). Images in img/doctors.

## v47 site + v49 database (LIVE 2026-11-26, dpl_H42gmknVRkWDdQ3J1gdieDZkTP4L): `sql/v49_team_doctors.sql`
- Owner's request (pilot): the team doctor accounts with private passwords, Dr. Salma (doctor.team@labathome.om) and Tasnim (tasnim@labathome.om), are no longer demo: they get real users' consultations and result reviews (fake licence removed). Guests and real users see only them; demo visitors see the demo doctors. No real dentist yet: a clear WhatsApp message instead of an empty list. Live-checked.

## v48 database (applied 2026-11-26): `sql/v48_review_notify.sql`
- "Result to review" went to every doctor, also demo doctors for real patients' orders, which they cannot open ("Not found" in Dr. Aisha's demo account). Now doctors are notified only for orders they can open; real patients' results notify the owner. Old such notifications marked read (they still list real order codes in public demo accounts: owner to decide whether to delete). Tested in rolled-back transactions.

## v47 database (applied 2026-11-26): `sql/v47_owner_notify.sql`
- The owner gets a notification (and phone push if turned on) for every REAL new booking, consultation and patient sign-up (demo accounts never trigger it). Tested in a rolled-back transaction: 2 notifications for 1 user + 1 consultation.
- Open gap: no real licensed doctor account exists (all consult=true doctors are demo), so real users' consultations go to demo doctors nobody monitors. Needs the owner's decision.

## v44–v45 (LIVE since 2026-11-26, dpl_DjD4WP2g71CgpswaCBpTsGG1SueX; live-checked: 140 screens of every demo account on Samsung 384 px + iPhone SE 320 px, 0 problems) — live check of every demo account (real data, Samsung 384 px + iPhone SE 320 px, 140 screens)
- A long email (no spaces) pushed the profile card off 320 px screens (male nurse, fleet); long names were squeezed beside badges in phone list-cards (owner: accounts, catalog); a fleet table cell was one word per line. Fixed; re-checked against the live data.

## v43 (2026-11-26) — live check of v42 with real data
- On the live site the demo patient's "My orders" cards stretched to 583 px on phones (a real order lists several tests on one line; the fake data had one). The order list and every other grid used as a list now have a shrinkable column. The checker's fake data now has a real-length test list.

## v42 (deployed 2026-11-26, dpl_5ccvTwRWWPcpRm3UXpC9hmibLpU9) — every phone, every account (owner's request after a Samsung user reported layout errors and dead buttons)
A checker now lives in the repo: `tools/qa/` (see its README; `tools/qa/run-all.sh` quick, `run-all.sh full` = every screen x every account x 20 devices). Found and fixed:
- **Back button**: redirects (signed-in user opening sign-in, a page an account cannot open, after sign-in, session ended) added a history entry, so the phone's Back landed on the redirect again and bounced forward: Back looked dead. Redirects now replace the entry; the app's Back uses the real history when there is one and the logical parent otherwise (never leaves the site from a WhatsApp/Instagram link). Error and empty screens have a Back too. The previous version failed 11 back-button checks; this one passes all 23.
- **Blank site on some phones**: browsers that block storage (Instagram/WhatsApp in-app browsers, strict private modes) threw on start and showed a white page; a damaged/old saved cart did the same. `js/store.js` (loaded first) gives an in-memory stand-in; the cart and cached catalog are validated.
- **Owner on laptops**: the side menu (17 items for the owner) was taller than a 1366x768 / 1280x720 screen and could not scroll: "More" and the account card were unreachable. It now scrolls and is compact on short screens.
- **320 px phones** (Galaxy S8/S9+ with display zoom, iPhone SE, large text): top bar, "Add to cart", Instagram follow, "Install the app", company share button and result rows stuck out sideways; buttons and chips now wrap, top bar shrinks (wordmark hidden only below 310 px). Owner overview text was squeezed into one-word lines next to its button. Fold covers/landscape: last control no longer under the bottom bar (space = real bar height). Noor steps aside at the page bottom so she never covers footer links. Footer/"see all" links get bigger tap areas on touch screens.
- **Squeezed text** (new `tools/qa/squeeze.js`): 187 spots where a sentence was forced into a one-word-per-line column next to a button or picture, many on the 384 px Galaxy S24 itself (notification card, patient home self-kit/companies cards at 45 px, test cards, consultation cards, owner card, team/roles/goals/guarantee cards, tablet user table). Cards with sentences now go one column on phones, test cards put price + "Add to cart" on their own row, text wraps above buttons. 0 left at 320/360/384/412/768/1194/1366 px.
- **Forced dark mode** (Samsung Internet, MIUI, Huawei): `color-scheme: light only`; Samsung may still darken pages (it ignores the opt-out in some versions), checked readable.
- Older browsers: support-topic chips mark the choice without CSS `:has()`; no `Array.at` in the 3D banner.

## v36–v41 (LIVE, last v41 dpl_BLDFswt9YsCFCPzH61uS5BDGau8N) — see `git log`: calmer film music, trial notices, no email to made-up team addresses, owner can use every user service (`sql/v39_owner_all_access.sql`), assistant identity.

## v35 (LIVE since 2026-11-25, deployment dpl_GFQu7AQWh9tsjGKiUnKGyUMnK1c2)
- Film: the owner found the Arabic hadith voice artificial and wanted full i'rab; local TTS could not do the endings reliably (Arabic transcription kept missing words), so per the owner's fallback the female English voice says "The Prophet Muhammad, peace be upon him, said: ..." and the fully vowelled Arabic stays on screen. New original score (`vid32f/music2.py`): e-piano, plucked strings, soft Gulf frame-drum groove, simple melody; drums rest at the hadith.
- Presentation: one link `/present/` (opens in the last-used or phone language; the language button keeps the slide).
- Team roles: Rahaf + Alzahraa nurses, Jokha + Ansam customer service (staff), Tasnim doctor (`tasnim@labathome.om`, works on demo data, not listed for public booking). Passwords given in chat only.

## v34 (LIVE since 2026-11-25, deployment dpl_5DtHHLQzkVPm67nbhx9rHtzpryKb; live-checked phone + desktop)
- Tidy layout: banner text on its own glass panel; Noor waits until the banner is out from under her and stands beside the app side bar; help-bot button hidden on sign-in screens; phone tests page no longer scrolls sideways; banner prices fill in after the catalog loads. New automatic check `overlap.js` (scratch harness): every screen, phone + desktop, AR + EN, every role — text on pictures/characters/other text = 0.
- Presentation fixed on phones and laptops (the slide drifted off-screen below 1600 px); compact controls.
- Film: hadith recited by a calm male Arabic voice (Chatterbox multilingual, MIT, generated locally; take chosen because Arabic transcription is word-perfect clean and compressed), English meaning on screen, music lowered under it.
- Staff passwords were reset and handed to the owner in chat (never stored in the repo).

## v33 (LIVE since 2026-11-25, deployment dpl_FLykxRZdqv2w2AqGCkVjKK5herEL; v33_security.sql and v32_b_nurse_gender.sql applied)
- **Nurse rule (owner)**: a male nurse visits men; a female nurse visits women and children under 12. Booking asks for female nurses for children and explains the rule; texts no longer say "your nurse (female)" for everyone. Database part: `project-knowledge/sql/v32_b_nurse_gender.sql` (dry-run tested and rolled back; apply right after deploying the front end).
- **Sample guarantee** `#/guarantee`: free home re-collection or a full refund plus an apology gift when anything goes wrong on our side; who is responsible (we are, then we settle with partners by contract and insurance); steps and timelines; what we do not cover; cancellations. Linked from the menu, footer, FAQ, payment step and the order's cold-chain card. (Admin one-click "re-collect / refund" is not built yet: use the refund in payments and a 100% coupon.)
- **Sign-in screens**: the van keeps driving (scenery scrolls, tap it to honk), rotating sayings instead of "your nurse is on the way", a thinking person on Forgot password (looks at the field while you type, lightbulb + envelope when the link is sent), the brand name in Outfit with a letter-by-letter animation.
- **Videos**: film re-made — male nurse Khalid for grandfather Hamad, nurse Noor for Maryam and her son Yousef; names spoken the Arabic way (phoneme-fixed and checked by transcription); idea video re-rendered (female nurse visits a woman, male nurse at the camp); guide video re-recorded (male patient gets male nurse Khalid). All English voice + Arabic subtitles.
- **Presentation v3**: English (`/present/deck.html`) and Arabic (`/present/deck-ar.html`) with a switch; new *Our area* slide with an interactive 3D map of the seven wilayats (drag, tap a wilayat, the van drives there, distance and approximate drive time); 3D self-kit and van scenes; 4th risk = damaged sample → the guarantee; gender-correct characters; works on phones (swipe, tap, real page height). Standalone links: English https://claude.ai/artifact/MMUQRDUfeUUR2CHoytV7zx · Arabic https://claude.ai/artifact/VgCPb2i7iQSurfs7J7ZT2y (private until shared).
- **Security check before public launch (owner's request)**: full review of every database function, the sign-in, the server functions and the pages. Fixed and live in the database (`project-knowledge/sql/v33_security.sql`, applied 2026-11-25 after a rolled-back trial with checks):
  - Demo accounts share the public password, so they now see **only demo people**: before, the demo admin / doctor / nurse / courier / lab could open real users' requests, results, consultations, chats, tickets, SOS alerts and payments. Real staff and the owner still see everything.
  - Partner sign-ups (nurse, courier, lab, doctor) are no longer approved automatically after 2 minutes; they wait for the owner (Admin → Users) and see no requests until approved.
  - Users can no longer give themselves powers through hidden profile fields (fleet manager, loyalty stamps, referral code, manual mode); nurses and doctors cannot change their gender after sign-up.
  - Spam limits on guest support tickets, the waitlist, chat messages and sign-ups; support topics are fixed values.
  - Internal helper functions removed from the public API; fixed search paths.
  - Site: browser security headers (CSP, no framing, HTTPS only, nosniff) in `vercel.json`, tested on every screen with zero violations; three spots where user text could be shown as HTML are now escaped.
  - Checked and fine: passwords stored with bcrypt, 8 failed logins lock an account for 15 minutes, 64-character random session tokens (30 days), reset and share links random and expiring, no secret keys in the repo or its history, Google sign-in verified on the server, push/mail endpoints need the server secret.
- **Hadith in the film is read by a male Arabic voice**, its English meaning written on screen (Sahih al-Bukhari 6412).
- Deploy steps: deploy (asset version 33) → run `sql/v32_b_nurse_gender.sql` → live check.

## v32 (LIVE since 2026-11-25; part 1 deployment dpl_97aoA1hbWk21y9ba9hMjPHm4TrBE, videos in part 2; live-checked phone + desktop with the public demo account)
- **Fixes the owner reported**: "Talk to a doctor" under a report / finished order had no click handler (now opens the post-result consult with that order); the side bar's "More" menu opened below the screen (now opens beside the side bar, always inside the window); sections such as *Coming soon* and *What's new* could stay blank on computers (scroll animations now use IntersectionObserver and never hide content ahead of time; ScrollTrigger and `content-visibility` were removed).
- **Smoother**: the hologram logo's SVG animations used ~15% of the main thread all the time (measured); they now play a few seconds after each screen / on hover and rest. Pulsing dots are composited. Leaving a slow screen cancels its reads, so the next screen opens at once (a weak signal could block taps for up to ~20 s). Map retries stop after leaving. Idle CPU on the home page went from ~18% to ~2%; Lighthouse phone 95, blocking time 20 ms.
- **Every button checked**: an automatic sweep taps every button and link on every screen for every role (phone + desktop) and reports anything covered or dead; also fixed: copy buttons always answer, the chat button opens from the keyboard, tapping a link to the current screen scrolls to the top.
- **Home page**: 4 new banners in the same 3D style (self-collection kits, loyalty card, doctor online, companies & workers) → 9 slides; in Arabic the scene sits on the left so the text never covers it (desktop pictures `img/hero/h{n}r.*`). New sections: order journey (the van drives along the steps), new-feature cards with small drawings that move once, questions (FAQ), closing call. The brand in the 3D textures is now spelled iLab@home.
- **Noor, the nurse guide** (`js/mascot.js`, loaded when idle, home screens only): a small SVG nurse in full hijab walks in, waves, follows the pointer, greets by time of day, gives quick links and health tips, cheers when something is added to the cart; on phones she greets once per session and leaves.
- **Presentation v2** (15 slides): new *Goal* slide and an animated *How it works* scene with the characters, risks show the risk first and turn to the fix on the next click, clickable characters. Online at `/present/deck.html` and as a standalone private Claude artifact (share it from its Share menu).
- **Videos (part 2)**: three films with one job each — *the idea* (existing explainer), *how to sign up and use the app* (`media/iLabAtHome_Guide.mp4`, real app screens), *A day with iLab@home* (`media/iLabAtHome_Film.mp4`, cinematic animated story). The old HowItWorks and Characters films moved to `project-knowledge/videos/old/`.

## v31 (LIVE since 2026-11-25, deployment dpl_BHiBko5raepJHUALWBjuD3CmqVNW; go-live SQL run; live-checked phone + desktop)
- After owner review: the new explainer video is on the What's new page (`media/iLabAtHome_Explainer.mp4`), many more Qur'an / hadith / wisdom cards (gratitude and praise for clean results, patience and healing when follow-up is needed, every one with its source on `#/sources`), presentation online at `/present/deck.html`.
- **Motion layer** `js/motion.js` with GSAP 3.15 (free standard licence, vendored in `vendor/gsap`) + canvas-confetti (`vendor/confetti`). Loaded only when the browser is idle; content is never hidden before GSAP is ready; reduced-motion users get none. Cards rise in on scroll, counters count up, the add-to-cart button sends a ball to the cart, the van rides along the order road, stamps land on the loyalty card, confetti on booking / clean results, a red pulse when results need attention. Lighthouse (phone): performance 93 → 94–95, blocking time 190 ms → 20–30 ms.
- **One menu**: the row of top links is gone; one "Menu" button opens a grouped dropdown on desktop and a bottom sheet on phones. In the app the side bar has "More"; phones use the tab bar's Menu. Skeleton screens replace the spinner.
- **Self-collection kits** (`tests.collection` nurse/self/device, `orders.mode`): urine, urine culture, FIT, H. pylori stool antigen, stool parasites, HPV self-swab, flu/COVID swab; package "Home Self-Kit". A cart with only self items is a courier visit (fee 2.000 instead of 5.000): courier accepts → kit on the way → kit delivered → patient confirms "I took my sample" → normal pickup → lab. Nurses never see kit orders.
- **Workers & companies**: `#/expat` page (clear note that the official residency medical goes through MOH / Sanad), packages "Expat Pre-Check" and "Domestic Worker Home Check", TB IGRA test; companies send camp-visit requests with a workers list (CSV/paste) at `#/app/camps`; they see only fit / needs follow-up / retest per worker.
- **Loyalty & offers**: stamp card (`#/app/loyalty`, every 5th order has a free home visit), invite code (friend gets 1.000 off the first order, inviter gets a bonus stamp when the friend's result is published), coupons (WELCOME10 first order, ILAB2, RAMADAN15) with an admin page. All discounts are computed in `order_create`.
- **Privacy** (`#/app/privacy`, Oman PDPL RD 6/2022): who opened my reports (`report_views`), my shared links, download my data (JSON), ask to delete / correct; admin answers at `#/app/admin/safety`. Staff accounts sign out after 30 minutes idle. Offline copies of orders/reports are wiped at sign-out.
- **Safety & cold chain**: every sample hand-over is written to `sample_scans` automatically (trigger on `order_events`), plus manual temperature checks (scan/type the code; alert outside 2–8 °C), 4-hour age warning; nurse/courier SOS (hold 2 s, sends location to operations) and incident reports.
- **Results**: wisdom card (Qur'an, hadith or proverb with its source) on clean reports, a comforting verse/hadith when something needs attention, trend charts from past reports, "Share with my doctor" time-limited link (`#/r/<token>`, read-only, logged).
- **Also**: Ramadan night slots (settings `ramadan`), WhatsApp booking chip, `#/sources` references page, offline banner.
- **Go-live step**: after deploying the v31 front end run `project-knowledge/sql/v31_d_go_live.sql` (the new kit/worker items are hidden until then so the v30 screens cannot create kit orders).
- **Explainer video v31** (`project-knowledge/videos/iLabAtHome_Explainer_v31.mp4`, 1:41, female voice Kokoro `af_heart`, Arabic + English subtitles, original synthesised music) and **animated presentation** (`project-knowledge/presentation/iLabAtHome_Presentation.html`, 14 slides, speaker notes). Not published on the site.

## v30 (LIVE on labathome-oman.vercel.app since 2026-11-24, deployment dpl_5XKZtX6gDqWQTaDgSn1T9tKb9Dy2; live-checked: phone banner loops play, business page hidden for the public, doctor sign-up, patient↔Dr. Hilal messages)
- **Business page** (`#/business`): only for admin accounts (the leader's account and the demo admin). Removed from the public top bar, footer and menu; other visitors who open the link go to the home page. Admins see it in their menu.
- **Top bar**: a link that does not fit is now hidden whole (it moves to a hidden second line) instead of being cut in half.
- **Doctors can join as partners**: "Join as partner" → Doctor (gender, licence, years, specialty incl. dentistry, wilayat). Pending until approved like other partners; approved doctors take online consultations.
- **Consultation messages and calls**: each online consultation has a message thread (checks for new messages every 4 s while open; the other side gets a notification at most every 3 minutes) and Video call / Voice call buttons (Jitsi Meet room of that consultation) for both patient and doctor. DB: table `consult_messages`, RPCs `consult_msgs`, `consult_send`; `_consult_json` now returns `room` (`project-knowledge/sql/v30_doctor_signup_chat.sql`).
- **Team accounts** (passwords given to the owner in chat, never stored in the repo): Rahaf and Alzahraa (nurses). The two extra team-doctor accounts were switched off (status `deleted`) at the owner's request; online consultations are tested with the existing doctor accounts Dr. Aisha, Dr. Hilal, Dr. Rahma and Dr. Talal (public demo password).
- **Phone banners move**: phones play short silent loops of the same 3D banner scenes as the computer (`img/hero/clip0-4.mp4`, ~0.8 MB in total, only the visible one plays; skipped on data saver, 2G and reduced motion). The pictures stay underneath as a fallback.
- **Merch**: realistic product photos (blank products made with Figma AI, then the exact site logo placed on them) in `project-knowledge/merch/`, plus print files (vector PDF + transparent PNG, colours and sizes) in `project-knowledge/merch/print/`.

## v29 (LIVE on labathome-oman.vercel.app since 2026-11-24, deployment dpl_GmynV6xFJhkRf3DwptnYyHf6E9MQ; after owner review: banners, van, team circles and videos kept as in v27/v28; new Pixar-style films kept aside in `project-knowledge/videos` for later)
- Logo: back to the **approved hexagon + flask** everywhere (header, app icons, link image, explainer). On the site it is a **hologram**: colour sweep along the lines, bubbles rising in the flask, twinkling spark; large version (splash) floats in 3D with a scan line.
- Pictures: Pixar/Disney-style art generated with Figma AI (file "iLab@home v29 art"): 5 banners × phone/desktop, the van (real logo on its side), 4 consult doctors, film scenes. Rules: women in a full, loosely draped Gulf shayla hijab; men in uniforms (nurse, dentist, courier) bare-headed — never a kumma with scrubs/coat.
- Home banners: no 3D any more; pictures on every device with a slow camera move (transform only), so phones move again.
- Sign-in/sign-up and splash: the real van (cut-out picture) drives in.
- Team: Rahaf Al Wardi and Alzahraa Al Busaidi (nurses) added on the About page, footer and presentation. Each member has an emoji-style animated job icon (developer, cybersecurity, HR, nurse; the advisor has a golden halo).
- Brand & merch page removed from the site. Exhibition mockups (graphics only, no people) are in `project-knowledge/merch/`.
- Story film rebuilt from the Pixar-style scenes with camera moves, info chips, the hologram logo and light music under the same English narration and Arabic subtitles. Dental doctors in the film and site are Dr. Rahma and Dr. Talal; Dr. Hilal is family medicine only.

## v28 (branch `lab-at-home`, pushed; production deploy waits for the owner's OK)
- **Speed & stability**: every API call has a time limit (reads retry once) so a weak signal never freezes the app; the app opens at once from the saved profile and catalog; a weak signal no longer signs people out; thin progress line on every tap; cart badge on the phone tab bar; stale cart items are dropped.
- **Maps**: always under the bars/buttons (own layer), fixed height, booking map is tap-to-pin on phones (page scroll works), no wheel-zoom hijack on desktop; Leaflet loads only on map screens; Google Fonts no longer block loading.
- **Home banner**: WebP pictures loaded one slide ahead, no forced layout / blur animation; desktop 3D at lower pixel ratio, pauses while scrolling, scenes prebuilt when idle. Banners re-rendered with the new logo.
- **Result reading** (database + app): ranges for adult women and children, a "slightly outside" band that stays *normal with tips*, critical limits only for real emergencies (HbA1c is never "urgent"; eGFR ≥ 60 normal; vitamin D 20–29 slightly low). Old orders were re-read with the new rules (values unchanged).
- **New tests**: premarital package (CBC, Hb electrophoresis, G6PD, HBsAg, anti-HCV, HIV, TPHA) + "coming soon" DNA tests (couple carrier test, NIPT, pharmacogenomics, family genetic panels) and home teeth cleaning.
- **Consultations**: `#/consult`, `#/dental`, `#/app/consult` — before tests (4.000), after results (3.000, free when results need attention), online dentist (4.000), home dental check (12.000). Doctors: Dr. Aisha Al Balushi (female), Dr. Hilal Al Harthy (male), dentists Dr. Rahma Al Shukaili (female), Dr. Talal Al Riyami (male). Video via meet.jit.si link; chat via WhatsApp. Doctor finishes with advice + suggested tests → patient adds them to the cart in one tap.
- **Business**: `#/business` page (idea, goals, per-order split, monthly P&L slider, nurse income calculator, rules). Money settings in DB: nurse 3.000/visit + level bonus, courier 1.000, kit 0.500, lab 65% of tests, card 2.5%. Admin payments shows every party's share and the platform margin.
- **Brand**: new logo (roof + blood drop + cross + orange dot) everywhere, brand spelled **iLab@home**, new app icons and link image, `#/brand` page with logo versions and 16 merchandise mockups, the van drives in on sign-in/sign-up.
- **Videos**: AI character film removed; new motion-graphics film `media/iLabAtHome_Story.mp4` (56 s, English narration by Kokoro `am_michael`, Arabic + English subtitles burned in, 4 MB). Explainer re-rendered with the new logo, same narration.

## Open / next
1. Production deploy of v28 (owner approval) + live check on a real phone.
2. Google sign-in: code ready; the owner must create an OAuth Web client in Google Cloud and add `GOOGLE_CLIENT_ID` in Vercel (authorised origin `https://labathome-oman.vercel.app`).
3. Sentry still not installed.
4. App screenshots inside the explainer still show the v27 app (small logo); refresh them when the UI settles.
5. Real doctor/nurse/lab contracts: all names and money figures are planning/demo values.

## Where everything is
| Thing | Location |
|---|---|
| Site source (deployed) | branch `lab-at-home` (repo root = site) |
| Database changes of v28 | `project-knowledge/sql/` (applied to Supabase) |
| Story film source | scratch build (HTML frames + Kokoro); script in `project-knowledge/VIDEOS.md` |
| Explainer video source + CI render | branch `film-ex` (workflow renders on push → branch `explainer-out`) |
| Character film source (retired), test harness, hero-banner renderer, live-check, deploy script | branch `project-tools` |
| Database | Supabase project `ufykiqxsegyuyablrjsq` |
| Hosting | Vercel project `lab-at-home` (team starseekers), domain labathome-oman.vercel.app |
