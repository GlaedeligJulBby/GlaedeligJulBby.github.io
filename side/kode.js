/* Kodesiden. Tiderne for overgangen rettes øverst i kode.css. Koden huskes, til fanen lukkes. */
(function () {
  /* SHA-256 af koden, så selve koden ikke står her. Det er et forhæng, ikke en rigtig lås: filerne kan stadig findes af en, der leder. */
  var HASH = "2cec8cf0e321c284fa0c2ebef804aac18bf1cbb85546f89e7e3d0b6aa8b9d2cf", LAENGDE = 4;
  var rod = document.documentElement, kode = document.getElementById("kode");
  if (!rod.classList.contains("laast")) { kode.remove(); return; }
  var form = kode.querySelector("form"), felt = kode.querySelector("input"), svar = kode.querySelector("p"), i_gang = false;

  function vent(ms) { return new Promise(function (ja) { setTimeout(ja, ms); }); }
  function tid(navn) { return parseFloat(getComputedStyle(rod).getPropertyValue(navn)) * 1000; }
  async function hash(t) {
    var b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
    return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
  }
  async function luk_op() {
    try { sessionStorage.setItem("me-ok", "1"); } catch (e) {}
    felt.blur();                                        /* lukker tastaturet på telefonen */
    if (location.hash) location.hash = "";              /* man lander altid på forsiden */
    rod.classList.add("rigtig");
    var billede = document.querySelector("#v-forside img");
    /* Venter på forsidebilledet, så det ikke hakker, men højst 4 sekunder */
    await Promise.all([vent(tid("--kode-ud") + tid("--sort")), Promise.race([billede.decode().catch(function () {}), vent(4000)])]);
    scrollTo(0, 0);
    rod.classList.add("toner"); rod.classList.remove("laast");
    await vent(tid("--ind") + 100);
    kode.remove(); rod.classList.remove("toner", "rigtig");
  }
  async function proev() {
    if (i_gang || !felt.value) return; i_gang = true;
    if (await hash(felt.value) === HASH) { luk_op(); return; }
    felt.value = ""; svar.textContent = "Wrong password";
    form.classList.remove("ryst"); void form.offsetWidth; form.classList.add("ryst"); i_gang = false;
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); proev(); });
  /* Taltastaturet på iPhone har ingen Enter-tast, så koden prøves af sig selv ved det fjerde tal */
  felt.addEventListener("input", function () { if (felt.value.length >= LAENGDE) proev(); else if (felt.value) svar.textContent = ""; });
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) felt.focus();
})();
