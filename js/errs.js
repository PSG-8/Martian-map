/*⁠‌‌​​​​‌​‌​‌​‌​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​​‌​‌​​‌‌​​​‌‌​​​​‌​‌‌​​​‌​​‌​​​​​​​‌‌​‌​​​​‌‌​‌‌‌‌​‌‌​‌‌​‌​‌‌​​‌​‌​​‌​​​​​‌‌​​​​‌​‌​‌‌​‌‌‌​​‌​​​​​​‌​​​​‌​​‌‌​‌​​‌​‌‌​‌‌​​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​​​‌​‌‌​​​‌​​​‌​​​​​​‌​​​​​‌​‌‌​‌‌​​​​‌​​​​​​‌​​‌‌​‌​‌‌‌​‌​‌​‌‌‌​​‌‌​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌‌​​​‌‌​​​​‌​‌‌​‌‌​‌​‌‌​‌​​‌​​‌​​​​​‌‌​​​​‌​‌​‌‌​‌‌‌​​‌​​​​​​‌​​​​​‌​‌‌​‌‌​​​‌‌​‌‌​​​​‌​​​​​​‌‌‌​​‌​​‌‌​‌​​‌​‌‌​​‌‌‌​‌‌​‌​​​​‌‌‌​‌​​​‌‌‌​​‌‌​​‌​​​​​​‌‌‌​​‌​​‌‌​​‌​‌​‌‌‌​​‌‌​‌‌​​‌​‌​‌‌‌​​‌​​‌‌‌​‌‌​​‌‌​​‌​‌​‌‌​​‌​​⁣*//* iLab@home – tiny error reporter (v66). Sends only JavaScript errors to Sentry, so we see crashes before users tell us.
   No library, no cookies, no names, phone numbers, tokens or health data: only the error text, a short stack,
   the screen name (without ids) and the app version. At most 5 reports per visit. Production site only. */
(function(){
  if (location.hostname !== 'labathome-oman.vercel.app') return;
  var KEY = '14f5b39fc9c4f54dbbf5864d18104acf', HOST = 'o4512426396942336.ingest.de.sentry.io', PID = '4512540751102032';
  var URL_ = 'https://' + HOST + '/api/' + PID + '/envelope/?sentry_key=' + KEY + '&sentry_version=7';
  var V = ((document.currentScript && document.currentScript.src.match(/v=(\d+)/)) || [])[1] || '0', sent = 0, seen = {};
  var scrub = function (s) { return String(s || '').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').replace(/\b\d{6,}\b/g, '[num]').replace(/(token|p_token|access_token)=[^&\s]+/gi, '$1=[x]').slice(0, 3000); };
  var screen = function () { return (location.hash || '#/').replace(/[?].*$/, '').replace(/\/[0-9a-f-]{8,}/gi, '/:id').replace(/\/LAH-\d+/g, '/:code').slice(0, 60); };
  function report(msg, stack){
    msg = scrub(msg); if (!msg || sent >= 5 || seen[msg]) return; seen[msg] = 1; sent++;
    if (/ResizeObserver loop|Script error\.?$|Load failed|NetworkError|Failed to fetch/i.test(msg)) return;
    var id = ''; for (var i = 0; i < 32; i++) id += '0123456789abcdef'[Math.random() * 16 | 0];
    var ev = { event_id: id, timestamp: Date.now() / 1000, platform: 'javascript', level: 'error', environment: 'production',
      release: 'ilabathome@' + V, transaction: screen(),
      tags: { lang: document.documentElement.lang || '', screen: screen(), standalone: String(!!(window.matchMedia && matchMedia('(display-mode: standalone)').matches)) },
      exception: { values: [{ type: 'Error', value: msg, stacktrace: stack ? { frames: [{ filename: 'stack', function: scrub(stack).slice(0, 1500) }] } : undefined }] },
      request: { url: location.origin + '/' + screen(), headers: { 'User-Agent': navigator.userAgent } } };
    var body = JSON.stringify({ event_id: id, sent_at: new Date().toISOString() }) + '\n' + JSON.stringify({ type: 'event' }) + '\n' + JSON.stringify(ev);
    try { fetch(URL_, { method: 'POST', body: body, keepalive: true, mode: 'no-cors' }).catch(function(){}); } catch (e) {}
  }
  addEventListener('error', function (e) { if (e && e.message) report(e.message, e.error && e.error.stack); });
  addEventListener('unhandledrejection', function (e) { var r = e && e.reason; if (r && /^[A-Z_]+$/.test(r.message || '')) return; /* our own server codes are handled in the app */ report(r && (r.message || r), r && r.stack); });
  window.LAHReport = report;
})();
