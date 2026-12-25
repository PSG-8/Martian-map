/*⁠‌‌​​​​‌​‌​‌​‌​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​​‌​‌​​‌‌​​​‌‌​​​​‌​‌‌​​​‌​​‌​​​​​​​‌‌​‌​​​​‌‌​‌‌‌‌​‌‌​‌‌​‌​‌‌​​‌​‌​​‌​​​​​‌‌​​​​‌​‌​‌‌​‌‌‌​​‌​​​​​​‌​​​​‌​​‌‌​‌​​‌​‌‌​‌‌​​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​​​‌​‌‌​​​‌​​​‌​​​​​​‌​​​​​‌​‌‌​‌‌​​​​‌​​​​​​‌​​‌‌​‌​‌‌‌​‌​‌​‌‌‌​​‌‌​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌‌​​​‌‌​​​​‌​‌‌​‌‌​‌​‌‌​‌​​‌​​‌​​​​​‌‌​​​​‌​‌​‌‌​‌‌‌​​‌​​​​​​‌​​​​​‌​‌‌​‌‌​​​‌‌​‌‌​​​​‌​​​​​​‌‌‌​​‌​​‌‌​‌​​‌​‌‌​​‌‌‌​‌‌​‌​​​​‌‌‌​‌​​​‌‌‌​​‌‌​​‌​​​​​​‌‌‌​​‌​​‌‌​​‌​‌​‌‌‌​​‌‌​‌‌​​‌​‌​‌‌‌​​‌​​‌‌‌​‌‌​​‌‌​​‌​‌​‌‌​​‌​​⁣*//* painted Noor on the company site: she introduces the company, gives tips and answers taps (WebGL, one picture per pose) */
(function () {
'use strict';
/* one painted picture that moves: joints bend the picture softly (WebGL), eyes blink, poses change with a small hop */
function Puppet(cv, o) {
  var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) return null;
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D I,F;uniform vec2 S;uniform vec4 P[5],A[5];uniform vec2 R[5];uniform vec4 E,X;uniform float C,O,B,G;' +
    'float seg(vec2 q,vec2 a,vec2 b){vec2 d=b-a;float h=clamp(dot(q-a,d)/max(dot(d,d),1.),0.,1.);return length(q-a-d*h);}' +
    'void main(){vec2 q=v*S;q.y+=B*smoothstep(S.y*.72,S.y*.2,q.y);' +
    'for(int i=0;i<5;i++){if(R[i].y>0.){float w=1.-smoothstep(R[i].x,R[i].y,seg(q,A[i].xy,A[i].zw));vec2 d=q-P[i].xy;w*=smoothstep(0.,R[i].x*1.1,length(d));float a=-P[i].z*w,c=cos(a),s=sin(a);d=vec2(c*d.x-s*d.y,s*d.x+c*d.y)/(1.+P[i].w*w);q=P[i].xy+d;}}' +
    'float l=0.;if(C>0.){for(int k=0;k<2;k++){vec2 e=k==0?E.xy:E.zw;vec2 d=q-e;d.x/=1.5;float r=length(d);const float T=7.4;if(r<T){float m=mix(abs(d.y)/T,1.,C);float yy=sqrt(max(T*T-d.x*d.x,0.));q.y=e.y+mix(d.y,yy,C*smoothstep(T,T*.6,r)*1.);l=max(l,C*smoothstep(1.5,.5,abs(d.y-2.+d.x*d.x*.035))*smoothstep(7.,5.,abs(d.x)));}}}' +
    'vec4 c=texture2D(I,q/S);c.rgb=mix(c.rgb,vec3(.16,.10,.09)*c.a,l*.9);' +
    'if(X.z>0.){vec2 f=(q-X.xy)/X.zw*.5+.5;if(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.){vec4 t=texture2D(F,f);c.rgb=c.rgb*(1.-t.a*.92)+t.rgb;}float g=exp(-dot(q-vec2(X.x,54.*S.y/1024.),q-vec2(X.x,54.*S.y/1024.))/900.);c+=vec4(.1,.9,.8,.5)*g*G*(1.-c.a*.5);}' +
    'gl_FragColor=c*O;}';
  var sh = function (t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('puppet', gl.getProgramInfoLog(pr)); return null; } gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var lc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lc); gl.vertexAttribPointer(lc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  var U = {}; 'I F S P A R E X C O B G'.split(' ').forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
  var tex = function (src) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); return t; };
  gl.activeTexture(gl.TEXTURE1); var ft = o.face ? tex(o.face.canvas) : null; gl.activeTexture(gl.TEXTURE0); gl.uniform1i(U.I, 0); gl.uniform1i(U.F, 1); gl.uniform2f(U.S, o.w, o.h); gl.uniform4fv(U.X, o.face ? o.face.box : [0, 0, 0, 0]);
  var T = [], cur = 0, old = -1, sw = -9, act = {}, hx = 0, hy = 0, tx = 0, ty = 0, nb = 2, bl = -9, hold = 0, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  Promise.all(o.src.map(function (s) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.src = s; }); })).then(function (a) { gl.activeTexture(gl.TEXTURE0); T = a.map(tex); requestAnimationFrame(draw); if (o.ready) o.ready(); });
  function fig(k, t, al) { var p = o.poses[k], P = new Float32Array(20), A = new Float32Array(20), R = new Float32Array(10);
    p.j.forEach(function (j, i) { var m = RM ? [0, 0] : j.f(t, act, hx, hy); P.set([j.p[0], j.p[1], m[0], m[1]], i * 4); A.set(j.a, i * 4); R.set(j.r, i * 2); });
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T[k]); gl.uniform4fv(U.P, P); gl.uniform4fv(U.A, A); gl.uniform2fv(U.R, R); gl.uniform4fv(U.E, p.e || [0, 0, 0, 0]);
    var c = window.__blink && p.e ? window.__blink : p.e ? Math.max(0, 1 - Math.abs(t - bl - .09) / .085) : 0; gl.uniform1f(U.C, Math.min(1, c * 1.4)); gl.uniform1f(U.O, al); gl.uniform1f(U.B, RM ? 0 : Math.sin(t * 1.9) * o.h * .0022); gl.uniform1f(U.G, .35 + .35 * Math.sin(t * 3)); gl.drawArrays(gl.TRIANGLES, 0, 3); if (p.over) fig(p.over, t, al); }
  function draw(n) { requestAnimationFrame(draw); if (document.hidden) return; var t = n / 1000, r = cv.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return; var d = Math.min(devicePixelRatio || 1, 2), W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
    hx += (tx - hx) * .07; hy += (ty - hy) * .07; if (t > nb) { bl = t; nb = t + 2.4 + Math.random() * 3; }
    if (o.face) { o.face.draw(t, hx, hy); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ft); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.face.canvas); }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); var x = Math.min(1, (t - sw) / .16); if (x < 1 && old >= 0) { fig(old, t, 1 - x * x); fig(cur, t, x); } else fig(cur, t, 1); }
  return { pose: function (k) { if (k !== cur) { old = cur; cur = k; sw = performance.now() / 1000; } act.t = performance.now() / 1000; if (!RM) { cv.classList.remove('hop'); void cv.offsetWidth; cv.classList.add('hop'); } }, act: act,
    look: function (x, y) { var r = cv.getBoundingClientRect(), dx = (x - r.left - r.width / 2) / 220, dy = (y - r.top - r.height * .15) / 260; tx = Math.max(-1, Math.min(1, dx)); ty = Math.max(-1, Math.min(1, dy)); }, rest: function () { tx = ty = 0; } };
}
var NOOR_POSES = (function () { var S = Math.sin, hd = function (x) { x -= 216; return { p: [x, 165], a: [x, 86, x, 108], r: [62, 98], f: function (t, a, hx, hy) { var q = t - (a.nod || -9), n = q > 0 && q < 1.8 ? S(q * 7) * (1 - q / 1.8) : 0; return [hx * .085 + S(t * .8) * .022 + n * .07, hy * -.012 + Math.abs(n) * .012]; } }; };
  var X = function (x) { return x - 216; }, e = function (a, b, c, d) { return [X(a), b, X(c), d]; };
  return [
    { e: e(423, 98.5, 455.5, 100.5), j: [hd(438), { p: [X(312), 446], a: [X(300), 528, X(322), 528], r: [48, 60], f: function (t) { return [S(t * 1.5) * .02, 0]; } }] },
    { over: 4, e: e(403, 101.5, 437, 102.5), j: [hd(418)] },
    { e: e(394, 103, 427, 104.5), j: [hd(410), { p: [X(407), 233], a: [X(385), 232, X(430), 232], r: [44, 78], f: function (t) { var b = Math.pow(Math.abs(S(t * 3.1)), 8); return [0, .015 + b * .075]; } }] },
    { e: e(347, 101.5, 380, 105.5), j: [hd(363), { p: [X(474), 306], a: [X(530), 268, X(610), 236], r: [40, 66], f: function (t) { return [S(t * 3) * .055, 0]; } }] },
    /* the waving forearm is its own layer over pose 1 */
    { j: [{ p: [X(303), 294], a: [X(300), 250, X(312), 132], r: [90, 160], f: function (t, a) { var k = Math.max(0, 1 - (t - (a.t || 0)) / 3.2); return [-.035 + S(t * 9) * .12 * Math.min(1, k * 3) + S(t * 1.6) * .02, 0]; } }] }]; })();

  /* pose: 0 = sample box, 1 = wave, 2 = heart hands, 3 = pointing */
  var SAY = [[1, 0], [1, 3], [3, 2], [2, 1], [0, 3], [3, 0], [2, 1], [3, 2], [1, 2]];
  var ASK = [
    { b: ['من نحن؟', 'Who are you?'], p: [1, 2], a: ['مشروع طلابي من إبراء يوصّل الفحص المخبري إلى البيت. نحن في مرحلة التجربة، ونكبر خطوة خطوة 🤍', 'A student project from Ibra that brings lab tests home. We are in the pilot stage and growing step by step 🤍'] },
    { b: ['كيف نشتغل؟', 'How does it work?'], p: [3, 0], a: ['تحجز من جوالك، نجيك البيت، عينتك تروح المختبر باردة، والنتيجة توصلك بشرح واضح 📱', 'You book on your phone, we come to your home, your sample travels cold to the lab, and the result comes back clearly explained 📱'] },
    { b: ['عينتي في أمان؟', 'Is my sample safe?'], p: [0, 2], a: ['إيه! صندوق مبرّد من ٢ إلى ٨ درجات، ورمز على كل أنبوب، وكل تسليم مسجّل 🧊', 'Yes! A cold box at 2–8 °C, a code on every tube, and every handover recorded 🧊'] },
    { b: ['عطيني نصيحة', 'Give me a tip'], p: [2, 1, 3], tip: 1 }];
  var TIPS = [['اشرب ماي قبل سحب الدم، يسهّل السحب 💧', 'Drink water before a blood test, it makes the draw easier 💧'], ['السكر الصائم يحتاج صيام ٨ إلى ١٢ ساعة، والماي مسموح ⏰', 'A fasting sugar test needs 8–12 hours without food. Water is fine ⏰'], ['خبّر الممرضة عن أدويتك قبل الفحص، بعضها يأثر على النتيجة 💊', 'Tell the nurse about your medicines before the test, some affect the result 💊'], ['البس كُمّ واسع يوم السحب، أريح لك 👕', 'Wear a loose sleeve on test day, it is more comfortable 👕'], ['نام زين الليلة قبل الفحص 😴', 'Sleep well the night before your test 😴']];
  window.NOOR = function (nb) {
    var box = nb.querySelector('.nb-noor'), cv = box && box.querySelector('canvas'); if (!cv) return null;
    var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, i = 0, tp = -1, k = 0, tm = 0, en = function () { return document.documentElement.getAttribute('data-l') === 'en' ? 1 : 0; };
    var P = null; try { P = Puppet(cv, { w: 432, h: 864, src: [0, 1, 2, 3, 4].map(function (n) { return 'assets/img/noor-' + n + '.webp'; }), poses: NOOR_POSES, ready: function () { box.classList.add('ok'); } }); } catch (e) {} if (!P) return null;
    function hearts(n) { if (RM) return; for (var j = 0; j < n; j++) { var h = document.createElement('span'); h.className = 'nn-h'; h.textContent = ['🤍', '💙', '💚', '🩷'][j % 4]; h.style.left = (36 + Math.random() * 28) + '%'; h.style.setProperty('--x', (Math.random() * 120 - 60) + 'px'); h.style.animationDelay = j * 90 + 'ms'; box.appendChild(h); setTimeout(function (x) { x.remove(); }, 1800 + j * 90, h); } }
    function move(c) { if (RM) return; box.classList.remove('m-sway', 'm-lean', 'm-step', 'm-spin'); void box.offsetWidth; box.classList.add(c); }
    function pose(n) { P.pose(n); P.act.nod = performance.now() / 1000; move(['m-lean', 'm-sway', 'm-sway', 'm-step'][n]); if (n === 2) hearts(6); }
    function run(list) { clearTimeout(tm); pose(list[0]); var j = 1; (function nx() { if (j < list.length) tm = setTimeout(function () { if (!document.hidden) pose(list[j]); j++; nx(); }, 3300); })(); }
    function talk(a) { var on = nb.querySelector('.nb-slide.on .nb-say'); if (!on) return; on.querySelectorAll('.nn-a').forEach(function (x) { x.remove(); }); on.classList.add('ans'); var s = document.createElement('span'); s.className = 'nn-a'; s.textContent = a[en()]; on.appendChild(s); }
    var row = document.createElement('div'); row.className = 'nn-ask'; ASK.forEach(function (q) { var b = document.createElement('button'); b.type = 'button'; ['ar', 'en'].forEach(function (l, n) { var s = document.createElement('span'); s.className = l; s.textContent = q.b[n]; b.appendChild(s); });
      b.addEventListener('click', function () { nb.dispatchEvent(new Event('noor-hold')); if (q.tip) { tp = (tp + 1) % TIPS.length; talk(TIPS[tp]); } else talk(q.a); run(q.p); }); row.appendChild(b); }); nb.querySelector('.nb-ctl').before(row);
    cv.addEventListener('click', function () { nb.dispatchEvent(new Event('noor-hold')); k++; if (k % 3 === 0) { move('m-spin'); hearts(8); } tp = (tp + 1) % TIPS.length; talk(TIPS[tp]); run([[1, 2, 3, 0][k % 4]]); });
    addEventListener('pointermove', function (e) { P.look(e.clientX, e.clientY); }, { passive: true }); addEventListener('pointerup', function () { setTimeout(P.rest, 1500); }, { passive: true });
    return function (n) { i = n; nb.querySelectorAll('.nn-a').forEach(function (x) { x.remove(); }); nb.querySelectorAll('.nb-say.ans').forEach(function (x) { x.classList.remove('ans'); }); run(SAY[i % SAY.length]); };
  };
})();
