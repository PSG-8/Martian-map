/**
 * POWER ON: Build Your Future with Arduino — registration backend
 * شغّل مستقبلك مع الأردوينو — نظام التسجيل
 *
 * Setup (5 minutes):
 *  1. Create a new Google Sheet (sheets.new) and name it "POWER ON Registrations".
 *  2. Extensions → Apps Script. Delete the sample code and paste this whole file.
 *  3. Press Save, then run the function `setup` once (approve the permissions).
 *  4. Deploy → New deployment → type "Web app".
 *       Execute as: Me      Who has access: Anyone
 *  5. Copy the Web app URL (ends with /exec) and paste it into register.html → const ENDPOINT = '...'.
 *  Optional: run `createGoogleForm` to also get a ready Google Form linked to a second sheet tab.
 */

const CONFIG = {
  SEATS: 40,                     // seats before people go on the waiting list
  SHEET: 'Registrations',
  EVENT_EN: 'POWER ON: Build Your Future with Arduino',
  EVENT_AR: 'شغّل مستقبلك مع الأردوينو',
  DATE_EN: 'Tuesday 15 December 2026', DATE_AR: 'الثلاثاء 15 ديسمبر 2026',
  TIME_EN: '12:00 – 2:00 PM', TIME_AR: '12:00 – 2:00 ظهراً',
  PLACE_EN: 'UTAS – Ibra', PLACE_AR: 'جامعة التقنية والعلوم التطبيقية – إبراء',
  PRESENTER: 'BILARAB SUWAILAM ALMUSALLAMI',
  SITE: 'https://arduino-radar-mission.vercel.app',
  SEND_EMAIL: true,
  OPEN: true                     // set false to close registration
};

const HEADERS = ['Timestamp', 'Ticket', 'Status', 'Name', 'Phone', 'Email', 'Student ID', 'College / Major',
  'Will attend', 'Arduino experience', 'Programming experience', 'Laptop', 'Heard from', 'Expectations', 'Language'];

function setup() {
  const sh = sheet_();
  sh.setFrozenRows(1);
  sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#0B1540').setFontColor('#ffffff');
  sh.autoResizeColumns(1, HEADERS.length);
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(CONFIG.SHEET);
  if (!sh) sh = ss.insertSheet(CONFIG.SHEET);
  if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
  return sh;
}

// ---------- web entry points ----------
function doGet(e) { return handle_(e && e.parameter ? e.parameter : {}); }
function doPost(e) {
  let p = (e && e.parameter) ? Object.assign({}, e.parameter) : {};
  try { if (e && e.postData && e.postData.contents && e.postData.type === 'application/json') p = Object.assign(p, JSON.parse(e.postData.contents)); } catch (err) {}
  return handle_(p);
}

function handle_(p) {
  let out;
  try {
    if (p.action === 'register') out = register_(p);
    else out = Object.assign({ ok: true }, counts_());
  } catch (err) {
    out = { ok: false, error: 'server', message: String(err) };
  }
  return reply_(out, p.callback);
}

function reply_(obj, cb) {
  const json = JSON.stringify(obj);
  if (cb && /^[A-Za-z_$][\w$]{0,40}$/.test(cb)) {
    return ContentService.createTextOutput(cb + '(' + json + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function counts_() {
  const sh = sheet_();
  const n = Math.max(0, sh.getLastRow() - 1);
  let confirmed = 0;
  if (n) sh.getRange(2, 3, n, 1).getValues().forEach(r => { if (r[0] === 'Confirmed') confirmed++; });
  return { seats: CONFIG.SEATS, confirmed: confirmed, left: Math.max(0, CONFIG.SEATS - confirmed), open: CONFIG.OPEN };
}

// ---------- registration ----------
function clean_(v, max) {
  v = String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max || 200);
  if (/^[=+\-@]/.test(v)) v = "'" + v;      // stop spreadsheet formula injection
  return v;
}

function normPhone_(v) {
  let d = String(v || '').replace(/[^\d+]/g, '');
  d = d.replace(/^00/, '+');
  if (/^[79]\d{7}$/.test(d)) d = '+968' + d;      // Omani mobile without country code
  if (/^968\d{8}$/.test(d)) d = '+' + d;
  return d;
}

function register_(p) {
  if (!CONFIG.OPEN) return { ok: false, error: 'closed' };
  if (p.website) return { ok: true, status: 'Confirmed', ticket: 'PO-000' }; // honeypot: silently ignore bots

  const name = clean_(p.name, 80);
  const email = clean_(p.email, 120).toLowerCase();
  const phone = normPhone_(p.phone);
  if (name.length < 3) return { ok: false, error: 'name' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, error: 'email' };
  if (!/^\+?\d{8,15}$/.test(phone)) return { ok: false, error: 'phone' };

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_();
    const n = Math.max(0, sh.getLastRow() - 1);
    if (n) {
      const rows = sh.getRange(2, 1, n, 6).getValues();
      for (const r of rows) {
        if (String(r[5]).toLowerCase() === email || String(r[4]).replace(/^'/, '') === phone) {
          return Object.assign({ ok: true, duplicate: true, ticket: r[1], status: r[2] }, counts_());
        }
      }
    }
    const c = counts_();
    const status = c.confirmed < CONFIG.SEATS ? 'Confirmed' : 'Waitlist';
    const ticket = 'PO-' + String(n + 1).padStart(3, '0');
    sh.appendRow([new Date(), ticket, status, name, "'" + phone, email, clean_(p.sid, 30), clean_(p.major, 80),
      clean_(p.attend, 30), clean_(p.arduino, 40), clean_(p.coding, 40), clean_(p.laptop, 20),
      clean_(p.heard, 40), clean_(p.expect, 500), p.lang === 'en' ? 'en' : 'ar']);
    SpreadsheetApp.flush();
    if (CONFIG.SEND_EMAIL) { try { email_(email, name, ticket, status, p.lang === 'en' ? 'en' : 'ar'); } catch (err) {} }
    return Object.assign({ ok: true, ticket: ticket, status: status }, counts_());
  } finally {
    lock.releaseLock();
  }
}

function email_(to, name, ticket, status, lang) {
  const wait = status !== 'Confirmed';
  const en = `<p>Hi ${esc_(name)},</p><p>${wait ? 'All seats are taken, so you are on the <b>waiting list</b>. We will email you if a seat opens.' : 'Your seat is <b>confirmed</b>. See you there!'}</p>
    <p><b>${CONFIG.EVENT_EN}</b><br>${CONFIG.DATE_EN} · ${CONFIG.TIME_EN}<br>${CONFIG.PLACE_EN}</p><p>Ticket: <b>${ticket}</b></p>
    <p>No experience needed. If you have a laptop, please bring it charged.</p>`;
  const ar = `<div dir="rtl"><p>أهلاً ${esc_(name)}،</p><p>${wait ? 'اكتملت المقاعد، وتم وضعك في <b>قائمة الانتظار</b>. بنراسلك إذا توفر مقعد.' : 'تم <b>تأكيد مقعدك</b>. نشوفك هناك!'}</p>
    <p><b>${CONFIG.EVENT_AR}</b><br>${CONFIG.DATE_AR} · ${CONFIG.TIME_AR}<br>${CONFIG.PLACE_AR}</p><p>رقم التذكرة: <b>${ticket}</b></p>
    <p>ما تحتاج خبرة سابقة. إذا عندك لابتوب، أحضره مشحون.</p></div>`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e3e7f3;border-radius:14px;overflow:hidden">
    <div style="background:#0B1540;color:#fff;padding:18px 22px;font-size:22px;font-weight:bold">P<span style="color:#F7941D">⏻</span>WER <span style="color:#F7941D">ON</span></div>
    <div style="padding:18px 22px;color:#0B1540;line-height:1.6">${lang === 'en' ? en + '<hr>' + ar : ar + '<hr>' + en}
    <p style="color:#59639A;font-size:13px">${CONFIG.SITE} · ${CONFIG.PRESENTER}</p></div></div>`;
  MailApp.sendEmail({ to: to, subject: (wait ? 'Waiting list · قائمة الانتظار — ' : 'Seat confirmed · تم تأكيد مقعدك — ') + 'POWER ON ' + ticket, htmlBody: html, name: 'POWER ON Workshop' });
}

function esc_(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

// ---------- optional: a ready-made Google Form (same questions) ----------
function createGoogleForm() {
  const f = FormApp.create('POWER ON · شغّل مستقبلك مع الأردوينو — Registration');
  f.setDescription(`${CONFIG.EVENT_EN}\n${CONFIG.DATE_EN} · ${CONFIG.TIME_EN} · ${CONFIG.PLACE_EN}\n\n${CONFIG.EVENT_AR}\n${CONFIG.DATE_AR} · ${CONFIG.TIME_AR} · ${CONFIG.PLACE_AR}`);
  f.setCollectEmail(false).setLimitOneResponsePerUser(false);
  f.addTextItem().setTitle('Full name · الاسم الكامل').setRequired(true);
  f.addTextItem().setTitle('Phone (WhatsApp) · رقم الهاتف (واتساب)').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^\\+?[0-9 ]{8,16}$').build());
  f.addTextItem().setTitle('Email · البريد الإلكتروني').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextIsEmail().build());
  f.addTextItem().setTitle('Student ID (optional) · الرقم الجامعي (اختياري)');
  f.addTextItem().setTitle('College / major · الكلية / التخصص');
  f.addMultipleChoiceItem().setTitle('Will you attend? · هل ستحضر؟').setRequired(true)
    .setChoiceValues(['Yes, definitely · نعم بالتأكيد', 'Probably · غالباً', 'Not sure yet · لست متأكداً']);
  f.addMultipleChoiceItem().setTitle('Have you used Arduino before? · هل استخدمت الأردوينو من قبل؟').setRequired(true)
    .setChoiceValues(['Never · أبداً', 'I know what it is · أعرف عنه فقط', 'I built something · جربت مشروع', 'Experienced · عندي خبرة']);
  f.addMultipleChoiceItem().setTitle('Programming experience · خبرتك في البرمجة')
    .setChoiceValues(['None · لا يوجد', 'Beginner · مبتدئ', 'Intermediate · متوسط', 'Advanced · متقدم']);
  f.addMultipleChoiceItem().setTitle('Can you bring a laptop? · هل تقدر تحضر لابتوب؟')
    .setChoiceValues(['Yes · نعم', 'No · لا', 'Maybe · ربما']);
  f.addMultipleChoiceItem().setTitle('How did you hear about the workshop? · من وين سمعت عن الورشة؟').setRequired(true)
    .setChoiceValues(['Poster · ملصق', 'WhatsApp · واتساب', 'Instagram · إنستغرام', 'Friend · صديق', 'Lecturer · محاضر', 'Other · أخرى']);
  f.addParagraphTextItem().setTitle('What do you hope to learn? · وش تتمنى تتعلم؟');
  f.setDestination(FormApp.DestinationType.SPREADSHEET, SpreadsheetApp.getActiveSpreadsheet().getId());
  Logger.log('Form (share this): ' + f.getPublishedUrl());
  Logger.log('Edit: ' + f.getEditUrl());
  return f.getPublishedUrl();
}
