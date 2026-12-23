/* Bygger siden ud fra indhold.js. Tekst og billeder rettes dér, ikke her. */
(function () {
  var I = INDHOLD, rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var her = document.currentScript.src.replace(/[^\/]*$/, "");
  /* Låst Projects: se "LAAS" i stil.css */
  var laas = window.LAAS !== false; if (laas) document.body.dataset.laas = "";
  function $(s) { return document.querySelector(s); }
  function alle(s) { return Array.from(document.querySelectorAll(s)); }
  function medie(p) {
    return p.video ? '<img class="plakat" src="' + p.billede + '" alt=""><video data-src="' + p.video + '" muted loop playsinline webkit-playsinline preload="auto" aria-hidden="true"></video>'
                   : '<img src="' + p.billede + '" alt="">';
  }
  /* Hvert andet stykke tøj i venstre række, hvert andet i højre */
  function raekke(r) {
    return '<div class="raekke">' + I.toej.map(function (t, i) {
      return i % 2 != r ? "" : '<figure class="stk" style="--n:' + i + ";--g:" + (t.stoerrelse || 1) + '">' + (I.toejKanAabnes ? '<button data-i="' + i + '" aria-label="View ' + t.navn + '"><img src="' + t.billede + '" alt=""></button>' : '<img src="' + t.billede + '" alt="">') + "<figcaption>" + t.navn + "<br>" + t.pris + "</figcaption></figure>";
    }).join("") + (r ? "" : '<p id="ord">' + I.toejTekst.split(" ").map(function (w) { return "<span>" + w + "</span>"; }).join(" ") + "</p>") + "</div>";
  }
  /* Stor visning med link, der åbner en mail med tøjets navn i emnet */
  function stor() {
    var d = document.createElement("dialog"), nu = 0; d.id = "stor"; document.body.append(d);
    function vis(i) {
      nu = (i + I.toej.length) % I.toej.length; var t = I.toej[nu]; d.setAttribute("aria-label", t.navn);
      d.innerHTML = '<img src="' + t.billede + '" alt=""><div class="om"><button class="luk">Close</button><div><h2>' + t.navn + "</h2><p>" + t.pris + "</p><p>" + I.toejTekst + '</p><p><a href="mailto:' + I.mail + "?subject=" + encodeURIComponent(t.navn).replace(/'/g, "%27") + '">Ask about this piece</a></p></div><div class="knapper"><button class="f">Previous</button><button class="n">Next</button></div></div>';
      d.querySelector(".luk").onclick = function () { d.close(); };
      d.querySelector(".f").onclick = function () { vis(nu - 1); d.querySelector(".f").focus(); };
      d.querySelector(".n").onclick = function () { vis(nu + 1); d.querySelector(".n").focus(); };
    }
    d.addEventListener("keydown", function (e) { if (e.key == "ArrowRight") vis(nu + 1); if (e.key == "ArrowLeft") vis(nu - 1); });
    d.addEventListener("close", function () { document.documentElement.style.overflow = ""; var b = $('#v-clothing [data-i="' + nu + '"]'); if (document.body.dataset.view == "clothing") { b.focus({ preventScroll: true }); b.scrollIntoView({ block: "nearest" }); } });
    $("#v-clothing").addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (b) { vis(+b.dataset.i); document.documentElement.style.overflow = "hidden"; d.showModal(); } });
    addEventListener("hashchange", function () { if (d.open) d.close(); });
  }
  function byg() {
    var d = document.createElement("div");
    d.innerHTML =
      '<header><a class="navn" href="#" aria-label="Martha Elisabeth, home"><i class="logo m"></i><i class="logo e"></i></a>' +
      '<nav><a href="#projects">Projects</a><a href="#clothing">Clothing</a><a href="#contact">Contact</a></nav></header><main>' +
      '<div class="view" id="v-forside"><div><img src="' + I.forside + '" alt=""></div></div>' +
      '<div class="view" id="v-projects">' + I.projekter.map(function (p) {
        return '<article class="pr">' + medie(p) + '<div class="ti"><h2>' + p.titel + "</h2><span>(" + p.aar + ')</span></div><div class="inf">' +
          p.tekst.map(function (t) { return "<p>" + t + "</p>"; }).join("") +
          (p.link ? '<p><a href="' + p.link[1].replace(/&/g, "&amp;") + '" target="_blank" rel="noopener">' + p.link[0] + "</a></p>" : "") + "</div></article>";
      }).join("") + "</div>" +
      '<div class="view" id="v-clothing"><div id="raekker">' + raekke(0) + raekke(1) + "</div></div>" +
      '<div class="view" id="v-contact"><img src="' + I.kontakt + '" alt=""><div><a href="mailto:' + I.mail + '">' + I.mail + '</a><a href="' + I.instagram + '" target="_blank" rel="noopener">Instagram</a></div></div></main>';
    while (d.lastChild) document.body.prepend(d.lastChild);
    function top() { document.documentElement.style.setProperty("--top", $("header").offsetHeight + "px"); }
    /* På mobil kommer der også "resize", når adresselinjen skjules. Kun en ny bredde tæller. */
    var bred = innerWidth;
    function vis() {
      var v = location.hash.slice(1); if (!/^(projects|clothing|contact)$/.test(v)) v = "forside";
      document.body.dataset.view = v; scrollTo(0, 0); $("#v-clothing").scrollTop = 0; top();
      if (laas && v == "projects") { var pr = $("#v-projects"); pr.tabIndex = 0; pr.scrollTop = 0; pr.focus({ preventScroll: true }); }
      document.title = v == "forside" ? "Martha Elisabeth" : v[0].toUpperCase() + v.slice(1) + " | Martha Elisabeth";
      alle("nav a").forEach(function (a) { a.hash == "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    }
    addEventListener("hashchange", vis); addEventListener("resize", function () { if (innerWidth != bred) { bred = innerWidth; top(); } }); document.fonts.ready.then(top); vis();
    if (I.toejKanAabnes) stor();
    videoer();
  }
  /* Videoerne på Projects. De starter, lige før man når til dem, og holder pause, når de er væk igen.
     iPhone er kræsen på tre måder, og alle tre er løst her:
     1. Safari afspiller kun video fra servere, der kan sende den i bidder. Derfor hentes hele filen først og afspilles fra telefonen.
     2. I strømbesparelse må video ikke starte af sig selv. Det første tryk på siden, fx i menuen, giver alle videoerne lov.
        Siger telefonen stadig nej, tegner film.js selv videoen billede for billede.
     3. Er "Reducer bevægelse" slået til, afspiller de stadig, men man kan trykke på en video for at sætte den på pause. */
  function videoer() {
    var film = alle("#v-projects video"), filmjs = null;
    function vis(e) { e.classList.add("spiller"); }
    function spil(x) {
      if (!x.fremme || x.stoppet) return; if (x.film) { x.film.spil(); return; }
      if (!x.paused || !x.src) return; var p = x.play(); if (p) p.catch(function (e) { if (e && e.name == "NotAllowedError") tegnSelv(x); });
      /* Nogle gange siger den hverken ja eller nej. Er der intet billede efter 2,5 sekunder, tegner vi selv */
      clearTimeout(x.vent); x.vent = setTimeout(function () { if (x.fremme && !x.stoppet && !x.classList.contains("spiller")) tegnSelv(x); }, 2500);
    }
    function pause(x) { clearTimeout(x.vent); x.film ? x.film.pause() : x.pause(); }
    function tegnSelv(x) {
      if (x.film || x.umuligt || !x.fil || !window.VideoDecoder) return;
      filmjs = filmjs || new Promise(function (ja, nej) { var s = document.createElement("script"); s.src = her + "film.js"; s.onload = ja; s.onerror = nej; document.head.append(s); });
      filmjs.then(function () {
        if (x.film || x.umuligt || !x.paused) return;
        var f = FILM(x.fil, function () { vis(f.c); }, function () { f.c.remove(); x.film = null; x.umuligt = true; }); x.film = f; f.c.setAttribute("aria-hidden", "true"); x.after(f.c); spil(x);
      }).catch(function () {});
    }
    function hent(x) {
      if (x.hentet) return; x.hentet = true; var url = x.dataset.src;
      function brug(u) { x.src = u; x.load(); spil(x); }
      fetch(url).then(function (s) { if (!s.ok) throw 0; return s.blob(); }).then(function (b) { x.fil = b.type.indexOf("video") ? new Blob([b], { type: "video/mp4" }) : b; brug(URL.createObjectURL(x.fil)); })
        .catch(function () { brug(url); });   /* fx når siden åbnes direkte fra computeren */
    }
    film.forEach(function (x) {
      x.muted = true; x.addEventListener("canplay", function () { spil(x); });
      x.addEventListener("playing", function () { if (!x.film) vis(x); });
      if (rolig) x.parentNode.addEventListener("click", function (e) { if (e.target.closest("a")) return; x.stoppet = !x.stoppet; x.stoppet ? pause(x) : spil(x); });
    });
    var rod = laas ? $("#v-projects") : null;
    /* Henter én skærm i forvejen, men afspiller kun den, man er ved */
    var henter = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) hent(x.target); }); }, { root: rod, rootMargin: "110% 0px" });
    var ser = new IntersectionObserver(function (l) { l.forEach(function (x) { x.target.fremme = x.isIntersecting; x.isIntersecting ? spil(x.target) : pause(x.target); }); }, { root: rod, rootMargin: "35% 0px", threshold: [0, .25] });
    film.forEach(function (x) { henter.observe(x); ser.observe(x); });
    function igen() { film.forEach(spil); }
    /* Et tryk giver lov: play() skal kaldes midt i trykket, også på videoer, man ikke er nået til endnu */
    function giv_lov() { film.forEach(function (x) { if (x.film || !x.paused || x.stoppet) return; var p = x.play(); if (p) p.catch(function () {}); if (!x.fremme || !x.src) x.pause(); }); }
    ["touchend", "click", "keydown"].forEach(function (n) { addEventListener(n, giv_lov, { passive: true }); });
    addEventListener("pageshow", igen); document.addEventListener("visibilitychange", function () { document.hidden ? film.forEach(pause) : igen(); });
  }
  byg();
})();
