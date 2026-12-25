/*⁠‌‌​​​​‌​‌​‌​‌​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​​‌​‌​​‌‌​​​‌‌​​​​‌​‌‌​​​‌​​‌​​​​​​​‌‌​‌​​​​‌‌​‌‌‌‌​‌‌​‌‌​‌​‌‌​​‌​‌​​‌​​​​​‌‌​​​​‌​‌​‌‌​‌‌‌​​‌​​​​​​‌​​​​‌​​‌‌​‌​​‌​‌‌​‌‌​​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​​​‌​‌‌​​​‌​​​‌​​​​​​‌​​​​​‌​‌‌​‌‌​​​​‌​​​​​​‌​​‌‌​‌​‌‌‌​‌​‌​‌‌‌​​‌‌​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌‌​​​‌‌​​​​‌​‌‌​‌‌​‌​‌‌​‌​​‌​​‌​​​​​‌‌​​​​‌​‌​‌‌​‌‌‌​​‌​​​​​​‌​​​​​‌​‌‌​‌‌​​​‌‌​‌‌​​​​‌​​​​​​‌‌‌​​‌​​‌‌​‌​​‌​‌‌​​‌‌‌​‌‌​‌​​​​‌‌‌​‌​​​‌‌‌​​‌‌​​‌​​​​​​‌‌‌​​‌​​‌‌​​‌​‌​‌‌‌​​‌‌​‌‌​​‌​‌​‌‌‌​​‌​​‌‌‌​‌‌​​‌‌​​‌​‌​‌‌​​‌​​⁣*//* iLab@home company site: language, menu, before/after, the party hub, the journey van. No libraries. */
(function () {
  'use strict';
  var html = document.documentElement;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var L = function () { return html.getAttribute('data-l') === 'en' ? 'en' : 'ar'; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- the seven parties ---------- */
  var P = [
    { k: 'family', ic: 'home', c: '#2563eb',
      ar: { n: 'الأسرة والمريض', d: 'تحجز الفحص أو الباقة، وتختار الوقت والمكان، وتتابع وصول الممرض مباشرة، ثم تستلم النتيجة مع شرح مبسّط. وتحجز لأفراد أسرتك من الحساب نفسه.', g: 'وقت أقل، وراحة أكثر، وخصوصية في بيتك.' },
      en: { n: 'Patients and families', d: 'Book a test or package, choose the time and place, follow the nurse live, then get the result with a plain explanation. Book for family members from the same account.', g: 'Less time, more comfort, and privacy at home.' } },
    { k: 'nurse', ic: 'steth', c: '#ef6f8e',
      ar: { n: 'الممرض والممرضة', d: 'تصلهم الطلبات القريبة مع المسار وقائمة تحقق: الهوية، والملصقات، والموافقة. ممرضة للنساء والأطفال، وممرض للرجال.', g: 'دخل إضافي مرن، وعمل منظم وآمن.' },
      en: { n: 'Licensed nurses', d: 'They receive nearby requests with the route and a checklist: ID, labels and consent. Female nurses for women and children, male nurses for men.', g: 'Flexible extra income, organised and safe work.' } },
    { k: 'courier', ic: 'truck', c: '#14b8a6',
      ar: { n: 'المندوب والتبريد', d: 'ينقل العينات في صندوق مبرّد بين 2 و8 درجات مئوية، وتُسجَّل الحرارة والوقت عند كل تسليم حتى المختبر.', g: 'مهام واضحة، وسلسلة عينة يمكن تتبعها.' },
      en: { n: 'Couriers and cold chain', d: 'They move samples in a cold box at 2–8 °C, with temperature and time recorded at every handover to the lab.', g: 'Clear tasks and a sample chain you can trace.' } },
    { k: 'lab', ic: 'flask', c: '#8b7cf6',
      ar: { n: 'المختبر الشريك', d: 'يعرف بالعينات القادمة مسبقاً، ويدخل النتائج رقمياً، ويعتمد التقرير وينشره للمريض والطبيب.', g: 'عينات أكثر دون فتح فروع جديدة.' },
      en: { n: 'Partner labs', d: 'They see incoming samples in advance, enter results digitally, then verify and release the report to the patient and doctor.', g: 'More samples without opening new branches.' } },
    { k: 'doctor', ic: 'hosp', c: '#f97316',
      ar: { n: 'الطبيب الاستشاري', d: 'يراجع النتائج، ويكتب الملاحظات وخطة المتابعة، ويقدم استشارات عن بُعد، بأطباء وطبيبات ومنهم أطباء الأسنان.', g: 'يصل إلى مرضاه أينما كانوا.' },
      en: { n: 'Consulting doctors', d: 'They review results, write notes and a follow-up plan, and consult online, with male and female doctors including dentists.', g: 'Reach patients wherever they live.' } },
    { k: 'company', ic: 'building', c: '#f5b83d',
      ar: { n: 'الشركات وأصحاب العمل', d: 'برامج فحص للموظفين برموز خاصة، وفحوصات للعمالة والعاملات المنزليات، وأيام صحية في مواقع العمل.', g: 'فريق أصح، وغياب أقل عن العمل.' },
      en: { n: 'Employers', d: 'Employee screening programmes with private codes, checks for workers and domestic staff, and on-site health days.', g: 'A healthier team and fewer days off work.' } },
    { k: 'team', ic: 'shield', c: '#0d1628',
      ar: { n: 'فريق آي لاب@هوم', d: 'ينسق الطلبات، ويتابع الجودة والسلامة، ويدعم المستخدمين، ويحمي البيانات وفق قانون حماية البيانات الشخصية.', g: 'خدمة موثوقة من الحجز إلى النتيجة.' },
      en: { n: 'The iLab@home team', d: 'Coordinates requests, watches quality and safety, supports users and protects data under Oman’s data protection law.', g: 'A reliable service from booking to result.' } }
  ];
  var cur = 0;
  var ico = function (n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var both = function (p, f) { return '<span class="ar">' + p.ar[f] + '</span><span class="en">' + p.en[f] + '</span>'; };

  function buildHub() {
    var nodes = $('#nodes'), chips = $('#chips'), spokes = $('#spokes');
    if (!nodes || !chips) return;
    var nh = '', ch = '', sp = '';
    P.forEach(function (p, i) {
      var a = (-90 + i * 360 / P.length) * Math.PI / 180, x = 50 + 39 * Math.cos(a), y = 50 + 39 * Math.sin(a);
      nh += '<button class="node" type="button" role="tab" id="tab-' + p.k + '" aria-controls="panel" aria-selected="false" tabindex="-1" data-i="' + i + '" style="left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%;--c:' + p.c + '">' + ico(p.ic) + both(p, 'n') + '</button>';
      ch += '<button type="button" role="tab" aria-controls="panel" aria-selected="false" tabindex="-1" data-i="' + i + '" style="--c:' + p.c + '">' + ico(p.ic) + both(p, 'n') + '</button>';
      sp += '<line x1="50" y1="50" x2="' + x.toFixed(2) + '" y2="' + y.toFixed(2) + '"/>';
    });
    nodes.innerHTML = nh; chips.innerHTML = ch; if (spokes) spokes.innerHTML = sp;
    $$('[data-i]', nodes).concat($$('[data-i]', chips)).forEach(function (b) {
      b.addEventListener('click', function () { pick(+b.getAttribute('data-i'), false); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, rtl = L() === 'ar', d = 0;
        if (k === 'ArrowRight') d = rtl ? -1 : 1; else if (k === 'ArrowLeft') d = rtl ? 1 : -1; else if (k === 'ArrowDown') d = 1; else if (k === 'ArrowUp') d = -1;
        if (k === 'Home') { e.preventDefault(); pick(0, true); return; } if (k === 'End') { e.preventDefault(); pick(P.length - 1, true); return; }
        if (d) { e.preventDefault(); pick((cur + d + P.length) % P.length, true); }
      });
    });
    pick(0, false);
  }
  function pick(i, focus) {
    cur = i; var p = P[i];
    $$('#nodes [data-i], #chips [data-i]').forEach(function (b) { var on = +b.getAttribute('data-i') === i; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    var panel = $('#panel'); if (!panel) return;
    panel.style.setProperty('--c', p.c);
    panel.setAttribute('aria-labelledby', 'tab-' + p.k);
    panel.innerHTML = '<h3>' + ico(p.ic) + both(p, 'n') + '</h3><p class="does">' + both(p, 'd') + '</p>' +
      '<div class="gain">' + ico('check') + '<div><b><span class="ar">ماذا يكسب</span><span class="en">What they gain</span></b>' + both(p, 'g') + '</div></div>' +
      '<p class="counter"><span class="ar">الطرف ' + (i + 1) + ' من ' + P.length + '</span><span class="en">Party ' + (i + 1) + ' of ' + P.length + '</span></p>';
    if (focus) { var vis = $$('#nodes [data-i], #chips [data-i]').filter(function (b) { return +b.getAttribute('data-i') === i && b.offsetParent; })[0]; if (vis) vis.focus(); }
    var chip = $('#chips [data-i="' + i + '"]'); if (chip && chip.offsetParent && chip.scrollIntoView) { var r = chip.getBoundingClientRect(), pr = chip.parentNode.getBoundingClientRect(); if (r.left < pr.left || r.right > pr.right) chip.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: RM ? 'auto' : 'smooth' }); }
  }

  /* ---------- before / after ---------- */
  function bindBA() {
    $$('[data-ba]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-ba');
        $$('[data-ba]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        $('#ba-before').hidden = v !== 'before'; $('#ba-after').hidden = v !== 'after';
        $$('[data-sum]').forEach(function (s) { s.hidden = s.getAttribute('data-sum') !== v; });
      });
    });
  }

  /* ---------- the journey: the van follows the step being read; the phone shows that screen ---------- */
  function bindJourney() {
    var road = $('#road'), van = $('#vanmark'); if (!road || !van || !('IntersectionObserver' in window)) return;
    var items = $$('li', road), shown = '';
    var go = function (li) {
      var idx = items.indexOf(li);
      items.forEach(function (x, j) { x.classList.toggle('on', j <= idx); });
      van.style.transform = 'translateY(' + Math.max(0, li.offsetTop - 4) + 'px)';
      var shot = li.getAttribute('data-shot');
      if (shot && shot !== shown) { shown = shot; $$('[data-shot-img]').forEach(function (im) { im.classList.toggle('on', im.getAttribute('data-shot-img') === shot); }); }
    };
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) go(e.target); }); }, { rootMargin: '-42% 0px -48% 0px', threshold: 0 });
    items.forEach(function (li) { io.observe(li); });
    go(items[0]);
    window.addEventListener('resize', function () { var on = items.filter(function (x) { return x.classList.contains('on'); }).pop(); if (on) van.style.transform = 'translateY(' + Math.max(0, on.offsetTop - 4) + 'px)'; }, { passive: true });
  }

  /* ---------- language ---------- */
  var META = {
    ar: { t: 'iLab@home | المختبر يأتيك إلى البيت', d: 'آي لاب@هوم: حل رقمي مبتكر من شمال الشرقية يربط الأسرة والممرض والمختبر والطبيب في رحلة واحدة، لتصل الفحوصات المخبرية إلى البيت.' },
    en: { t: 'iLab@home | The lab comes home', d: 'iLab@home: a student-led Omani health-tech solution that brings routine lab tests home, connecting families, licensed nurses, partner labs and doctors in one journey.' }
  };
  function imgs() { var l = L(); $$('[data-src-' + l + ']').forEach(function (im) { var s = im.getAttribute('data-src-' + l); if (im.getAttribute('src') !== s) im.setAttribute('src', s); }); }
  function setLang(l, save) {
    html.setAttribute('data-l', l); html.lang = l; html.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.title = META[l].t; var md = $('meta[name="description"]'); if (md) md.setAttribute('content', META[l].d);
    if (save) { try { localStorage.setItem('ilab_lang', l); } catch (e) {} }
    imgs(); if (window.__lvLang) window.__lvLang();
    var on = $('#road li.on:last-of-type'); var items = $$('#road li.on'); var last = items[items.length - 1]; var van = $('#vanmark'); if (last && van) van.style.transform = 'translateY(' + Math.max(0, last.offsetTop - 4) + 'px)';
  }

  /* ---------- header, menu, small things ---------- */
  function bindChrome() {
    $$('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setLang(L() === 'ar' ? 'en' : 'ar', true); }); });
    var mb = $('[data-menu]'), mn = $('#mnav');
    if (mb && mn) {
      var close = function () { mn.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); };
      mb.addEventListener('click', function () { var o = !mn.classList.contains('open'); mn.classList.toggle('open', o); mb.setAttribute('aria-expanded', o ? 'true' : 'false'); });
      $$('a', mn).forEach(function (a) { a.addEventListener('click', close); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      window.addEventListener('resize', function () { if (innerWidth > 960) close(); }, { passive: true });
    }
    var hd = $('.hd'), s = document.createElement('div');
    s.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none'; document.body.prepend(s);
    if ('IntersectionObserver' in window && hd) new IntersectionObserver(function (e) { hd.classList.toggle('stuck', !e[0].isIntersecting); }).observe(s);
    $$('[data-year]').forEach(function (y) { y.textContent = new Date().getFullYear(); });
    var svg = $('#route'); if (svg && RM && svg.pauseAnimations) { try { svg.setCurrentTime(9); svg.pauseAnimations(); } catch (e) {} }
  }

  /* ---------- Noor's banners ---------- */
  function bindBanners() {
    var nb = $('#nb'); if (!nb) return;
    var slides = $$('.nb-slide', nb), dots = $$('.nb-dots [data-to]', nb), i = 0, t = null, hold = false, seen = true, N = slides.length;
    var noor = null, show = function (k) { i = (k + N) % N; nb.setAttribute('data-s', i); if (noor) noor(i);
      slides.forEach(function (s, j) { s.classList.toggle('on', j === i); });
      dots.forEach(function (d, j) { d.setAttribute('aria-selected', j === i ? 'true' : 'false'); }); var cn = $('.nb-count', nb); if (cn) cn.textContent = (i + 1) + ' / ' + N; };
    var tick = function () { clearTimeout(t); if (RM || hold || !seen || document.hidden) return; t = setTimeout(function () { show(i + 1); tick(); }, 6500); };
    $$('[data-nb]', nb).forEach(function (b) { b.addEventListener('click', function () { show(i + +b.getAttribute('data-nb')); tick(); }); });
    dots.forEach(function (d) { d.addEventListener('click', function () { show(+d.getAttribute('data-to')); tick(); }); });
    nb.addEventListener('noor-hold', function () { hold = true; clearTimeout(t); clearTimeout(nb._h); nb._h = setTimeout(function () { hold = false; tick(); }, 12000); });
    nb.addEventListener('mouseenter', function () { hold = true; clearTimeout(t); }); nb.addEventListener('mouseleave', function () { hold = false; tick(); });
    nb.addEventListener('focusin', function () { hold = true; clearTimeout(t); }); nb.addEventListener('focusout', function () { hold = false; tick(); });
    document.addEventListener('visibilitychange', tick);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; tick(); }).observe(nb);
    var x0 = null; nb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    nb.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { var fwd = L() === 'ar' ? dx > 0 : dx < 0; show(i + (fwd ? 1 : -1)); tick(); } }, { passive: true });
    show(0); tick();
    /* painted Noor loads only when her section comes near */
    var wake = function () { if (nb._n) return; nb._n = 1; var c = document.createElement('script'); c.src = 'assets/noor.js?v=1'; c.onload = function () { noor = window.NOOR(nb); if (noor) noor(i); }; document.head.appendChild(c); };
    if ('IntersectionObserver' in window) { var wo = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { wo.disconnect(); wake(); } }, { rootMargin: '400px' }); wo.observe(nb); } else wake();
  }

  /* ---------- hero banners ---------- */
  function bindHero() {
    var hs = $('#hs'); if (!hs) return; var art = $$('.hero-art .ha'), txt = $$('.hs', hs), dots = $$('[data-hs]', hs), i = 0, t = null, hold = false, seen = true, N = txt.length;
    var lv = null; var show = function (k) { i = (k + N) % N; if (lv) lv(i); txt.forEach(function (x, j) { x.classList.toggle('on', j === i); }); art.forEach(function (x, j) { x.classList.toggle('on', j === i); });
      dots.forEach(function (d, j) { d.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
      var a = art[i]; if (a) $$('.bar', a).forEach(function (b) { b.style.animation = 'none'; void b.getBoundingClientRect(); b.style.animation = ''; }); };
    var tick = function () { clearTimeout(t); if (RM || hold || !seen || document.hidden) return; t = setTimeout(function () { show(i + 1); tick(); }, i === 0 ? 9000 : 7000); };
    dots.forEach(function (d) { d.addEventListener('click', function () { show(+d.getAttribute('data-hs')); tick(); }); });
    var hero = $('.hero'); if (hero) { hero.addEventListener('mouseenter', function () { hold = true; clearTimeout(t); }); hero.addEventListener('mouseleave', function () { hold = false; tick(); });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; tick(); }).observe(hero); }
    document.addEventListener('visibilitychange', tick);
    var x0 = null, ha = $('.hero-art'); if (ha) { ha.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      ha.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { var fwd = L() === 'ar' ? dx > 0 : dx < 0; show(i + (fwd ? 1 : -1)); tick(); } }, { passive: true }); }
    lv = livingHero(function () { hold = true; clearTimeout(t); setTimeout(function () { hold = false; tick(); }, 9000); }); window.__lvLang = function () { if (lv) lv(i); };
    show(0); tick();
  }

  /* ---------- living pictures: hero + the section picture on screen (one shared canvas) ---------- */
  var SC = [
    { n: 'village', fx: [[.47, .66, 2, .32], [.09, .66, 2, .26], [.75, .74, 2, .3], [.04, .27, 3, .35]] },
    { n: 'visit', fx: [[.456, .27, 3, .25]] },
    { n: 'result', fx: [[.026, .21, 3, .26]] }];
  function livingHero(hold) {
    var r = $('.hero-art'), c = r && $('.lv-c', r); if (!c || !window.LIVING) return null; var E = window.LIVING(r, c, { hold: hold }); if (!E) return null; r.classList.add('lv');
    return function (k) { var s = SC[k], l = L(), en = l !== 'ar', f = function (x) { return en ? 1 - x : x; }, sm = matchMedia('(max-width:960px)').matches;
      E.show({ src: 'assets/img/' + s.n + '-' + l + '.webp', depth: 'assets/img/' + s.n + '-' + l + '-z.webp', pos: sm ? [en ? .88 : .12, .6] : [.5, .7], fx: s.fx.map(function (x) { return [f(x[0]), x[1], x[2], x[3]]; }) }); };
  }
  function bindPics() {
    var ps = $$('.pic'); if (!('IntersectionObserver' in window)) return; var E = null, on = null;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('in', e.isIntersecting || e.target.classList.contains('in')); if (e.isIntersecting && e.intersectionRatio > .45 && on !== e.target && window.LIVING) { if (E) { E.kill(); $$('.pic .lv-c').forEach(function (x) { x.remove(); }); } on = e.target; var c = document.createElement('canvas'); c.className = 'lv-c'; on.insertBefore(c, on.querySelector('figcaption')); E = window.LIVING(on, c); var im = $('img', on), n = im.getAttribute('src'); if (E) E.show({ src: n, depth: n.replace('.webp', '-z.webp'), pos: matchMedia('(max-width:960px)').matches ? [.22, .5] : [.5, .5] }); } }); }, { threshold: [.1, .5] });
    ps.forEach(function (p) { io.observe(p); });
    var sv = $('.live-cards'); if (sv) new IntersectionObserver(function (e, o) { if (!e[0].isIntersecting) return; o.disconnect(); var r = $('#route'); if (r && r.setCurrentTime && !RM) r.setCurrentTime(0); }, { threshold: .25 }).observe(sv);
  }

  setLang(L(), false);
  bindPics();
  bindHero(); bindBanners(); buildHub(); bindBA(); bindJourney(); bindChrome();
})();
