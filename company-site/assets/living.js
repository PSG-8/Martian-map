/*⁠‌‌​​​​‌​‌​‌​‌​​‌​​‌​​​​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​​​​​​‌‌​‌​​‌​‌​​‌‌​​​‌‌​​​​‌​‌‌​​​‌​​‌​​​​​​​‌‌​‌​​​​‌‌​‌‌‌‌​‌‌​‌‌​‌​‌‌​​‌​‌​​‌​​​​​‌‌​​​​‌​‌​‌‌​‌‌‌​​‌​​​​​​‌​​​​‌​​‌‌​‌​​‌​‌‌​‌‌​​​‌‌​​​​‌​‌‌‌​​‌​​‌‌​​​​‌​‌‌​​​‌​​​‌​​​​​​‌​​​​​‌​‌‌​‌‌​​​​‌​​​​​​‌​​‌‌​‌​‌‌‌​‌​‌​‌‌‌​​‌‌​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌‌​​​‌‌​​​​‌​‌‌​‌‌​‌​‌‌​‌​​‌​​‌​​​​​‌‌​​​​‌​‌​‌‌​‌‌‌​​‌​​​​​​‌​​​​​‌​‌‌​‌‌​​​‌‌​‌‌​​​​‌​​​​​​‌‌‌​​‌​​‌‌​‌​​‌​‌‌​​‌‌‌​‌‌​‌​​​​‌‌‌​‌​​​‌‌‌​​‌‌​​‌​​​​​​‌‌‌​​‌​​‌‌​​‌​‌​‌‌‌​​‌‌​‌‌​​‌​‌​‌‌‌​​‌​​‌‌‌​‌‌​​‌‌​​‌​‌​‌‌​​‌​​⁣*//* iLab@home living pictures: a painted picture + a depth map, drawn with WebGL so it moves with the finger, the mouse and the phone's tilt,
   with small scene effects (steam, swaying palms, lamp glow, drip, heart line) and people who nod, blink and wave. The plain picture stays underneath as the fallback. */
(function () {
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D I,Z;uniform vec2 S,P,M,R;uniform float A,T;uniform vec4 F[6],J[6],K[6],E[4],B;uniform vec3 C;uniform sampler2D V;uniform float W;' +
    'float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'void main(){vec2 u=(v-.5)*S/1.045+P;vec2 q=u;' +
    'for(int i=0;i<4;i++){float d=texture2D(Z,q).r;q=u-M*(d-.45);}' +
    'vec2 a=vec2(A,1.);for(int i=0;i<6;i++){if(F[i].z==2.){vec2 e=(q-F[i].xy)*a;float g=1.-smoothstep(.35,1.,length(e)/F[i].w);q.x+=g*.0042*sin(T*1.25+q.y*9.+F[i].x*20.)*(1.+.5*sin(T*.43));q.y+=g*.0016*sin(T*1.7+q.x*14.);}}' +
    /* people: heads and hands turn softly round a joint, eyes close for a blink */
    'for(int i=0;i<6;i++){if(J[i].z>0.){vec2 e=(q-J[i].xy)*a;float g=1.-smoothstep(.5,1.,length(e)/J[i].z);if(g>0.){vec2 d=(q-K[i].xy)*a;float t=-J[i].w*g,c0=cos(t),s0=sin(t);q=K[i].xy+vec2(c0*d.x-s0*d.y,s0*d.x+c0*d.y)/a-K[i].zw*g;}}}' +
    'float ld=0.;for(int i=0;i<4;i++){if(E[i].w>0.){vec2 e=(q-E[i].xy)*a/E[i].z;e.x/=1.6;if(abs(e.x)<1.){float yy=sqrt(1.-e.x*e.x),lid=mix(-yy,.5*yy,E[i].w);if(e.y>-yy&&e.y<lid){q.y=E[i].y+(1.2-(e.y+yy)*.12)*E[i].z;q.x=E[i].x+e.x*1.2*E[i].z/a.x;}ld=max(ld,smoothstep(0.,.25,E[i].w)*smoothstep(.17,.05,abs(e.y-lid))*smoothstep(1.,.7,abs(e.x)));}}}' +
    'float rp=length((v-C.xy)*vec2(R.x/R.y,1.));float w=C.z*.9;if(C.z<1.6){float k=exp(-60.*(rp-w)*(rp-w)*12.)*(1.6-C.z);q+=normalize(v-C.xy+1e-4)*k*.006;}' +
    'vec3 c=texture2D(I,q).rgb;c=mix(c,vec3(.17,.1,.08),ld*.85);if(W>0.){vec2 b=(q-B.xy)/(B.zw-B.xy);vec2 m=smoothstep(vec2(0.),vec2(.05),b)*smoothstep(vec2(1.),vec2(.93),b);float k=m.x*m.y*W;if(k>0.)c=mix(c,texture2D(V,b).rgb,k);}' +
    'for(int i=0;i<6;i++){vec4 f=F[i];vec2 e=(q-f.xy)*a;if(f.z==1.){float y=-e.y/f.w;if(y>0.&&y<1.){float x=e.x/f.w+(n(vec2(y*3.-T*.55,f.x*9.))-.5)*.6*y;float s=exp(-x*x*(70.-52.*y))*n(vec2(x*6.,y*5.-T*.9)+f.x*7.)*smoothstep(0.,.12,y)*(1.-y);c+=s*.55*vec3(1.,.97,.92);}}' +
    'else if(f.z==3.){float g=exp(-dot(e,e)/(f.w*f.w)*3.);c+=g*vec3(.34,.21,.08)*(.35+.4*n(vec2(T*2.3,f.x*5.))+.15*sin(T*.9));}' +
    'else if(f.z==4.){float y=fract(T*.75);vec2 b=vec2(e.x,e.y-y*y*f.w);c+=vec3(.75,.85,1.)*exp(-dot(b,b)*90000.)*(1.-y*y);}' +
    'else if(f.z==5.){vec2 b=e/f.w;if(abs(b.x)<1.&&abs(b.y)<.6){float x=b.x*2.2,s=fract(x)-.5;float k=.3*exp(-900.*s*s)-.13*exp(-500.*(s-.05)*(s-.05))+.07*exp(-90.*(s-.2)*(s-.2));float l=smoothstep(.055,.0,abs(b.y+k*1.2));float t=fract((b.x+1.)*.5-T*.33);c+=vec3(.2,1.,.75)*l*pow(t,2.5);}}}' +
    'vec2 g=v*vec2(R.x/R.y,1.)*7.;for(int k=0;k<2;k++){vec2 o=g*(1.+float(k)*.6)+vec2(T*.09,-T*.13)+M*30.;vec2 i=floor(o);vec2 j=fract(o)-vec2(h(i),h(i+7.))*.8-.1;float z=h(i+3.);c+=vec3(1.,.93,.8)*step(.62,z)*exp(-dot(j,j)*2600.)*(.35+.35*sin(T*1.4+z*40.));}' +
    'gl_FragColor=vec4(c,1.);}';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* the door scene, built from layers of our own painting: the boy waves, the nurse takes a few steps. o: {plate, sheet, flip} */
  var SP = { body: [0, 0, 185, 400, 423, 157], front: [188, 0, 84, 188, 419, 512], rear: [275, 0, 79, 170, 498, 512], arm: [357, 0, 51, 118, 391, 335], fore: [411, 0, 37, 86, 180, 386], hand: [451, 0, 28, 81, 0, 0] };
  function Rig(a, b, flip) {
    var c = document.createElement('canvas'); c.width = c.height = 768; var g = c.getContext('2d'), t0 = 0, wv = -9, was = '', ez = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    function put(n, x, y) { var s = SP[n], sx = flip ? b.naturalWidth - s[0] - s[2] : s[0]; g.save(); g.translate(x, y); if (flip) { g.translate(s[2], 0); g.scale(-1, 1); } g.drawImage(b, sx, s[1], s[2], s[3], 0, 0, s[2], s[3]); g.restore(); }
    function part(n, px, py, ang, dx, dy) { g.save(); g.translate(px + dx, py + dy); g.rotate(ang); put(n, SP[n][4] - px, SP[n][5] - py); g.restore(); }
    c.wave = function () { wv = -1; };
    c.tick = function (t) { if (window.__rigT) { t = window.__rigT; t0 = .001; if (t < 1.4) wv = -9; else if (wv < 0) wv = 1.4; } if (!t0) t0 = t; var T = (t - t0) % 13, S1 = Math.sin; if (wv === -1) wv = t; if (T > 1.4 && T < 1.6 && t - wv > 4) wv = t;
      var u = t - wv, w = ez(u / .55) * (1 - ez((u - 2.9) / .6)), k = T < 6 ? ez((T - .6) / 2.6) : 1 - ez((T - 8.6) / 3.2), st = k * 2, key = w.toFixed(3) + k.toFixed(3) + (w > 0 ? u.toFixed(2) : ''); if (key === was) return false; was = key;
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(a, 0, 0, 768, 768); if (flip) g.setTransform(-1, 0, 0, 1, 768, 0);
      var tw = st < 1 ? S1(st * Math.PI / 2) : Math.cos((st - 1) * Math.PI / 2), dx = -26 * k, dy = -Math.abs(S1(st * Math.PI)) * 3.2;
      /* the boy: forearm swings up at the elbow and the open hand waves */
      var A = w * 2.75, o = ez((w - .34) / .1);
      if (o < 1) { g.globalAlpha = 1 - o; part('fore', 195, 398, A, 0, 0); } if (o > 0) { g.globalAlpha = o; g.save(); g.translate(195, 402); g.rotate(A - Math.PI + S1(u * 8.5) * .22 * w); g.scale(1.02, 1.02); put('hand', -11, -70); g.restore(); } g.globalAlpha = 1;
      /* the nurse: planted leg goes back as she moves on, the other one comes through */
      part('rear', 520, 536, tw * .42, dx, dy); part('front', 474, 536, -tw * .17, dx, dy); g.save(); g.translate(480 + dx, 540 + dy); g.rotate(S1(st * Math.PI) * -.012); g.translate(-480, -540); put('body', SP.body[4], SP.body[5]); part('arm', 438, 345, -tw * .16 + .02 * S1(st * 3), 0, 0); g.restore(); return true; };
    return c; }
  function Living(root, canvas) {
    var gl = null; try { gl = !RM && canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); } catch (e) {} if (!gl) return null;
    var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('living off', gl.getProgramInfoLog(pr)); return null; } gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p');
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['I', 'Z', 'S', 'P', 'M', 'R', 'A', 'T', 'F', 'C', 'J', 'K', 'E', 'B', 'V', 'W'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var tex = function (k) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); return t; };
    tex(0); tex(1); tex(2); gl.uniform1i(U.I, 0); gl.uniform1i(U.Z, 1); gl.uniform1i(U.V, 2);
    var cur = null, tok = 0, raf = 0, seen = true, dead = false, mx = 0, my = 0, tx = 0, ty = 0, last = 0, click = [0, 0, -9], t0 = performance.now(), small = matchMedia('(max-width:760px)').matches, frame = 0, touched = -9, scr = -999, wait = 0, prev = 0, sum = 0, cnt = 0, q = 1;
    if (getComputedStyle(root).position === 'static') root.style.position = 'relative';
    var JA = new Float32Array(24), KA = new Float32Array(24), EA = new Float32Array(16), poke = [0, 0, 0, 0, 0, 0].map(function () { return -9; }), blinkAt = 2, blinkT = -9, vid = null, vf = 0, vk = 0, rig = null;
    var S = [1, 1], P = [.5, .5];
    function fit() { if (!cur) return; var r = canvas.getBoundingClientRect(); if (!r.width) return; var d = Math.min(window.devicePixelRatio || 1, 2), k = Math.min(1, (small ? 780 : 1440) / (r.width * d)) * q; var W = Math.round(r.width * d * k), H = Math.round(r.height * d * k);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
      var ia = cur.im.naturalWidth / cur.im.naturalHeight, ca = W / H; S = ca > ia ? [1, ia / ca] : [ca / ia, 1]; var o = cur.pos || [.5, .5]; P = [S[0] / 2 + (1 - S[0]) * o[0], S[1] / 2 + (1 - S[1]) * o[1]];
      gl.uniform1f(U.A, ia); gl.uniform2f(U.S, S[0], S[1]); gl.uniform2f(U.P, P[0], P[1]); gl.uniform2f(U.R, W, H); }
    var first = 0, early = 0;
    function draw(now) { raf = 0; if (dead || !cur || !seen || document.hidden) return;
      if (now - scr < 180) { prev = 0; if (!wait) wait = setTimeout(function () { wait = 0; go(); }, 200); return; }
      raf = requestAnimationFrame(draw);
      /* a slow device: draw fewer pixels first, then fall back to the plain picture */
      if (prev) { /* no graphics card at all: give up early (12 frames, after the page has settled) */ if (++first > 6 && first <= 18) { early += now - prev; if (first === 18 && early / 12 > 85) { canvas.classList.remove('lv-on'); kill(); return; } }
        sum += now - prev; if (++cnt === 40) { if (sum / cnt > 40) { if (q > .5) { q = q > .8 ? .7 : .5; fit(); } else { canvas.classList.remove('lv-on'); kill(); return; } } sum = cnt = 0; } } prev = now; if (small && (frame++ & 1)) return; var t = (now - t0) / 1000;
      var idle = now / 1000 - touched > 2.5; if (idle) { tx = Math.sin(t * .42) * .75; ty = Math.sin(t * .31 + 1) * .45; } mx += (tx - mx) * (small ? .09 : .05); my += (ty - my) * (small ? .09 : .05);
      gl.uniform2f(U.M, mx * .021 * Math.min(1, S[0] * 1.3), my * .014); gl.uniform1f(U.T, t % 600); people(t, now);
      if (vid && vid.readyState >= 2 && !vid.error) { if (vid.paused) vid.play().catch(function () {}); gl.activeTexture(gl.TEXTURE2); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, vid); if (vid.currentTime > 0) vf = Math.min(1, vf + .06); } catch (e) { vid = null; vf = 0; } } if (rig) { if (rig.tick(t)) { gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, rig); } vf = 1; } gl.uniform1f(U.W, vid || rig ? vf : 0); gl.uniform3f(U.C, click[0], click[1], now / 1000 - click[2]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function go() { if (!raf && !dead) raf = requestAnimationFrame(draw); }
    function load(u) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = u; }); }
    /* a person: [cx, cy, r, pivotX, pivotY, amount, kind]  kind 0 = head (nod and turn), 1 = writing hand, 2 = working hands */
    function people(t, now) { var p = cur.who || [], S1 = Math.sin; if (t > blinkAt) { blinkT = t; blinkAt = t + 2.6 + Math.random() * 3; }
      JA.fill(0); KA.fill(0); EA.fill(0);
      p.slice(0, 6).forEach(function (x, i) { var a = x[5], f = x[7] || 1, k = Math.max(0, 1 - (now / 1000 - poke[i]) / 1.6), u = t * .55 + i * 2.1, ang = 0, dx = 0, dy = 0;
        if (!x[6]) { var n = Math.pow(Math.max(0, S1(u)), 6); ang = a * (S1(t * .7 + i * 1.9) * .45 + n * S1(t * 5) * .5 + k * S1(k * 15) * 1.5) + mx * a * .3; dy = (n * Math.abs(S1(t * 5)) * .5 + k * Math.abs(S1(k * 11))) * a * .12; }
        else if (x[6] === 1) { var w = S1(t * .5) > -.35 ? 1 : 0; vk += (w - vk) * .06; dx = (S1(t * 1.1) * .010 + S1(t * 9) * .0022) * vk; dy = S1(t * 11 + 1) * .0024 * vk; }
        else { ang = a * S1(t * 1.6 + i) * .6; dy = S1(t * 2.1) * a * .06; }
        JA.set([x[0], x[1], x[2], ang * f], i * 4); KA.set([x[3], x[4], dx * f, dy], i * 4); });
      var c = Math.max(0, 1 - Math.abs(t - blinkT - .1) / .1); if (window.__lvBlink) c = window.__lvBlink; (cur.eyes || []).slice(0, 4).forEach(function (e, i) { EA.set([e[0], e[1], e[2], c], i * 4); });
      gl.uniform4fv(U.J, JA); gl.uniform4fv(U.K, KA); gl.uniform4fv(U.E, EA); }
    /* a short looping clip of the same picture (the boy waves, the nurse walks); the still picture stays if it cannot play */
    function clip(v, k) { if (vid && vid.pause) { vid.pause(); vid.removeAttribute('src'); vid.load(); } vid = rig = null; vf = 0; if (!v) return;
      if (v.plate) { Promise.all([load(v.plate), load(v.sheet)]).then(function (a) { if (k !== tok || dead) return; gl.uniform4fv(U.B, v.box); rig = Rig(a[0], a[1], v.flip); }).catch(function () {}); return; }
       var e = document.createElement('video'); e.muted = e.loop = e.playsInline = true; e.setAttribute('muted', ''); e.setAttribute('playsinline', ''); e.preload = 'auto'; e.src = v.src; vid = e; gl.uniform4fv(U.B, v.box);
      e.play().catch(function () {}); e.addEventListener('playing', function () { if (k !== tok) e.pause(); }); }
    /* scene: {src, depth, pos:[x,y], fx:[[x,y,type,size]…], who:[people…], eyes:[[x,y,r]…], clip:{src, box:[x0,y0,x1,y1]}} */
    function show(sc) { if (dead) return Promise.resolve(); var k = ++tok; canvas.classList.remove('lv-on'); clip(null); return Promise.all([load(sc.src), load(sc.depth)]).then(function (a) { if (k !== tok || dead) return;
      cur = { im: a[0], pos: sc.pos, who: sc.who, eyes: sc.eyes }; clip(sc.clip, k); prev = 0; gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, a[0]); gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, a[1]);
      var f = new Float32Array(24); (sc.fx || []).slice(0, 6).forEach(function (x, i) { f.set(x, i * 4); }); gl.uniform4fv(U.F, f); fit(); go(); setTimeout(function () { if (k === tok) canvas.classList.add('lv-on'); }, 60); }).catch(function () {}); }
    var pt = function (e) { var r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    root.addEventListener('pointermove', function (e) { var q = pt(e); tx = (q[0] - .5) * 2; ty = (q[1] - .5) * 2; touched = performance.now() / 1000; }, { passive: true });
    root.addEventListener('pointerdown', function (e) { var q = pt(e); click = [q[0], q[1], performance.now() / 1000]; hit(q); }, { passive: true });
    /* tap a person and they nod back */
    function hit(q) { if (!cur || !cur.who) return; var x = (q[0] - .5) * S[0] / 1.045 + P[0], y = (q[1] - .5) * S[1] / 1.045 + P[1], ia = cur.im.naturalWidth / cur.im.naturalHeight, b = -1, bd = 9; cur.who.forEach(function (w, i) { if (w[6]) return; var d = Math.hypot((x - w[0]) * ia, y - w[1]) / w[2]; if (d < bd) { bd = d; b = i; } }); if (b >= 0 && bd < 3) { poke[b] = performance.now() / 1000; blinkAt = 0; if (rig) rig.wave(); } }
    var tilt = function (e) { if (!root.isConnected) { window.removeEventListener('deviceorientation', tilt); return; } if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 22)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 28)); touched = performance.now() / 1000; };
    if (small && window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) window.addEventListener('deviceorientation', tilt, { passive: true });
    var onscr = function () { scr = performance.now(); }; window.addEventListener('scroll', onscr, { passive: true });
    var io = 'IntersectionObserver' in window && new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) go(); }); if (io) io.observe(root);
    var vis = function () { if (!root.isConnected) { kill(); return; } go(); }; document.addEventListener('visibilitychange', vis);
    var ro = 'ResizeObserver' in window && new ResizeObserver(function () { if (!root.isConnected) kill(); else fit(); }); if (ro) ro.observe(canvas);
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); canvas.classList.remove('lv-on'); kill(); });
    function kill() { if (dead) return; dead = true; root.classList.remove('lv'); if (io) io.disconnect(); if (ro) ro.disconnect(); document.removeEventListener('visibilitychange', vis); window.removeEventListener('deviceorientation', tilt); window.removeEventListener('scroll', onscr); clearTimeout(wait); clip(null); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    return { show: show, kill: kill, cur: function () { return cur; } };
  }
  window.LIVING = Living;
})();
