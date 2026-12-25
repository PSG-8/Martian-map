/*⁠‌‌​​​​‌​‌​‌​‌​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​​‌​‌​​‌‌​​​‌‌​​​​‌​‌‌​​​‌​​‌​​​​​​​‌‌​‌​​​​‌‌​‌‌‌‌​‌‌​‌‌​‌​‌‌​​‌​‌​​‌​​​​​‌‌​​​​‌​‌​‌‌​‌‌‌​​‌​​​​​​‌​​​​‌​​‌‌​‌​​‌​‌‌​‌‌​​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​​​‌​‌‌​​​‌​​​‌​​​​​​‌​​​​​‌​‌‌​‌‌​​​​‌​​​​​​‌​​‌‌​‌​‌‌‌​‌​‌​‌‌‌​​‌‌​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌‌​​​‌‌​​​​‌​‌‌​‌‌​‌​‌‌​‌​​‌​​‌​​​​​‌‌​​​​‌​‌​‌‌​‌‌‌​​‌​​​​​​‌​​​​​‌​‌‌​‌‌​​​‌‌​‌‌​​​​‌​​​​​​‌‌‌​​‌​​‌‌​‌​​‌​‌‌​​‌‌‌​‌‌​‌​​​​‌‌‌​‌​​​‌‌‌​​‌‌​​‌​​​​​​‌‌‌​​‌​​‌‌​​‌​‌​‌‌‌​​‌‌​‌‌​​‌​‌​‌‌‌​​‌​​‌‌‌​‌‌​​‌‌​​‌​‌​‌‌​​‌​​⁣*//* iLab@home guide: Noor, a small nurse who walks in on the home screen, waves, looks at your pointer and helps.
   Pure SVG + CSS (no 3D library): walking and jumping move the whole figure with transforms only, and every small
   animation (wave, blink, steps) runs for a moment and then stops, so she costs nothing while you read.
   Women in full, loosely draped hijab; never a kumma with the nurse uniform. */
(function(){
'use strict';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const T = {
  en: { m: 'Good morning', e: 'Good evening', h: 'Hello', me: "I'm Noor, the iLab@home nurse.", ask: 'How can I help you today?', book: 'Book a test', kit: 'Self-kit', doc: 'Talk to a doctor', news: "What's new", close: 'Close', cheer: 'Great choice! It is in your cart.',
    tips: ['Drink water before a blood test: it makes the draw easier.', 'Fasting sugar and cholesterol tests need 8–12 hours without food. Water is fine.', 'Your sample travels in a 2–8 °C cold box all the way to the lab.', 'Every 5th home visit is free with the stamp card.', 'Results come to your phone with clear advice and a PDF.'], more: 'Another tip', hi: 'Hi' },
  ar: { m: 'صباح الخير', e: 'مساء الخير', h: 'أهلاً', me: 'أنا نور، ممرضة آي لاب@هوم.', ask: 'كيف أقدر أساعدك اليوم؟', book: 'احجز فحص', kit: 'عُدّة ذاتية', doc: 'كلّم طبيب', news: 'الجديد', close: 'إغلاق', cheer: 'اختيار موفّق! صار في سلتك.',
    tips: ['اشرب ماي قبل سحب الدم، يسهّل السحب.', 'فحص السكر الصائم والدهون يحتاج صيام 8 إلى 12 ساعة، والماي مسموح.', 'عينتك تنتقل في صندوق تبريد ٢–٨ °C لين المختبر.', 'كل زيارة خامسة مجاناً مع بطاقة الأختام.', 'نتائجك توصل جوالك مع نصائح واضحة وملف PDF.'], more: 'نصيحة ثانية', hi: 'هلا' }
};
/* v52: warm welcomes, funny reactions and "show me where" guides */
const X = {
  ar: { wel: ['حيّ الله من زارنا 🌸', 'يا هلا بالطش والرش 🌧️💙', 'يا مرحبا عدد ما هلّ المطر 🌧️', 'هلا وغلا، توّه ما نوّر البرنامج ✨', 'نوّرت آي لاب@هوم {n}🤍', 'مرحبا ملايين، حيّاك في بيتك الثاني 🏠', 'يا هلا بالزين 🌹', 'يا أهلاً وسهلاً، الدار دارك 💙', 'هلا والله! البرنامج صار أحلى بوجودك 🌟'],
    fun: [['لا تدغدغني! أنا في الدوام 😂', 'wiggle'], ['هوب! 🤸‍♀️ رياضة الصبح ولا بلاش', 'somer'], ['وابوي طحت! 🤕 … لا لا، أنا بخير 😅', 'fall'],
      ['واشيبي جاني دوار 😵‍💫 لحظة بس…', 'dizzy'], ['تبي سر؟ حتى أنا أخاف من الإبر… بس لا تقول لأحد 🤫', 'peek'], ['اشرب ماي! هذي نصيحتي ونصيحة حبوتي 💧😄', 'jump'],
      ['ما أقدر أوقف! فرحانة إنك هني 🎶💃', 'dance'], ['صحتك تاج على راسك، وأنت أدرى بقيمته 👑🤍', 'wave'], ['كل فحص تسويه خطوة لصحة أحسن، فخورة فيك 💪', 'jump'],
      ['تعرف؟ الممرض يجيك لين البيت، وعيّنتك تنحفظ مبرّدة لين المختبر 🧊', 'peek'], ['أنا أسرع من سيارة الإسعاف… تقريباً 🚑😄', 'somer'], ['أنت قدها، وإحنا معك خطوة بخطوة 🤍', 'wave'],
      ['تعرف؟ كل زيارة خامسة مجاناً مع بطاقة الأختام 🎁', 'jump'], ['اللي يهتم بصحته اليوم يرتاح بكرة 🌿', 'dance'], ['تعبك أجر ورفعة إن شاء الله، الله يشفي كل مريض 🤍', 'wave'],
      ['نصيحة: نام زين الليلة قبل الفحص، جسمك يشكرك 😴', 'peek'], ['شوف الصندوق! العينات مرتبة وباردة ٢–٨ °C 🧊', 'box'], ['برافو، تهتم بصحتك! عطني كفّك ✋', 'clap'], ['من القلب، سلامتك تهمنا 🤍', 'salam'], ['أتمشى شوي، المشي زين للقلب 🚶‍♀️', 'stroll'], ['تعرف؟ تقدر تكلم طبيب أو طبيبة أونلاين وأنت في بيتك 🩺', 'jump']],
    bye: 'أخدمك بشي، ولا أروح أكمل شغلي مع المستخدمين الثانيين؟ 🤍', byeYes: 'إيه، ساعديني', byeNo: 'روحي الله يحفظك 👋', byeOk: 'الله يحفظك ويعافيك، إذا احتجتني اضغط عليّ 🤍',
    touch: { box: [['صندوق العينات، يحفظها باردة ٢–٨ °C لين المختبر 🧊', 'box'], ['كل أنبوب عليه رمز صاحبه، ما تختلط العينات 🧪', 'box']], hand: [['هلا وغلا 👋', 'wave'], ['كفّك! ✋', 'clap'], ['على راسي 🤍', 'salam']], face: [['ههه تدغدغني 😄', 'giggle'], ['وجهك منوّر اليوم ✨', 'giggle'], ['أبشر، أنا معك 🤍', 'bow']] },
    g: { where: 'وريني وين', book: 'وين أحجز؟', res: 'وين نتايجي؟', doc: 'أكلم دكتور', help: 'أبي مساعدة', here: 'هني!', helpHere: 'خانة المساعدة تحت 👇 اضغطها والمساعد يرد عليك على طول', none: 'هالشي مب في هالصفحة، بوديك له 😉' } },
  en: { wel: ['Look who is here! Welcome 🌸', 'Welcome, welcome, a thousand times 🌧️💙', 'The app just got brighter ✨', 'Welcome to iLab@home {n}🤍', 'Hello and welcome, make yourself at home 🏠', 'So happy to see you 💙', 'Hey there! The app is better with you here 🌟'],
    fun: [['Hey, no tickling, I am on duty! 😂', 'wiggle'], ['Hop! 🤸‍♀️ morning exercise', 'somer'], ['Oops, I fell! 🤕 … no no, I am fine 😅', 'fall'],
      ['Whoa, I am dizzy 😵‍💫 one second…', 'dizzy'], ['Secret? Even I am a bit scared of needles… shh 🤫', 'peek'], ['Drink water! My advice and my grandma\'s 💧😄', 'jump'],
      ['I cannot stop, I am happy you are here 🎶💃', 'dance'], ['Your health is a crown, and you know its worth 👑🤍', 'wave'], ['Every test you do is a step to better health, proud of you 💪', 'jump'],
      ['Did you know? The nurse comes to your home and your sample stays cold all the way 🧊', 'peek'], ['I am faster than an ambulance… almost 🚑😄', 'somer'], ['You can do it, and we are with you every step 🤍', 'wave'],
      ['Did you know? Every 5th home visit is free with the stamp card 🎁', 'jump'], ['Caring for your health today means an easier tomorrow 🌿', 'dance'], ['Wishing every patient a quick recovery 🤍', 'wave'],
      ['Tip: sleep well the night before your test 😴', 'peek'], ['Look inside! The samples are tidy and cold at 2–8 °C 🧊', 'box'], ['Well done for looking after your health! High five ✋', 'clap'], ['From the heart, we care about you 🤍', 'salam'], ['A little walk is good for the heart 🚶‍♀️', 'stroll'], ['Did you know? You can talk to a doctor online from home 🩺', 'jump']],
    bye: 'Can I help you with anything, or shall I go back to helping other users? 🤍', byeYes: 'Yes, help me', byeNo: 'Go ahead, thank you 👋', byeOk: 'Take care! Tap me whenever you need me 🤍',
    touch: { box: [['The sample box keeps everything at 2–8 °C on the way to the lab 🧊', 'box'], ['Every tube carries its owner’s code, so samples never mix 🧪', 'box']], hand: [['Hello there 👋', 'wave'], ['High five! ✋', 'clap'], ['With all my heart 🤍', 'salam']], face: [['Haha, that tickles 😄', 'giggle'], ['You look bright today ✨', 'giggle'], ['At your service 🤍', 'bow']] },
    g: { where: 'Show me', book: 'Where do I book?', res: 'My results?', doc: 'Talk to a doctor', help: 'I need help', here: 'Right here!', helpHere: 'The help button is down here 👇 tap it and the assistant replies right away', none: 'Not on this page, taking you there 😉' } }
};
const XL = () => X[st.lang] || X.en;
/* her way back: a little head peeking from the corner; tap it and Noor comes back (no refresh needed) */
let peek = null;
function peekShow(){ if (peek || !st.links) return; peek = document.createElement('button'); peek.className = 'ns-peek'; peek.type = 'button';
  peek.setAttribute('aria-label', st.lang === 'ar' ? 'رجّعي نور' : 'Bring Noor back');
  peek.innerHTML = `<span class="np-head">${SVG.replace('viewBox="0 0 120 172"', 'viewBox="22 22 76 78"').replace(/id="ns/g, 'id="np').replace(/url\(#ns/g, 'url(#np')}</span><span class="np-say">${st.lang === 'ar' ? 'أرجع لك؟ 👋' : 'Shall I come back? 👋'}</span>`;
  peek.onclick = () => { try { sessionStorage.removeItem('lah_noor'); } catch(e) {} peekHide(); if (window.LAHMascot) LAHMascot.show({ lang: st.lang, user: st.user, links: st.links }); };
  document.body.appendChild(peek); requestAnimationFrame(() => peek && peek.classList.add('on')); }
function peekHide(){ if (peek) { peek.remove(); peek = null; } }
const pick = a => a[Math.floor(Math.random() * a.length)];
const GUIDE = { book: ['.qt[href*="tests"]', 'a[href="#/app/tests"]', 'a[href="#/tests"]', '[data-go="app/tests"]', '[data-go="tests"]'],
  res: ['.tabbar a[href*="orders"]', 'a[href*="app/orders"]', '.qt[href*="orders"]'], doc: ['.qt[href*="consult"]', 'a[href*="consult"]'], help: ['#bot .bot-fab'] };
const GO = { book: () => st.links.book, res: () => (st.user ? 'app/orders?r=1' : 'login'), doc: () => st.links.doc, help: () => 'support' };
function spot(kind){
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('#nurse'); };
  let t = null; for (const sel of GUIDE[kind] || []) { t = [...document.querySelectorAll(sel)].find(vis); if (t) break; }
  if (kind === 'help' && t) { t.classList.remove('ns-spot'); void t.offsetWidth; t.classList.add('ns-spot'); later(() => t.classList.remove('ns-spot'), 3200); bub.innerHTML = bubHtml(XL().g.helpHere); cls('pointdown', 1600); hearts(4); return; }
  if (!t) { bub.innerHTML = bubHtml(XL().g.none); later(() => { location.hash = '#/' + GO[kind](); }, 900); return; }
  t.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' });
  later(() => { t.classList.remove('ns-spot'); void t.offsetWidth; t.classList.add('ns-spot'); later(() => t.classList.remove('ns-spot'), 2600); }, RM ? 0 : 450);
  later(() => { if (!el || !bub) return; const up = t.getBoundingClientRect().top < el.getBoundingClientRect().top; bub.innerHTML = bubHtml(XL().g.here + (up ? ' 👆' : ' 👇')); }, RM ? 0 : 500); cls('point', 1200);
}
function hearts(n){ if (RM || !el) return; for (let i = 0; i < (n || 8); i++) { const h = document.createElement('span'); h.className = 'ns-heart'; h.textContent = pick(['🤍', '💙', '💚', '💜', '❤️', '✨', '🩷']); h.style.setProperty('--dx', (Math.random() * 60 - 30).toFixed(0) + 'px'); h.style.animationDelay = (i * 90) + 'ms'; h.style.fontSize = (14 + Math.random() * 10).toFixed(0) + 'px'; el.appendChild(h); later(() => h.remove(), 1700); } }
/* v73: she answers to where you touch her: the box opens, the hand waves back, the face laughs */
function touchPart(e){ const p = e.target.closest && (e.target.closest('.ns-box') ? 'box' : e.target.closest('.ns-ar') ? 'hand' : e.target.closest('.ns-head') ? 'face' : ''); if (!p) return false; const a = XL().touch[p]; el._tp = (el._tp || 0) + 1; const [line, move] = a[el._tp % a.length];
  cls(move, { box: 2600, clap: 1900, bow: 1800, wave: 2300, salam: 2200, giggle: 1500 }[move] || 1200); if (p !== 'box') hearts(6); bub.innerHTML = bubHtml(line, guideChips()); return true; }
let funI = -1;
function funny(){ const l = XL(); funI = (funI + 1) % l.fun.length; const [line, move] = l.fun[funI];
  const ms = { somer: 1100, fall: 2200, dizzy: 1800, dance: 2200, wiggle: 900, peek: 1400, jump: 650, wave: 2300, clap: 1900, bow: 1800, salam: 2200, box: 2600, stroll: 2600 }[move] || 1000;
  cls(move, ms); hearts(move === 'dance' || move === 'somer' ? 10 : 6);
  bub.innerHTML = bubHtml(line, guideChips()); bub.classList.add('on'); }
function askBye(){ if (!bub) return; const l = XL(); st.asked = true;
  bub.innerHTML = bubHtml(l.bye, `<button data-nsb="yes">${l.byeYes}</button><button data-nsb="no">${l.byeNo}</button>`); bub.classList.add('on'); wave(); }
function guideChips(){ const g = XL().g; return `<button data-nsg="book">${g.book}</button><button data-nsg="res">${g.res}</button><button data-nsg="doc">${g.doc}</button><button data-nsg="help">${g.help}</button>`; }
function idle(){ if (!el || el.style.display === 'none' || !el.classList.contains('in') || document.hidden) return later(idle, 30000);
  if (!bub.classList.contains('on') && !RM) { const m = pick(['wave', 'wiggle', 'jump', 'peek', 'clap', 'salam', 'box', 'stroll']); cls(m, { wave: 2300, clap: 1900, salam: 2200, box: 2600, stroll: 2600, jump: 650 }[m] || 1400); };
  later(idle, 25000 + Math.random() * 20000); }
const SVG = `<svg class="ns-svg" viewBox="0 0 120 172" aria-hidden="true">
<defs>
 <linearGradient id="nsHj" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#4a6fc0"/><stop offset=".5" stop-color="#2c4a8d"/><stop offset="1" stop-color="#1a2f63"/></linearGradient>
 <linearGradient id="nsHd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b5ca8"/><stop offset="1" stop-color="#1c3269"/></linearGradient>
 <linearGradient id="nsSc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fc4b2"/><stop offset=".55" stop-color="#149c8c"/><stop offset="1" stop-color="#0a7568"/></linearGradient>
 <linearGradient id="nsSv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#27b8a6"/><stop offset="1" stop-color="#0c8475"/></linearGradient>
 <radialGradient id="nsSk" cx="42%" cy="36%" r="72%"><stop offset="0" stop-color="#fbdcc3"/><stop offset=".65" stop-color="#f0bd98"/><stop offset="1" stop-color="#d99b73"/></radialGradient>
 <linearGradient id="nsPt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#26468a"/><stop offset="1" stop-color="#142a5c"/></linearGradient>
 <linearGradient id="nsBx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dbe5f5"/></linearGradient>
 <radialGradient id="nsIr" cx="50%" cy="70%" r="65%"><stop offset="0" stop-color="#9a6238"/><stop offset="1" stop-color="#3a2114"/></radialGradient>
</defs>
<ellipse class="ns-sh" cx="60" cy="167" rx="31" ry="4.6" fill="#0b2350" opacity=".2"/>
<g class="ns-fig">
 <g class="ns-ll"><path d="M45.5 124h13.6l-1 35.5H47.4z" fill="url(#nsPt)"/><path d="M52 130l-.4 27" stroke="#3f63ad" stroke-width=".8" opacity=".7"/><path d="M42.4 165.6q-.6-5.4 5-7.2l1.4-1.2h8.6q1.7 3.6 1.4 8.4z" fill="#fff"/><path d="M42.2 164.6h16.8v1.6q0 1.3-1.3 1.3H43.6q-1.4 0-1.4-1.3z" fill="#1f57d6"/><path d="M48.6 160.2l3 .7M47.2 162l3 .7" stroke="#9fb4d8" stroke-width=".9" stroke-linecap="round"/></g>
 <g class="ns-lr"><path d="M60.9 124h13.6l-1.9 35.5H61.900z" fill="url(#nsPt)"/><path d="M68 130l-.6 27" stroke="#3f63ad" stroke-width=".8" opacity=".6"/><path d="M77.600 165.600q.6-5.400-5-7.200l-1.400-1.200h-8.600q-1.700 3.600-1.400 8.400z" fill="#fff"/><path d="M77.800 164.600H61v1.600q0 1.300 1.300 1.300h14.100q1.400 0 1.400-1.300z" fill="#1f57d6"/><path d="M71.400 160.200l-3 .7M72.800 162l-3 .7" stroke="#9fb4d8" stroke-width=".9" stroke-linecap="round"/></g>
 <path d="M36.500 95Q41 86.500 50 86h20q9 .5 13.500 9Q87.500 113 88.500 136.500 74 141.500 60 141.500T31.500 136.500Q32.500 113 36.500 95Z" fill="url(#nsSc)"/>
 <path d="M60 104v37M41.500 112q-3 13-3.200 26M78.500 112q3 13 3.200 26" stroke="#086558" stroke-width=".9" opacity=".45" fill="none" stroke-linecap="round"/>
 <path d="M32 132.500Q46 137.500 60 137.500t28-5" stroke="#5fe0d0" stroke-width=".9" opacity=".55" fill="none"/>
 <g fill="#eafffb"><circle cx="60" cy="118" r="1.100"/><circle cx="60" cy="125" r="1.100"/><circle cx="60" cy="132" r="1.100"/></g>
 <path d="M67 121h11.500v7.600q0 2.400-2.400 2.400h-6.700q-2.400 0-2.400-2.400z" fill="#0c8677" stroke="#086558" stroke-width=".7"/><path d="M75 116.500v8" stroke="#1f57d6" stroke-width="1.500" stroke-linecap="round"/><path d="M72.400 118v6.500" stroke="#f2a516" stroke-width="1.300" stroke-linecap="round"/>
 <g class="ns-al"><path d="M37.500 90.500q-6.500 2-8.600 10.500l-4.600 17.500q-.4 3 2.700 3.700 2.900.6 3.900-2l8.700-15.500z" fill="url(#nsSv)"/><path d="M24.200 117.600l7.600 2.100-.8 2.700-7.500-2.100z" fill="#eafffb"/>
  <g class="ns-box"><path d="M18.500 121v-3.200q0-2.300 2.300-2.300h10.400q2.300 0 2.300 2.300v3.200" fill="none" stroke="#8fa6cf" stroke-width="1.900"/><rect x="11.500" y="121" width="29" height="17" rx="3" fill="url(#nsBx)" stroke="#b9c9e4" stroke-width=".8"/><g transform="translate(18.7 123.400) scale(.215)" fill="none" stroke="#1f57d6" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="4.600" d="M51.500 15.200 32 4 7.500 18.100v27.800L32 60l19.500-11.200"/><g transform="rotate(-32 32 34)" stroke-width="3.600"><path d="M28.600 20.500v8.100a9.600 9.600 0 1 0 6.800 0v-8.100"/><path d="M27 20.500h10"/><path d="M23.400 36.500c3-1.600 5.600 1.400 8.600 0s5.600-1.300 8.600.2"/></g></g><g class="ns-vials"><rect x="16" y="112.500" width="3.200" height="10" rx="1.500" fill="#d8404f"/><rect x="21" y="111.500" width="3.200" height="11" rx="1.500" fill="#7a5af8"/><rect x="33" y="112" width="3.200" height="10.500" rx="1.500" fill="#f2a516"/></g><g class="ns-lid"><path d="M10.500 122.200q0-3.700 3.600-3.700h23.800q3.600 0 3.600 3.700v.9h-31z" fill="#2f6bf0"/><path d="M13.500 119.800h20" stroke="#9cc0ff" stroke-width=".9" stroke-linecap="round" opacity=".8"/></g></g>
  <path d="M22.700 115.700q3.300-1.900 6.400.3 1.700 2.200.3 3.900-3 1.900-6.500.2-1.700-2.200-.2-4.400z" fill="url(#nsSk)"/><path d="M25 116.200v3M27.200 116.500v2.900" stroke="#c98a63" stroke-width=".5" stroke-linecap="round"/></g>
 <path d="M40.500 92q-5.500 11 4 17.500 7 4.500 15.500 4.500t15.500-4.500q9.500-6.500 4-17.500Q70 84 60 84t-19.500 8z" fill="url(#nsHd)"/>
 <path d="M43 98q7 9.500 21 10.500M46.500 104.500q8 5.500 20 4.500M77.500 97q-5 8.500-15 11" stroke="#6f90d8" stroke-width=".9" opacity=".55" fill="none" stroke-linecap="round"/>
 <path d="M50.500 109.500q-1.500 8.500 3 12.500M70 109.500q1.500 4.500 0 8" stroke="#22304f" stroke-width="1.700" fill="none" stroke-linecap="round"/><circle cx="54.300" cy="123.600" r="3" fill="#dfe7f2" stroke="#22304f" stroke-width="1.100"/><circle cx="54.300" cy="123.600" r="1.200" fill="#9fb4d8"/>
 <g class="ns-ar"><path d="M82.500 90.500q6.500 2 8 10l1.900 9.200q.3 3.900-3.500 4.500-3.500.3-4.700-3l-6-14z" fill="url(#nsSv)"/>
  <g class="ns-fr"><path d="M84.600 109.500q0-3.700 3.700-3.900 3.800 0 4.400 3.700l2 11.900q0 1.900-3.700 2.300-3.600.2-4.200-1.500z" fill="url(#nsSv)"/><path d="M87 119.900l7.600-1.200.5 2.700-7.700 1.200z" fill="#eafffb"/>
   <g class="ns-rest" fill="url(#nsSk)"><path d="M87.800 122.400l6.900-1.100q1.700 3 1.300 6.500-.5 3.900-3 4.700-2.900.3-4.300-3.300-1.200-3.600-.9-6.800z"/><path d="M91 127.500l.6 4M93.500 127l.2 4" stroke="#c98a63" stroke-width=".55" stroke-linecap="round" fill="none"/></g>
   <g class="ns-palm" fill="url(#nsSk)"><path d="M87.700 122.400l7-1.100q1.700 2.900 1.500 6.200-3.600 2.300-7.500.6-1.200-2.700-1-5.700z"/><rect x="88.300" y="126.300" width="2.300" height="7.600" rx="1.150" transform="rotate(7 89.400 127)"/><rect x="90.800" y="126.500" width="2.300" height="8.600" rx="1.150"/><rect x="93.200" y="126.200" width="2.300" height="8" rx="1.150" transform="rotate(-6 94.300 127)"/><rect x="95" y="125" width="2.100" height="6.500" rx="1.050" transform="rotate(-16 96 126)"/><rect x="85.700" y="122" width="2.400" height="6.600" rx="1.200" transform="rotate(38 87 123)"/></g></g></g>
 <g class="ns-head">
  <path d="M60 26.500C40.500 26.500 30 41 30 58.500c0 12-1 21.500 3.500 30Q43 99.500 60 99.500t26.500-11C91 80 90 70.500 90 58.500 90 41 79.500 26.500 60 26.500z" fill="url(#nsHj)"/>
  <path d="M36 47q5.500-14 19-16.700" stroke="#8fb0f2" stroke-width="2.600" opacity=".5" fill="none" stroke-linecap="round"/>
  <path d="M35 66q0 14 9.500 22.500M38.500 78q5 9.500 15 14M85 65q0 14-9 22.500M83.500 77q-4.500 8.500-13 12.500" stroke="#6f90d8" stroke-width="1" opacity=".5" fill="none" stroke-linecap="round"/>
  <path d="M60 38.500c-12.500 0-20 8.700-20 21.500 0 15 9 27 20 27s20-12 20-27c0-12.800-7.500-21.500-20-21.500z" fill="#16295a" opacity=".55"/>
  <path d="M60 40.500c-11.300 0-18.300 7.700-18.300 19.700C41.700 74 50 84.500 60 84.500S78.300 74 78.300 60.200C78.300 48.200 71.300 40.500 60 40.500z" fill="url(#nsSk)"/>
  <path d="M41.900 58c.8-11.500 8-17.500 18.100-17.500S77.300 46.500 78.100 58C73.500 49.500 68 47 60 47s-13.500 2.500-18.100 11z" fill="#22386f"/>
  <path d="M46.500 56.200q4-2.900 8.200-1.100M65.300 55.100q4.200-1.800 8.200 1.100" stroke="#4a2c1d" stroke-width="1.700" fill="none" stroke-linecap="round" class="ns-brow"/>
  <g class="ns-eyes"><path d="M46.300 63.800q4.300-5.400 9 .2-1 4.700-4.700 4.700t-4.300-4.900zM64.700 64q4.700-5.600 9-.2-.6 4.900-4.300 4.900T64.700 64z" fill="#fff"/><g class="ns-pup"><circle cx="51" cy="64.700" r="3.200" fill="url(#nsIr)"/><circle cx="69" cy="64.700" r="3.200" fill="url(#nsIr)"/><circle cx="51" cy="64.900" r="1.500" fill="#1a0f0a"/><circle cx="69" cy="64.900" r="1.500" fill="#1a0f0a"/><circle cx="52.200" cy="63.300" r="1.050" fill="#fff"/><circle cx="70.200" cy="63.300" r="1.050" fill="#fff"/><circle cx="49.900" cy="66.100" r=".5" fill="#fff" opacity=".8"/><circle cx="67.900" cy="66.100" r=".5" fill="#fff" opacity=".8"/></g><path d="M45 63.200l1.300.6q4.300-5.600 9 .2M75 63.200l-1.300.6q-4.300-5.600-9 .2" stroke="#2a1710" stroke-width="1.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g class="ns-joy" stroke="#2a1710" stroke-width="1.900" fill="none" stroke-linecap="round"><path d="M46.600 66q4.200-5 8.400 0M65 66q4.200-5 8.400 0"/></g>
  <g class="ns-diz" stroke="#2a1710" stroke-width="1.200" fill="none" stroke-linecap="round"><path d="M51 65q1-.9 1.500.2.300 1.700-1.700 1.800-2.500-.3-2.300-2.700.7-3 3.600-2.700 3 .7 2.600 3.900M69 65q1-.9 1.500.2.300 1.700-1.700 1.800-2.500-.3-2.300-2.700.7-3 3.600-2.700 3 .7 2.600 3.900"/></g>
  <path d="M60 65.500q-1.700 4.300-.3 5.200 1 .5 2 .1" stroke="#c98560" stroke-width="1.100" fill="none" stroke-linecap="round"/>
  <g class="ns-blush"><ellipse cx="47.200" cy="71.500" rx="3.700" ry="2.300" fill="#ee7f78" opacity=".38"/><ellipse cx="72.800" cy="71.500" rx="3.700" ry="2.300" fill="#ee7f78" opacity=".38"/></g>
  <path class="ns-mouth" d="M54.300 74.800q5.700 4.700 11.400 0" stroke="#a8473f" stroke-width="1.900" fill="none" stroke-linecap="round"/>
  <g class="ns-laugh"><path d="M53.600 73.800q6.400 1.900 12.800 0-.8 7-6.400 7t-6.400-7z" fill="#8e2f35"/><path d="M54.800 74.600q5.200 1.300 10.400 0l-.6 1.700q-4.600 1-9.200 0z" fill="#fff"/><path d="M57 79.700q3-1.700 6 0-1.300 1.100-3 1.100t-3-1.100z" fill="#f0827f"/></g>
 </g>
</g></svg>`;

let el = null, bub = null, st = { lang: 'ar', user: null, links: {}, shown: false, tip: -1, timers: [] }, raf = 0, aimX = 0, aimY = 0;
const L = () => T[st.lang] || T.en;
const later = (f, ms) => { const id = setTimeout(f, ms); st.timers.push(id); return id; };
const clearT = () => { st.timers.forEach(clearTimeout); st.timers = []; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function greetWord(){ let h = new Date().getUTCHours() + 4; h %= 24; return h >= 4 && h < 12 ? L().m : h >= 16 || h < 4 ? L().e : L().h; }
function build(){
  el = document.createElement('div'); el.id = 'nurse'; el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', st.lang === 'ar' ? 'نور، ممرضة آي لاب@هوم' : 'Noor, the iLab@home nurse');
  el.innerHTML = `<div class="ns-bub" role="status" aria-live="polite"></div><div class="ns-body">${SVG}</div>`;
  document.body.appendChild(el); bub = el.querySelector('.ns-bub');
  /* v42: at the bottom of the page Noor steps aside, so she never stands on the footer links (tablets, open Fold, laptops) */
  let ft = 0; addEventListener('scroll', () => { if (ft) return; ft = requestAnimationFrame(() => { ft = 0; if (!el) return;
    /* v69: the bubble no longer stays over the page while reading: it closes after ~1/3 screen of scrolling */
    if (bub && bub.classList.contains('on')) { if (bub._y == null) bub._y = scrollY; else if (Math.abs(scrollY - bub._y) > innerHeight / 3) { bub.classList.remove('on'); bub._y = null; } } else if (bub) bub._y = null;
    const f = document.querySelector('footer.site'); const away = !!(f && f.getBoundingClientRect().top < innerHeight - 30); place(); el.classList.toggle('away', away); if (away && bub) bub.classList.remove('on'); }); }, { passive: true });
  const tap = e => { if (e.target.closest('.ns-bub')) return; e.preventDefault(); if (bub.classList.contains('on')) { if (touchPart(e)) return; funny(); } else { jump(); say(true); } };
  el.querySelector('.ns-body').addEventListener('click', tap);
  el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); jump(); say(true); } });
  bub.addEventListener('click', e => { const x = e.target.closest('[data-nsx]'); if (x) { e.preventDefault(); if (!st.asked) askBye(); else hideBub(); return; }
    const by = e.target.closest('[data-nsb]'); if (by) { e.preventDefault(); if (by.dataset.nsb === 'yes') { bub.innerHTML = bubHtml(XL().g.where + ' 👀', guideChips()); hearts(5); } else { bub.innerHTML = bubHtml(XL().byeOk); hearts(10); wave(); later(hideBub, 1800); } return; } const m = e.target.closest('[data-nsm]'); if (m) { e.preventDefault(); tipNext(); return; } const g = e.target.closest('[data-nsg]'); if (g) { e.preventDefault(); if (g.dataset.nsg === 'where') { bub.innerHTML = bubHtml(XL().g.where + ' 👀', guideChips()); } else spot(g.dataset.nsg); return; } if (e.target.closest('a')) hideBub(); });
  addEventListener('resize', () => place(), { passive: true });
  addEventListener('pointermove', look, { passive: true }); if (!FINE) { addEventListener('pointerdown', look, { passive: true }); addEventListener('pointerup', () => { setTimeout(() => { if (el) { el.style.setProperty('--hx', 0); el.style.setProperty('--hy', 0); } }, 1600); }, { passive: true }); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearT(); });
}
function look(e){ if (!el || !el.classList.contains('in') || RM) return; aimX = e.clientX; aimY = e.clientY; if (raf) return;
  raf = requestAnimationFrame(() => { raf = 0; const r = el.getBoundingClientRect(); const dx = aimX - (r.left + r.width / 2), dy = aimY - (r.top + r.height * .3); const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, 520 / d); const hx = Math.max(-1, Math.min(1, dx / 260)) * k, hy = Math.max(-1, Math.min(1, dy / 260)) * k;
    el.style.setProperty('--hx', hx.toFixed(3)); el.style.setProperty('--hy', hy.toFixed(3));
    if (d < 150 && !el._waved) { el._waved = true; wave(); later(() => { el._waved = false; }, 6000); } }); }
/* v69: restart the CSS animation on the next frames instead of reading offsetWidth (that forced a full page layout on every blink) */
function cls(c, ms){ if (!el || RM) return; el.classList.remove(c); requestAnimationFrame(() => requestAnimationFrame(() => { if (!el) return; el.classList.add(c); later(() => el && el.classList.remove(c), ms); })); }
const wave = () => cls('wave', 2300), jump = () => cls('jump', 650), blink = () => { cls('blink', 160); later(blink, 3200 + Math.random() * 3000); };
function bubHtml(inner, chips){ return `<button class="ns-x" data-nsx aria-label="${L().close}">×</button><div class="ns-t">${inner}</div>${chips ? `<div class="ns-chips">${chips}</div>` : ''}`; }
function say(full){ st.asked = false;
  const l = L(), k = st.links; const name = st.user && st.user.full_name ? esc(st.user.full_name.split(' ')[0]) : '';
  const wel = pick(XL().wel).replace('{n}', name ? (st.lang === 'ar' ? 'يا ' + name + ' ' : name + ' ') : '');
  const head = `<b>${st.lang === 'ar' ? 'السلام عليكم 👋 ' : 'Peace be upon you 👋 '}${greetWord()}${name ? (st.lang === 'ar' ? ' يا ' : ', ') + name : ''}!</b> ${wel}<br>${l.me} ${l.ask}`;
  const small = !FINE || innerWidth < 900;
  const chips = `<a href="#/${k.book}">${l.book}</a><a href="#/${k.kit}">${l.kit}</a><a href="#/${k.doc}">${l.doc}</a>${small ? '' : `<a href="#/new">${l.news}</a>`}<button data-nsm>${l.more}</button><button data-nsg="where">${XL().g.where} 👀</button>`;
  bub.innerHTML = bubHtml(head, full ? chips : ''); hearts(); bub.classList.add('on'); wave();
}
function tipNext(){ const l = L(); st.tip = (st.tip + 1) % l.tips.length; bub.innerHTML = bubHtml(`<span class="ns-tip">💡</span> ${l.tips[st.tip]}`, `<button data-nsm>${l.more}</button><a href="#/${st.links.book}">${l.book}</a>`); bub.classList.add('on'); }
function hideBub(){ if (bub) bub.classList.remove('on'); if (!FINE || innerWidth < 900) leave(); }
function leave(){ if (!el) return; clearT(); later(peekShow, 1600); el.classList.remove('in'); el.classList.add('walk', 'out'); later(() => { if (el) { el.classList.remove('walk'); el.style.display = 'none'; } }, 1500); try { sessionStorage.setItem('lah_noor', 'bye'); } catch(e) {} }
function place(){ if (!el) return; const tab = document.querySelector('.tabbar'); const cart = document.querySelector('.cart-bar');
  const vis = x => { if (!x) return 0; const r = x.getBoundingClientRect(); return r.height > 0 && r.top < innerHeight && getComputedStyle(x).display !== 'none' ? r.height : 0; };
  /* v58: stand just above whatever is lowest on screen: the tab bar or the cart bar (measured where they really are) */
  let b = 14; const top = x => innerHeight - x.getBoundingClientRect().top;
  if (vis(tab)) b = Math.max(b, top(tab) + 10); if (vis(cart)) b = Math.max(b, top(cart) + 10);
  const nb = `calc(${Math.round(b)}px + env(safe-area-inset-bottom, 0px))`; if (el._b !== nb) { el._b = nb; el.style.bottom = nb; }
  // v34: in the app on a computer, stand beside the side bar, never on top of its account block
  const nav = document.querySelector('.side-nav'); const nr = nav && getComputedStyle(nav).display !== 'none' ? nav.getBoundingClientRect() : null;
  const ns = nr && nr.width > 0 ? `${Math.round(nr.width) + 18}px` : ''; if (el._s !== ns) { el._s = ns; el.style.insetInlineStart = ns; el.classList.toggle('beside', !!ns); } }

window.LAHMascot = {
  /* o: { lang, user, links:{book,kit,doc} } */
  show(o){
    st.lang = o.lang === 'en' ? 'en' : 'ar'; st.user = o.user || null; st.links = o.links || { book: 'tests', kit: 'tests?c=selfkit', doc: 'consult' };
    let bye = null; try { bye = sessionStorage.getItem('lah_noor'); } catch(e) {}
    const small = !FINE || innerWidth < 900;
    if (bye === 'bye' && small) { this.hide(); peekShow(); return; }
    peekHide();
    if (!el) build(); clearT(); el.style.display = ''; el.classList.toggle('rtl', st.lang === 'ar'); place();
    if (el.classList.contains('in')) { if (bub.classList.contains('on')) say(true); return; }
    el.classList.remove('out', 'in'); bub.classList.remove('on');
    const first = bye !== 'seen';
    try { if (!bye) sessionStorage.setItem('lah_noor', 'seen'); } catch(e) {}
    if (RM) { el.classList.add('in'); if (first) say(true); return; }
    // v34: Noor never stands on top of the home banner: she walks in once the banner has scrolled out from under her
    const clear = () => { const h = document.querySelector('.h3'); if (!h || !h.isConnected) return true; return h.getBoundingClientRect().bottom < innerHeight - (small ? 250 : 300); };
    const enter = () => { if (!el || el.style.display === 'none') return;
      el.classList.add('walk', 'in'); later(() => { el.classList.remove('walk'); if (first) say(true); else wave(); blink(); }, 1450); later(idle, 20000);
      if (first) later(() => { if (el && bub && bub.classList.contains('on') && !el.matches(':hover')) { askBye(); later(() => { if (bub && bub.classList.contains('on') && el && !el.matches(':hover')) { if (small) hideBub(); else bub.classList.remove('on'); } }, 9000); } }, small ? 9000 : 14000); };
    if (st.wait) { removeEventListener('scroll', st.wait); st.wait = null; }
    if (clear()) later(enter, first ? 1600 : 500);
    else { st.wait = () => { if (!el || el.style.display === 'none') { removeEventListener('scroll', st.wait); st.wait = null; return; } if (clear()) { removeEventListener('scroll', st.wait); st.wait = null; later(enter, 250); } }; addEventListener('scroll', st.wait, { passive: true }); }
  },
  hide(){ peekHide(); clearT(); if (st.wait) { removeEventListener('scroll', st.wait); st.wait = null; } if (el) { el.classList.remove('in', 'walk'); el.style.display = 'none'; if (bub) bub.classList.remove('on'); } },
  cheer(){ if (!el || el.style.display === 'none' || !el.classList.contains('in')) return; jump(); bub.innerHTML = bubHtml(L().cheer, `<a href="#/${st.links.cart || 'app/cart'}">🛒</a>`); bub.classList.add('on'); later(() => bub && bub.classList.remove('on'), 3200); },
  place
};
})();
