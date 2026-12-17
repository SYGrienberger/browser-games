// Het spel heette eerst "arena" (arena.grienberger.net). Dat adres stuurt je hierheen en geeft je
// voortgang mee in de url: #verhuis=<base64 van { "arena.v1", "arena.code", "arena.instellingen" }>.
// De sleutels in localStorage heten hier nog net zo. Dit draait vóór alles (eerste import in main.js).
const m = location.hash.match(/^#verhuis=(.+)$/);
if (m) {
  try {
    const v = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
    const hier = JSON.parse(localStorage.getItem("arena.v1") ?? "null"), daar = v["arena.v1"] ? JSON.parse(v["arena.v1"]) : null;
    // de nieuwste voortgang wint; de code hoort bij de voortgang en gaat mee
    if (daar?.ch && (!hier?.ch || (daar.t ?? 0) > (hier.t ?? 0))) {
      localStorage.setItem("arena.v1", v["arena.v1"]);
      if (v["arena.code"]) localStorage.setItem("arena.code", v["arena.code"]); else localStorage.removeItem("arena.code");
    }
    if (v["arena.instellingen"] && !localStorage.getItem("arena.instellingen")) localStorage.setItem("arena.instellingen", v["arena.instellingen"]);
  } catch { /* kapotte link: gewoon verder */ }
  history.replaceState(null, "", location.pathname + location.search);
}
