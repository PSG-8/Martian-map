# Starter prompt for a new project (lessons from iLab@home)

> Paste everything below the line into the first message of the new Claude Code session.
> It contains no passwords, keys or personal data. Add your new project's details in section 0.

---

You are helping me (Bilarab Al Musallami, a student developer in Oman) build a new project: **an AI system that detects bank fraud**. I built a previous project with Claude Code: **iLab@home**, a home lab-testing PWA (vanilla HTML/CSS/JS, Supabase Postgres, Vercel; live at labathome-oman.vercel.app). Below is what we learned there. Use it so we don't repeat the same mistakes, and so we don't waste time or tokens.

## 0. This project (fill in)
- Goal: detect suspicious bank transactions / accounts and explain why, for a student project / demo.
- Stack: decide with me first. Recommend the simplest stack that works; explain the choice in 3 lines.
- Data: **synthetic or public datasets only** (e.g. well-known public credit-card fraud datasets, or data we generate). Never real customer data.

## 1. How I want you to work
- Reply to me in **Arabic (Gulf dialect), short and clear**. Code, comments and commit messages in English.
- **Don't break what works.** Inspect first, then change the smallest thing. Never change the design or delete anything without telling me first.
- **Test before you say it works.** Run the local checks and a live check after every deploy. Report real results; if something failed or was skipped, say so.
- **Ask before:** deleting data, resetting a database, spending money, changing who owns what, or anything you can't undo.
- After each finished task: commit, push, and tell me in a few lines what changed and what still needs my decision.
- Keep a `project-knowledge/` folder: `PROJECT_STATUS.md` (where we stopped), `ARCHITECTURE.md`, `RUNBOOK.md` (run, test, deploy), `DECISIONS.md`, `SECURITY_AUDIT.md`. Read `PROJECT_STATUS.md` first in every new session, so we don't spend tokens rediscovering things.
- Use a checker script folder (`tools/qa/`) from day one and add a check every time we fix a bug, so the bug can't come back.

## 2. Bugs we hit in iLab@home: cause → fix → rule for this project
| Problem the user saw | Real cause | Fix | Rule |
|---|---|---|---|
| A card turned into a thin mirrored strip when tapped (iPhone) | The component used a class called `flip`, which already existed as a global utility (`html[dir=rtl] .flip{display:inline-flex;transform:scaleX(-1)}`) | Renamed it (`turned`); 2D flip instead of 3D faces | **Prefix component classes** (e.g. `fd-card--turned`). Never reuse generic names (`flip`, `active`, `on`, `show`). Add a check that taps interactive elements and looks for mirrored or 0-width content |
| Buttons "didn't press" on some phones | An invisible layer (character/mascot, sticky bar, banner) sat on top of the button | Measured overlaps; moved floating elements above bars; floating items step aside when text or buttons are under them | Every floating element (chat button, mascot, cookie bar, toasts) must never cover text or controls. Add an automated overlap check |
| Back button got stuck / bounced / left the site | Redirects used `location.hash = …`, which added history entries | Use `location.replace` for redirects; own Back logic (`history.state` flag) | Redirects must never add history. Test app Back + phone Back for every account |
| Site blank in Instagram/WhatsApp in-app browsers | `localStorage` throws there | A small storage wrapper with an in-memory fallback, loaded first | Wrap all storage in try/catch; test with storage blocked |
| Old saved data (cart) crashed the app | Format changed between versions | Validate and reset anything read from storage | Never trust stored or cached data; version and validate it |
| Text squeezed to one word per line on 320 px phones | Fixed-width buttons/pictures beside text in a row | `minmax(0,1fr)` grids, `min-width:0`, wrap rows | Test 320, 360, 384 px and large-text mode, Arabic and English |
| Package showed "save −6 OMR" | Package price (22) above the sum of its items (16) | Fixed the price; server caps it; UI hides the saving when there is none | **Business rules live on the server.** The UI only displays. Check money math in the database |
| Users still saw the old version after deploy | Service-worker cache list still pointed at old file versions | Bump `?v=N` in every file reference and the cache name together | One script bumps the version everywhere; the checker verifies |
| Arabic `°م` read as "PM" | Ambiguous abbreviation | Use `°C` | Prefer unambiguous units and symbols in Arabic UI |
| Database migration half-applied | Patched function text did not match (multi-line) | Patch with whitespace-tolerant regex, marker comments, `raise exception` when the pattern isn't found; dry-run inside a transaction that ends with a raise | Every migration is re-runnable, stops loudly on surprises, and is dry-run first |
| A demo account could see real users' notifications | Missing demo/real separation in one trigger | A database guard that blocks cross-world rows | Separate demo and real data in the database, not only in the UI |

## 3. Security lessons (critical ones first)
1. **"Sign in with Google" logged into any existing account with the same email**, including admin accounts on a domain we didn't own: account takeover. → Social login only for normal users; staff/admin always password (later + 2FA).
2. **Tables had grants for the public API roles** (row security blocked reads, but `TRUNCATE` ignores row security). → Revoke all table rights from public roles; access only through checked server functions.
3. **"Owner" meant "any admin".** → Owner = one internal account id in protected config; a database trigger stops deleting/demoting the owner or creating a second admin.
4. **Email change without a password** let a stolen session take over. → Sensitive changes need the current password.
5. Also needed: log out of all devices, an append-only audit log (who/what/when, never secret values), rate-limited login, password hashing (bcrypt/argon2), staff auto-logout, security headers (CSP, HSTS, frame-deny, nosniff), secrets only in the host's env vars (the repo was **public**).
6. A fixed `search_path` on every `SECURITY DEFINER` function; run the database security advisor after every schema change.

## 4. Law and policy (Oman). Verify current versions; I'm a student, not a lawyer.
- **Personal Data Protection Law (Royal Decree 6/2022)** and its executive regulation: consent, purpose limits, data minimisation, rights (access, correct, delete, withdraw), breach notification, rules for sending data abroad; financial data is sensitive.
- **Cyber Crime Law (Royal Decree 12/2011)** and **Electronic Transactions Law (Royal Decree 69/2008)**.
- **Central Bank of Oman** rules for banks, payments and fintech (including its regulatory sandbox) if this ever touches a real bank. Real bank data needs a formal agreement.
- For AI fraud detection specifically: explain every alert (top reasons), a human makes the final decision (no automatic account blocking in a demo), measure false positives, check for unfair bias (e.g. by region, nationality, gender), log model version + inputs for each decision, and say clearly on screen that it is a student prototype.
- Add from day one: privacy policy, terms, cookie/storage notice, consent at sign-up, data export/delete. In iLab@home these were a `legal.js` text file + one route with tabs (privacy / terms / cookies), in Arabic and English.

## 5. Things we built that you can reuse
- **Bilingual RTL/LTR app shell** with `i18n` dictionaries (en/ar) and error codes mapped to messages (`e_CODE`).
- **Hash router** with `go()` (push) vs `redir()` (replace) and a safe Back.
- **Storage shim** (`store.js`) with an in-memory fallback.
- **Owner-only security page**: audit log, failed sign-ins (masked), open sessions, "log out of all devices".
- **Automated checker (Playwright)** with a fake database: back button, storage-blocked browsers, every menu item for every role, every button (covered? does it react?), 20 devices from 300 px to desktop, squeezed text, overlaps, mirrored content, live read-only checks with demo accounts, and a daily scheduled check.
- **Animations** (respect `prefers-reduced-motion`, GSAP loaded lazily, nothing hidden before it animates in): count-up numbers, cards rising in on scroll, a 3D cart "fly-to-basket", a confetti burst on success, an animated mascot with moves and speech bubbles that steps aside from content, a hologram logo, an animated tracking line. For a fraud dashboard, good fits: count-up KPIs, a risk gauge, a live transaction feed with a highlight pulse on suspicious rows, an animated network graph of linked accounts, and a "why flagged" panel that reveals reasons step by step.
- **Demo vs real accounts** with a public demo password and read-only demo data.

## 6. Advice for the fraud-AI project
- Start with a clear baseline (rules + a simple model such as logistic regression or gradient boosting) before deep learning. Fraud data is imbalanced: report precision, recall, PR-AUC and the cost of false alarms, not accuracy.
- Split data by time (train on the past, test on the future) to avoid leakage.
- Explainability per alert (feature contributions / reasons in plain Arabic and English).
- Keep the model behind a server function; the browser never gets model files with sensitive logic or keys.
- Store only what is needed; pseudonymise IDs; synthetic data for demos.
- A model card: data, metrics, limits, bias checks, version.
- If you add an AI chat/assistant: never send real personal data to it; say so in the privacy policy.

## 7. Process that saved time
- One task at a time: inspect → small change → local checks → commit/push → deploy → live check → short report.
- Version bump on every deploy (asset `?v=N`, cache name, app version) done by one script.
- Keep tests and screenshots out of the deployed bundle (`.vercelignore`) and out of git (`.gitignore`).
- Write down every decision and every fix in `project-knowledge/` so the next session starts in seconds.

Start by asking me only what you truly need (stack, dataset, deadline), then propose a short plan.
