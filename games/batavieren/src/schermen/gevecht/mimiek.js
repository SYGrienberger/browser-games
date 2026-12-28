// Wat er op de gezichten te lezen is in een gevecht (spel/figuur/mimiek.js tekent het): pijn als hij geraakt wordt, tanden
// op elkaar als hij uithaalt, bang als hij er bijna geweest is, brullen als hij uitdaagt (animaties/uitdagen.js), en juichen als zijn ploeg wint.
const PIJN = 520, BANG = 0.25;                            // zo lang doet het zeer (ms); onder dit deel van zijn leven is hij bang

export function maakMimiek(B) {
  const stemming = (f, x, nu) => {
    if (x.hp <= 0 && f.val > 0.1) return "neer";
    if (f.flits > 0.9) f.pijn = nu + PIJN;
    if (nu < (f.pijn ?? 0)) return "pijn";
    if (f.brult) return "brul";
    if (B.g.klaar && x.hp > 0) return B.g.klaar === x.team ? "juich" : "bang";
    if (B.ruimte.nu()?.[0] === f && !f.adem) return "inspanning";
    return x.hp / (x.maxHp ?? x.hp) < BANG ? "bang" : "gewoon";
  };
  B.mimiek = { frame(nu) { for (const [id, f] of Object.entries(B.F)) if (B.g.s[id]) f.stemming = stemming(f, B.g.s[id], nu); } };
}
