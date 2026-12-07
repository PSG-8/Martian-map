/* Participant bottom bar: Registration · Workshop · Feedback (the only 3 pages participants see) */
(function () {
  var SB = 'https://fggepzkvpidqfbmrqjgb.supabase.co', KEY = 'sb_publishable_NBC3OhgS38OpxGj8EzZ6qA_HGFqGsKp';
  var here = location.pathname.replace(/\/$/, '').replace(/\.html$/, '').split('/').pop() || 'workshop';
  var items = [
    ['register', '/register', '📝', 'التسجيل', 'Register'],
    ['workshop', '/workshop', '🛠️', 'الورشة', 'Workshop'],
    ['feedback', '/feedback', '🎓', 'التقييم والشهادة', 'Certificate']
  ];
  var css = '.pnav{position:fixed;z-index:900;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:4px;padding:5px;' +
    'background:rgba(11,21,64,.94);border:1px solid rgba(255,255,255,.14);border-radius:18px;box-shadow:0 16px 40px -12px rgba(0,0,0,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);' +
    'width:max-content;max-width:calc(100vw - 20px);font-family:Cairo,"Space Grotesk",system-ui,sans-serif}' +
    '.pnav a{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-width:92px;padding:7px 12px 6px;border-radius:13px;color:#C9D3FF;text-decoration:none;font-weight:800;font-size:13px;line-height:1.2;white-space:nowrap}' +
    '.pnav a .i{font-size:19px;line-height:1}' +
    '.pnav a:hover{background:rgba(255,255,255,.08);color:#fff}' +
    '.pnav a.on{background:linear-gradient(135deg,#FFB347,#F7941D);color:#0B1540}' +
    '.pnav a:focus-visible{outline:3px solid #F7941D;outline-offset:2px}' +
    '.pnav a .now{position:absolute;top:-7px;inset-inline-end:4px;background:#2FD07A;color:#062615;font-size:10px;font-weight:900;padding:1px 6px;border-radius:99px;box-shadow:0 0 0 2px #0B1540}' +
    '.pnav a.on .now{box-shadow:0 0 0 2px #F7941D}' +
    'body{padding-bottom:calc(84px + env(safe-area-inset-bottom))!important}' +
    '@media(max-width:380px){.pnav a{min-width:0;padding:7px 9px 6px;font-size:12px}}' +
    '@media print{.pnav{display:none!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var nav = document.createElement('nav'); nav.className = 'pnav'; nav.setAttribute('aria-label', 'POWER ON');
  function ar() { return (document.documentElement.lang || 'ar') !== 'en'; }
  function paint(phase) {
    var a = ar(); nav.dir = a ? 'rtl' : 'ltr';
    nav.innerHTML = items.map(function (it) {
      return '<a href="' + it[1] + '"' + (it[0] === here ? ' class="on" aria-current="page"' : '') + '><span class="i" aria-hidden="true">' + it[2] + '</span><span>' + (a ? it[3] : it[4]) + '</span>' +
        (phase === it[0] ? '<span class="now">' + (a ? 'الآن' : 'NOW') + '</span>' : '') + '</a>';
    }).join('');
  }
  var phase = null;
  var contact = document.createElement('div'); contact.className = 'po-contact';
  function paintContact() {
    var a = ar();
    contact.dir = a ? 'rtl' : 'ltr';
    contact.innerHTML = '<b>' + (a ? 'للتواصل والاستفسار عن الورشات' : 'Questions about the workshops? Contact us') + '</b>' +
      '<a href="https://wa.me/96894343557" target="_blank" rel="noopener">📞 94343557</a><span class="sep">·</span>' +
      '<a href="mailto:32J2324@utas.edu.om">✉️ 32J2324@utas.edu.om</a>';
  }
  function mount() { if (!document.querySelector('.po-contact')) { paintContact(); document.body.appendChild(contact); } document.body.appendChild(nav); paint(phase); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  new MutationObserver(function () { paint(phase); paintContact(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  try {
    fetch(SB + '/rest/v1/rpc/workshop_counts', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.json(); }).then(function (d) { if (d && d.phase) { phase = d.phase; paint(phase); } }).catch(function () {});
  } catch (e) {}
})();
