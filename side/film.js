/* Afspiller en video uden om <video>. Bruges kun, når telefonen nægter at starte den, fx i strømbesparelse på iPhone.
   Filen pakkes ud her og tegnes billede for billede på et lærred. Virker med mp4 i H.264 og kræver iOS 16.4 eller nyere.
   Hentes af side.js, når der er brug for den. */
(function () {
  /* Finder billederne i mp4-filen: hvor de ligger, hvor lange de er, og hvornår de skal vises */
  function laes(buf) {
    var d = new DataView(buf), u = function (p) { return d.getUint32(p); };
    function navn(p) { return String.fromCharCode(d.getUint8(p), d.getUint8(p + 1), d.getUint8(p + 2), d.getUint8(p + 3)); }
    function find(fra, til, sti) {
      for (var p = fra; p + 8 <= til;) {
        var n = u(p), h = 8; if (n == 1) { n = u(p + 8) * 4294967296 + u(p + 12); h = 16; } if (n == 0) n = til - p; if (n < 8) break;
        if (navn(p + 4) == sti[0]) { var r = sti.length == 1 ? [p + h, p + n] : find(p + h, p + n, sti.slice(1)); if (r) return r; }
        p += n;
      }
      return null;
    }
    var moov = find(0, buf.byteLength, ["moov"]), spor = null, p, i, j, k;
    for (p = moov[0]; p + 8 <= moov[1]; p += u(p)) if (navn(p + 4) == "trak") { var hd = find(p + 8, p + u(p), ["mdia", "hdlr"]); if (hd && navn(hd[0] + 8) == "vide") { spor = [p + 8, p + u(p)]; break; } }
    function boks() { return find(spor[0], spor[1], ["mdia"].concat([].slice.call(arguments))); }
    var md = boks("mdhd"), skala = u(md[0] + (d.getUint8(md[0]) ? 20 : 12)), T = function (n) { return boks("minf", "stbl", n); };
    var sd = T("stsd")[0] + 8, b = d.getUint16(sd + 32), hoej = d.getUint16(sd + 34), av = find(sd + 86, sd + u(sd), ["avcC"]); if (!av) throw "ikke H.264";
    var hex = function (x) { return ("0" + d.getUint8(x).toString(16)).slice(-2); }, kodek = "avc1." + hex(av[0] + 1) + hex(av[0] + 2) + hex(av[0] + 3);
    var sz = T("stsz")[0], fast = u(sz + 4), antal = u(sz + 8), B = [], t = 0;
    for (i = 0; i < antal; i++) B.push({ n: fast || u(sz + 12 + i * 4), noegle: false });
    var co = T("stco"), stor = !co; co = (co || T("co64"))[0]; var sc = T("stsc")[0], ns = u(sc + 4), nk = u(co + 4); k = 0;
    for (i = 0; i < ns; i++) { var fra = u(sc + 8 + i * 12), pr = u(sc + 12 + i * 12), til = i + 1 < ns ? u(sc + 20 + i * 12) : nk + 1; for (j = fra; j < til; j++) { var o = stor ? u(co + j * 8) * 4294967296 + u(co + 4 + j * 8) : u(co + 4 + j * 4); for (var m = 0; m < pr && k < antal; m++) { B[k].p = o; o += B[k++].n; } } }
    var st = T("stts")[0]; k = 0; for (i = 0; i < u(st + 4); i++) for (j = 0; j < u(st + 8 + i * 8) && k < antal; j++) { B[k++].t = t; t += u(st + 12 + i * 8); }
    var ct = T("ctts"); if (ct) { ct = ct[0]; k = 0; for (i = 0; i < u(ct + 4); i++) for (j = 0; j < u(ct + 8 + i * 8) && k < antal; j++) B[k++].t += d.getInt32(ct + 12 + i * 8); }
    var ss = T("stss"); if (ss) for (i = 0; i < u(ss[0] + 4); i++) B[u(ss[0] + 8 + i * 4) - 1].noegle = true; else B.forEach(function (x) { x.noegle = true; });
    var min = Math.min.apply(null, B.map(function (x) { return x.t; }));
    B.forEach(function (x) { x.t = (x.t - min) / skala * 1e6; });
    return { b: b, h: hoej, kodek: kodek, opsaet: new Uint8Array(buf, av[0], av[1] - av[0]), B: B, tid: t / skala * 1e6 };
  }

  /* blob: videofilen. foerste: kaldes, når det første billede er tegnet. fejl: kaldes, hvis telefonen ikke kan */
  window.FILM = function (blob, foerste, fejl) {
    var c = document.createElement("canvas"), k = c.getContext("2d", { alpha: false }), M, buf, afk, klar = [], naeste = 0, omgang = 0, ur = 0, nu = 0, foer = 0, vist = false, forsoeg = 0, spiller = false, doed = false;
    function toem() { klar.forEach(function (f) { f.close(); }); klar = []; }
    function giv_op() { doed = true; cancelAnimationFrame(ur); toem(); fejl(); }
    function start() {
      toem(); naeste = 0; omgang = 0; nu = 0;
      afk = new VideoDecoder({ output: function (f) { if (doed) f.close(); else klar.push(f); }, error: function () { if (++forsoeg > 3) giv_op(); else setTimeout(start, 200); } });
      afk.configure({ codec: M.kodek, codedWidth: M.b, codedHeight: M.h, description: M.opsaet });
    }
    function fyld() {
      while (afk.state == "configured" && klar.length < 4 && afk.decodeQueueSize < 4) {
        var x = M.B[naeste]; afk.decode(new EncodedVideoChunk({ type: x.noegle ? "key" : "delta", timestamp: Math.round(x.t + omgang * M.tid), data: new Uint8Array(buf, x.p, x.n) }));
        if (++naeste == M.B.length) { naeste = 0; omgang++; }
      }
    }
    function loop(ms) {
      ur = requestAnimationFrame(loop); if (afk.state != "configured") return;
      var dt = foer ? Math.min(100, ms - foer) * 1000 : 0; foer = ms; fyld();
      if (!klar.length) return;                       /* venter på næste billede. Uret står stille imens, så den ikke hopper */
      if (vist) nu += dt; else nu = klar[0].timestamp;
      var f = null; while (klar.length && klar[0].timestamp <= nu) { if (f) f.close(); f = klar.shift(); }
      if (!f) return; k.drawImage(f, 0, 0, c.width, c.height); f.close(); forsoeg = 0;
      if (!vist) { vist = true; foerste(); }
    }
    var A = {
      c: c,
      spil: function () { if (spiller || doed) return; spiller = true; foer = 0; if (M) ur = requestAnimationFrame(loop); },
      pause: function () { spiller = false; cancelAnimationFrame(ur); }
    };
    blob.arrayBuffer().then(function (b) {
      buf = b; M = laes(b); c.width = M.b; c.height = M.h;
      return VideoDecoder.isConfigSupported({ codec: M.kodek, codedWidth: M.b, codedHeight: M.h, description: M.opsaet });
    }).then(function (s) { if (!s.supported) throw 0; start(); if (spiller) ur = requestAnimationFrame(loop); }).catch(giv_op);
    return A;
  };
})();
