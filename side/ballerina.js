/* Papirballerinaen. Hun er en rigtig 3D-model, men tegnes som klippet papir. Drejer efter musen og en omgang for hver skærm, man scroller.
   Skriv DANSER = "clothing" ved siden af BASE for at sætte hende bag tøjet. Ellers danser hun på Projects.
   På Projects drejer hun også selv på mobil. Bag tøjet står hun stille, til man scroller eller trækker til siden. */
(function () {
  var STYR = window.BALLERINA_STYR, SIDE = STYR ? "teater" : window.DANSER || "projects"; /* STYR: en funktion, der selv bestemmer vinklen. null er pause */
  var STIL = {
    lys: [.72, .81, .78],        /* papirets farve (0-1: rød, grøn, blå) */
    skygge: [.4, .49, .465],     /* farven i de bløde skygger */
    kant: 1.25,                  /* hvor ujævnt papiret er klippet, i pixels */
    korn: .1,                    /* hvor kornet papiret er */
    folder: .3,                  /* hvor tydelige folderne i skørtet er. 0 er ren silhuet */
    start: .85,                  /* vinklen, når musen er midt på skærmen */
    hak: 24,                     /* antal papirklip på en omgang. Færre giver større hak */
    skaev: 1,                    /* hvor skævt hvert klip er lagt. 0 er helt lige */
    omgang: 5,                   /* sekunder for en omgang på mobil */
    skaer: .5,                   /* den mørke skygge bag hende. Ses kun godt på mørke billeder */
    rul: 1,                      /* omgange pr. skærm, man scroller */
    mus: 1,                      /* 0: hun følger ikke musen */
    selv: SIDE == "projects"     /* true: hun drejer af sig selv, når der ikke er en mus (telefon og tablet) */
  };
  /* Bag tøjet er papiret lysere, så hun er roligere, og navnene på tøjet kan læses oven på hende */
  if (SIDE == "clothing") { STIL.lys = [.82, .89, .87]; STIL.skygge = [.57, .67, .64]; STIL.skaer = 0; }
  Object.assign(STIL, window.BALLERINA_STIL || {});   /* en side kan rette i udseendet */
  var rolig = matchMedia("(prefers-reduced-motion: reduce)").matches, mus = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var her = document.currentScript.src.replace(/[^\/]*$/, ""), c = document.createElement("canvas"), g, klar = false;
  c.id = "ballerina"; c.setAttribute("aria-hidden", "true"); document.body.append(c); document.body.dataset.ballerina = SIDE;

  function start() {
    if (g || (!STYR && document.body.dataset.view != SIDE)) return;
    g = c.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!g) { c.remove(); delete document.body.dataset.ballerina; return; }
    var s = document.createElement("script"); s.src = her + "ballerina-model.js"; s.onload = byg; document.head.append(s);
  }
  function prog(vs, fs) {
    var p = g.createProgram();
    [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, "precision highp float;" + fs]].forEach(function (x) {
      var s = g.createShader(x[0]); g.shaderSource(s, x[1]); g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw g.getShaderInfoLog(s); g.attachShader(p, s);
    });
    g.bindAttribLocation(p, 0, "p"); g.bindAttribLocation(p, 1, "n"); g.linkProgram(p);
    var u = {}, k = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (var i = 0; i < k; i++) { var a = g.getActiveUniform(p, i); u[a.name] = g.getUniformLocation(p, a.name); }
    return { p: p, u: u };
  }
  function byg() {
    var M = BALLERINA, b = atob(M.d), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    var h = new Uint32Array(a.buffer, 0, 2), nv = h[0], nf = h[1], P = new Int16Array(a.buffer, 8, nv * 3), F = new Uint16Array(a.buffer.slice(8 + nv * 6));
    /* Normalerne regnes ud her, så filen kan være lille */
    var N = new Float32Array(nv * 3);
    for (i = 0; i < nf * 3; i += 3) {
      var A = F[i] * 3, B = F[i + 1] * 3, C = F[i + 2] * 3, ax = P[B] - P[A], ay = P[B + 1] - P[A + 1], az = P[B + 2] - P[A + 2], bx = P[C] - P[A], by = P[C + 1] - P[A + 1], bz = P[C + 2] - P[A + 2];
      var nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      [A, B, C].forEach(function (k) { N[k] += nx; N[k + 1] += ny; N[k + 2] += nz; });
    }
    for (i = 0; i < nv * 3; i += 3) { var l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
    function buf(t, d) { var x = g.createBuffer(); g.bindBuffer(t, x); g.bufferData(t, d, g.STATIC_DRAW); return x; }
    var bp = buf(g.ARRAY_BUFFER, P), bn = buf(g.ARRAY_BUFFER, N), bf = buf(g.ELEMENT_ARRAY_BUFFER, F), bq = buf(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]));
    var Q = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}";

    /* 1: figuren. rød = blød skygge, grøn = folder, alfa = silhuet */
    var figur = prog("attribute vec3 p,n;uniform vec2 a,k;uniform vec3 j;varying vec3 N;varying float z,o;void main(){" +
      "vec3 q=p/32000.,m=vec3(q.x*a.x+q.z*a.y,q.y,q.z*a.x-q.x*a.y);N=vec3(n.x*a.x+n.z*a.y,n.y,n.z*a.x-n.x*a.y);z=m.z;vec3 t=(q-vec3(.115,.665,0))/vec3(.085,.15,.1);o=exp(-dot(t,t));" +
      "m.xy=vec2(m.x*cos(j.z)-m.y*sin(j.z),m.x*sin(j.z)+m.y*cos(j.z))+j.xy;" +
      "gl_Position=vec4(m.x*k.x,m.y*k.y*2.-.93,-m.z*.9,1);}",
      "varying vec3 N;varying float z,o;void main(){vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);" +
      "float d=clamp(.52-z*1.5,0.,1.);float s=clamp(.5+.55*dot(n,normalize(vec3(-.45,.65,.6))),0.,1.);" +
      "gl_FragColor=vec4(clamp(d*.85+(1.-s)*.5-.17+o*.36,0.,1.),s,0,1);}");
    /* 2: sløring, til skygger og skær */
    var sloer = prog(Q, "varying vec2 v;uniform sampler2D t;uniform vec2 r;void main(){vec4 s=vec4(0);float w=0.;for(int i=-6;i<=6;i++){float f=float(i),k=exp(-f*f/14.);vec4 c=texture2D(t,v+r*f);s+=vec4(c.rgb*c.a,c.a)*k;w+=k;}s/=w;gl_FragColor=vec4(s.rgb/max(s.a,.001),s.a);}");
    /* 3: papiret */
    var papir = prog(Q, "varying vec2 v;uniform sampler2D t,b,w;uniform vec2 r;uniform float d,f,K,G,L,H;uniform vec3 A,S;" +
      "float h(vec2 p){p=fract(p*vec2(123.34,456.21)+f*.137);p+=dot(p,p+45.32);return fract(p.x*p.y);}" +
      "float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}" +
      "void main(){vec2 x=v*r/d;" +
      "vec2 o=.8*(vec2(n(x*.22+7.),n(x*.22+31.))-.5)+1.1*(vec2(n(x*.6+3.),n(x*.6+53.))-.5);" +
      "vec2 q=v+o*K*d*1.5/r;vec4 c=texture2D(t,q);vec2 e=.8*d/r;" +
      "float m=(c.a*2.+texture2D(t,q+vec2(e.x,0)).a+texture2D(t,q-vec2(e.x,0)).a+texture2D(t,q+vec2(0,e.y)).a+texture2D(t,q-vec2(0,e.y)).a)/6.;" +
      "m=smoothstep(.3,.62,m+(n(x*.9)-.5)*.3);" +
      "vec4 s=texture2D(b,v),W=texture2D(w,v);" +
      "float k=smoothstep(.2,.68,mix(s.r,W.r,.6)+(n(x*.012+vec2(f*.02,0.))-.5)*.34);" +
      "vec2 z=2.2*d/r;vec4 c1=texture2D(t,q+z),c2=texture2D(t,q-z),c3=texture2D(t,q+vec2(z.x,-z.y)),c4=texture2D(t,q+vec2(-z.x,z.y));" +
      "float fw=c.a*2.+c1.a+c2.a+c3.a+c4.a;float fo=((c.g*2.+c1.g+c2.g+c3.g+c4.g)/max(fw,.01)-s.g)*L;" +
      "float gr=n(x*.3)*.55+n(x*.62+9.)*.45;float pl=smoothstep(.55,.85,n(x*.24+17.));" +
      "vec3 col=mix(A,S,k);col*=1.+(gr-.5)*G*2.;col+=pl*G*.32;col+=fo;" +
      "float ke=smoothstep(.55,.95,s.a);col*=mix(.9,1.,ke);" +
      "col-=step(.985,n(x*.6+71.))*.2;" +
      "float sk=W.a*H*(1.-m);vec3 gl=S*.5;" +
      "gl_FragColor=vec4(col*m+gl*sk*.35,m+sk);}");

    function maal(w, h, dyb) {
      var t = g.createTexture(), f = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, t);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
      [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x[0], x[1]); });
      g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
      if (dyb) { dyb = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, dyb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, dyb); }
      return { t: t, f: f, w: w, h: h, d: dyb };
    }
    var T = null, dpr = 1;
    function str() {
      dpr = Math.min(devicePixelRatio || 1, 2); var w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
      if (!w || (T && c.width == w && c.height == h)) return !!T;
      if (T) T.forEach(function (x) { g.deleteTexture(x.t); g.deleteFramebuffer(x.f); if (x.d) g.deleteRenderbuffer(x.d); });
      c.width = w; c.height = h; var q = 5 * dpr, a = Math.ceil(w / q), b = Math.ceil(h / q);
      T = [maal(w, h, true), maal(a, b), maal(a, b), maal(a, b)]; return true;
    }
    function firkant(o, til) {
      g.bindFramebuffer(g.FRAMEBUFFER, til ? til.f : null); g.viewport(0, 0, til ? til.w : c.width, til ? til.h : c.height); g.useProgram(o.p);
      g.bindBuffer(g.ARRAY_BUFFER, bq); g.enableVertexAttribArray(0); g.disableVertexAttribArray(1); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    }
    function tex(o, navn, k, t) { g.activeTexture(g.TEXTURE0 + k); g.bindTexture(g.TEXTURE_2D, t.t); g.uniform1i(o.u[navn], k); }
    function tegn(v, blad) {
      /* Hun skal kunne være der hele vejen rundt: R er fra tåspids til yderste fod */
      var ky = .93 / M.H, kx = ky * 2 * c.height / c.width;
      g.bindFramebuffer(g.FRAMEBUFFER, T[0].f); g.viewport(0, 0, T[0].w, T[0].h); g.clearColor(0, 0, 0, 0); g.enable(g.DEPTH_TEST); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      g.useProgram(figur.p); g.uniform2f(figur.u.a, Math.cos(v), Math.sin(v)); g.uniform2f(figur.u.k, kx, ky);
      /* Hvert klip er lagt på med hånden: lidt skævt og lidt forskudt, men altid ens for samme klip */
      function tf(n) { var x = Math.sin(blad * 12.9898 + n * 78.233) * 43758.5453; return ((x - Math.floor(x)) * 2 - 1) * STIL.skaev; }
      g.uniform3f(figur.u.j, tf(1) * .004, tf(2) * .004, tf(3) * .014);
      g.enableVertexAttribArray(0); g.enableVertexAttribArray(1); g.bindBuffer(g.ARRAY_BUFFER, bp); g.vertexAttribPointer(0, 3, g.SHORT, false, 0, 0); g.bindBuffer(g.ARRAY_BUFFER, bn); g.vertexAttribPointer(1, 3, g.FLOAT, false, 0, 0);
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, bf); g.drawElements(g.TRIANGLES, nf * 3, g.UNSIGNED_SHORT, 0); g.disable(g.DEPTH_TEST);
      function sl(fra, til, x, y) { firkant(sloer, til); tex(sloer, "t", 0, fra); g.uniform2f(sloer.u.r, x / T[1].w, y / T[1].h); g.drawArrays(g.TRIANGLES, 0, 3); }
      sl(T[0], T[2], .55, 0); sl(T[2], T[1], 0, .55); sl(T[1], T[2], 1.7, 0); sl(T[2], T[3], 0, 1.7);
      firkant(papir, null); g.clear(g.COLOR_BUFFER_BIT); tex(papir, "t", 0, T[0]); tex(papir, "b", 1, T[1]); tex(papir, "w", 2, T[3]);
      var u = papir.u; g.uniform2f(u.r, c.width, c.height); g.uniform1f(u.d, dpr); g.uniform1f(u.f, blad); g.uniform1f(u.K, STIL.kant * Math.max(.5, Math.min(1, c.clientHeight / 700))); /* finere klip, når hun er lille */ g.uniform1f(u.G, STIL.korn); g.uniform1f(u.L, STIL.folder); g.uniform1f(u.H, STIL.skaer);
      g.uniform3fv(u.A, STIL.lys); g.uniform3fv(u.S, STIL.skygge); g.drawArrays(g.TRIANGLES, 0, 3);
    }

    var OM = Math.PI * 2, pr = document.getElementById("v-projects") || document.body, v = STIL.start, egen = 0, traek = 0, sidst = null, senest = 0, tx = null, ur = 0, musX = 0, klip = 1e9, skaerm = innerHeight, toejet = document.getElementById("v-clothing"); /* på mobil scroller man inde i tøjsiden på mobil */
    addEventListener("pointermove", function (e) { if (e.pointerType == "mouse") musX = (e.clientX / innerWidth - .5) * OM; }, { passive: true });
    addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    addEventListener("touchmove", function (e) { var x = e.touches[0].clientX; traek += (x - tx) / innerWidth * OM * 2; /* et træk hen over skærmen er to omgange */ tx = x; }, { passive: true });
    c.dataset.klar = "";
    function loop(ms) {
      ur = 0; if (!c.isConnected) return; if ((!STYR && document.body.dataset.view != SIDE) || document.hidden) { senest = 0; return; }
      var dt = senest ? Math.min(.05, (ms - senest) / 1000) : .016; senest = ms;
      if (!mus && !rolig && STIL.selv) egen += dt / STIL.omgang * OM;
      var rul = (SIDE == "projects" ? pr.scrollTop / (pr.clientHeight || 1) : (scrollY + (toejet ? toejet.scrollTop : 0)) / skaerm) * OM;
      /* Ingen forsinkelse: vinklen er altid præcis dér, hvor musen er */
      v = STYR ? STYR() : STIL.start + (musX + traek) * STIL.mus + egen + rul * STIL.rul;
      if (v === null) { ur = requestAnimationFrame(loop); return; }
      /* Stop-motion: hun står kun i faste positioner. Hun skifter først, når musen er tydeligt forbi, så hun ikke blafrer */
      var trin = v / OM * STIL.hak; if (Math.abs(trin - klip) > .6) klip = Math.round(trin);
      var gl = T; if (str() && (sidst !== klip || gl !== T)) { tegn(klip / STIL.hak * OM, ((klip % STIL.hak) + STIL.hak) % STIL.hak); sidst = klip; if (window.BALLERINA_TEGNET) BALLERINA_TEGNET(c); }
      ur = requestAnimationFrame(loop);
    }
    function vaek() { if (!ur) ur = requestAnimationFrame(loop); }
    addEventListener("hashchange", vaek); document.addEventListener("visibilitychange", vaek); vaek();
    c.addEventListener("webglcontextlost", function (e) { e.preventDefault(); c.remove(); delete document.body.dataset.ballerina; });
    window.BALLERINA_TEST = function (x) { cancelAnimationFrame(ur); ur = 1; str(); tegn(x, Math.floor(x * 11) % 72); };
  }
  addEventListener("hashchange", start); start();
})();
