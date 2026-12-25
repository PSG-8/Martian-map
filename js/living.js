/* iLab@home living pictures: a painted picture + a depth map, drawn with WebGL so it moves with the finger, the mouse and the phone's tilt,
   with small scene effects (steam, swaying palms, lamp glow, drip, heart line) and tap points. The plain picture stays underneath as the fallback. */
(function () {
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D I,Z;uniform vec2 S,P,M,R;uniform float A,T;uniform vec4 F[6];uniform vec3 C;' +
    'float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'void main(){vec2 u=(v-.5)*S/1.045+P;vec2 q=u;' +
    'for(int i=0;i<4;i++){float d=texture2D(Z,q).r;q=u-M*(d-.45);}' +
    'vec2 a=vec2(A,1.);for(int i=0;i<6;i++){if(F[i].z==2.){vec2 e=(q-F[i].xy)*a;float g=1.-smoothstep(.35,1.,length(e)/F[i].w);q.x+=g*.0042*sin(T*1.25+q.y*9.+F[i].x*20.)*(1.+.5*sin(T*.43));q.y+=g*.0016*sin(T*1.7+q.x*14.);}}' +
    'float rp=length((v-C.xy)*vec2(R.x/R.y,1.));float w=C.z*.9;if(C.z<1.6){float k=exp(-60.*(rp-w)*(rp-w)*12.)*(1.6-C.z);q+=normalize(v-C.xy+1e-4)*k*.006;}' +
    'vec3 c=texture2D(I,q).rgb;' +
    'for(int i=0;i<6;i++){vec4 f=F[i];vec2 e=(q-f.xy)*a;if(f.z==1.){float y=-e.y/f.w;if(y>0.&&y<1.){float x=e.x/f.w+(n(vec2(y*3.-T*.55,f.x*9.))-.5)*.6*y;float s=exp(-x*x*(70.-52.*y))*n(vec2(x*6.,y*5.-T*.9)+f.x*7.)*smoothstep(0.,.12,y)*(1.-y);c+=s*.55*vec3(1.,.97,.92);}}' +
    'else if(f.z==3.){float g=exp(-dot(e,e)/(f.w*f.w)*3.);c+=g*vec3(.34,.21,.08)*(.35+.4*n(vec2(T*2.3,f.x*5.))+.15*sin(T*.9));}' +
    'else if(f.z==4.){float y=fract(T*.75);vec2 b=vec2(e.x,e.y-y*y*f.w);c+=vec3(.75,.85,1.)*exp(-dot(b,b)*90000.)*(1.-y*y);}' +
    'else if(f.z==5.){vec2 b=e/f.w;if(abs(b.x)<1.&&abs(b.y)<.6){float x=b.x*2.2,s=fract(x)-.5;float k=.3*exp(-900.*s*s)-.13*exp(-500.*(s-.05)*(s-.05))+.07*exp(-90.*(s-.2)*(s-.2));float l=smoothstep(.055,.0,abs(b.y+k*1.2));float t=fract((b.x+1.)*.5-T*.33);c+=vec3(.2,1.,.75)*l*pow(t,2.5);}}}' +
    'vec2 g=v*vec2(R.x/R.y,1.)*7.;for(int k=0;k<2;k++){vec2 o=g*(1.+float(k)*.6)+vec2(T*.09,-T*.13)+M*30.;vec2 i=floor(o);vec2 j=fract(o)-vec2(h(i),h(i+7.))*.8-.1;float z=h(i+3.);c+=vec3(1.,.93,.8)*step(.62,z)*exp(-dot(j,j)*2600.)*(.35+.35*sin(T*1.4+z*40.));}' +
    'gl_FragColor=vec4(c,1.);}';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function Living(root, canvas, tips) {
    var gl = null; try { gl = !RM && canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); } catch (e) {} if (!gl) return null;
    var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('living off', gl.getProgramInfoLog(pr)); return null; } gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p');
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['I', 'Z', 'S', 'P', 'M', 'R', 'A', 'T', 'F', 'C'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var tex = function (k) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); return t; };
    tex(0); tex(1); gl.uniform1i(U.I, 0); gl.uniform1i(U.Z, 1);
    var cur = null, tok = 0, raf = 0, seen = true, dead = false, mx = 0, my = 0, tx = 0, ty = 0, last = 0, click = [0, 0, -9], t0 = performance.now(), small = matchMedia('(max-width:760px)').matches, frame = 0, touched = -9, scr = -999, wait = 0, prev = 0, sum = 0, cnt = 0, q = 1;
    var layer = document.createElement('div'); layer.className = 'lv-tips'; root.appendChild(layer); if (getComputedStyle(root).position === 'static') root.style.position = 'relative';
    var S = [1, 1], P = [.5, .5];
    function fit() { if (!cur) return; var r = canvas.getBoundingClientRect(); if (!r.width) return; var d = Math.min(window.devicePixelRatio || 1, 2), k = Math.min(1, (small ? 780 : 1440) / (r.width * d)) * q; var W = Math.round(r.width * d * k), H = Math.round(r.height * d * k);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
      var ia = cur.im.naturalWidth / cur.im.naturalHeight, ca = W / H; S = ca > ia ? [1, ia / ca] : [ca / ia, 1]; var o = cur.pos || [.5, .5]; P = [S[0] / 2 + (1 - S[0]) * o[0], S[1] / 2 + (1 - S[1]) * o[1]];
      gl.uniform1f(U.A, ia); gl.uniform2f(U.S, S[0], S[1]); gl.uniform2f(U.P, P[0], P[1]); gl.uniform2f(U.R, W, H); place(); }
    function place() { [].forEach.call(layer.children, function (b) { var x = (b._u[0] - P[0]) / S[0] * 1.045 + .5, y = (b._u[1] - P[1]) / S[1] * 1.045 + .5; b.style.left = x * 100 + '%'; b.style.top = y * 100 + '%'; b.classList.toggle('flip', y < .42); b.classList.toggle('es', x < .22); b.classList.toggle('ee', x > .8); b.hidden = x < .03 || x > .97 || y < .05 || y > .95; }); }
    function draw(now) { raf = 0; if (dead || !cur || !seen || document.hidden) return;
      if (now - scr < 180) { prev = 0; if (!wait) wait = setTimeout(function () { wait = 0; go(); }, 200); return; }
      raf = requestAnimationFrame(draw);
      /* a slow device: draw fewer pixels first, then fall back to the plain picture */
      if (prev) { sum += now - prev; if (++cnt === 40) { if (sum / cnt > 40) { if (q > .5) { q = q > .8 ? .7 : .5; fit(); } else { canvas.classList.remove('lv-on'); kill(); return; } } sum = cnt = 0; } } prev = now; if (small && (frame++ & 1)) return; var t = (now - t0) / 1000;
      var idle = now / 1000 - touched > 2.5; if (idle) { tx = Math.sin(t * .42) * .75; ty = Math.sin(t * .31 + 1) * .45; } mx += (tx - mx) * (small ? .09 : .05); my += (ty - my) * (small ? .09 : .05);
      gl.uniform2f(U.M, mx * .021 * Math.min(1, S[0] * 1.3), my * .014); gl.uniform1f(U.T, t % 600); gl.uniform3f(U.C, click[0], click[1], now / 1000 - click[2]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function go() { if (!raf && !dead) raf = requestAnimationFrame(draw); }
    function load(u) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = u; }); }
    function bubble(list) { layer.textContent = ''; (list || []).forEach(function (h) { var b = document.createElement('button'); b.type = 'button'; b.className = 'lv-dot'; b._u = h; var s = document.createElement('span'); s.textContent = h[2]; b.setAttribute('aria-label', h[2]); b.appendChild(s);
      b.onclick = function (e) { e.stopPropagation(); var on = b.classList.contains('on'); [].forEach.call(layer.children, function (x) { x.classList.remove('on'); }); b.classList.toggle('on', !on); if (!on && tips && tips.hold) tips.hold(); }; layer.appendChild(b); }); }
    /* scene: {src, depth, pos:[x,y], fx:[[x,y,type,size]…], tips:[[x,y,text]…]} */
    function show(sc) { if (dead) return Promise.resolve(); var k = ++tok; canvas.classList.remove('lv-on'); layer.textContent = ''; return Promise.all([load(sc.src), load(sc.depth)]).then(function (a) { if (k !== tok || dead) return;
      cur = { im: a[0], pos: sc.pos }; prev = 0; gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, a[0]); gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, a[1]);
      var f = new Float32Array(24); (sc.fx || []).slice(0, 6).forEach(function (x, i) { f.set(x, i * 4); }); gl.uniform4fv(U.F, f); bubble(sc.tips); fit(); go(); setTimeout(function () { if (k === tok) canvas.classList.add('lv-on'); }, 60); }).catch(function () {}); }
    var pt = function (e) { var r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    root.addEventListener('pointermove', function (e) { var q = pt(e); tx = (q[0] - .5) * 2; ty = (q[1] - .5) * 2; touched = performance.now() / 1000; }, { passive: true });
    root.addEventListener('pointerdown', function (e) { var q = pt(e); click = [q[0], q[1], performance.now() / 1000]; }, { passive: true });
    var tilt = function (e) { if (!root.isConnected) { window.removeEventListener('deviceorientation', tilt); return; } if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 22)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 28)); touched = performance.now() / 1000; };
    if (small && window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) window.addEventListener('deviceorientation', tilt, { passive: true });
    var onscr = function () { scr = performance.now(); }; window.addEventListener('scroll', onscr, { passive: true });
    var io = 'IntersectionObserver' in window && new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) go(); }); if (io) io.observe(root);
    var vis = function () { if (!root.isConnected) { kill(); return; } go(); }; document.addEventListener('visibilitychange', vis);
    var ro = 'ResizeObserver' in window && new ResizeObserver(function () { if (!root.isConnected) kill(); else fit(); }); if (ro) ro.observe(canvas);
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); canvas.classList.remove('lv-on'); kill(); });
    function kill() { if (dead) return; dead = true; root.classList.remove('lv'); if (io) io.disconnect(); if (ro) ro.disconnect(); document.removeEventListener('visibilitychange', vis); window.removeEventListener('deviceorientation', tilt); window.removeEventListener('scroll', onscr); clearTimeout(wait); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    return { show: show, kill: kill, cur: function () { return cur; } };
  }
  window.LIVING = Living;
})();
