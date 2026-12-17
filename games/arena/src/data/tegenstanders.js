// Startuitrusting van de speler en de tegenstanders in de arena (oplopend in zwaarte).
export const START = {
  stats: { hp: 60, sta: 60, kracht: 4, beh: 5, pantser: 0, charisma: 4 },
  uitrusting: {
    boven: { id: "tuniek", kleur: "#3f8f46", trim: "#d9b44a" }, onder: { id: "ruit", kleur: "#d9b44a" },
    schoenen: { id: "sandalen" }, wapen: { id: "framea" }, schild: { id: "rond", patroon: "half", kleur: "#3f8f46", kleur2: "#d9b44a" },
  },
};

export const TEGENSTANDERS = [
  {
    naam: "Titus de Rekruut", titel: "Romeinse rekruut, eerste keer in de arena",
    ch: { huid: 3, lengte: 0, buik: 1, schouders: 0 }, haar: { id: "kort", kleur: "#2e2624" }, baard: { id: "stoppel" },
    uitrusting: { boven: { id: "tuniek", kleur: "#b8323a", trim: "#e8b830" }, onder: { id: "lendendoek", kleur: "#e4dcc6" }, schoenen: { id: "sandalen" }, helm: { id: "kap" }, wapen: { id: "gladius" }, schild: { id: "scutum", kleur: "#c8323c", kleur2: "#e8b830" } },
    stats: { hp: 50, sta: 55, kracht: 3, beh: 4, pantser: 0, charisma: 2 }, beloning: 25,
  },
  {
    naam: "Gaius Ferox", titel: "Gladiator uit Gallië",
    ch: { huid: 1, lengte: 2, buik: 2, schouders: 2 }, haar: { id: "kaal", kleur: "#5a3a24" }, baard: { id: "kort" },
    uitrusting: { boven: { id: "bloot" }, onder: { id: "korte", kleur: "#2f5d8a" }, schoenen: { id: "windsels" }, pantser: { id: "leer" }, sieraad: { id: "armbanden" }, wapen: { id: "bijl" }, schild: { id: "rond", patroon: "ring", kleur: "#2f5d8a", kleur2: "#e4dcc6" } },
    stats: { hp: 70, sta: 55, kracht: 5, beh: 3, pantser: 1, charisma: 4 }, beloning: 40,
  },
  {
    naam: "Centurio Marcus Varro", titel: "Veteraan van het Tiende Legioen",
    ch: { huid: 4, lengte: 1, buik: 0, schouders: 1 }, haar: { id: "kort", kleur: "#b8b4ae" }, baard: { id: "geen" },
    uitrusting: { boven: { id: "tuniek", kleur: "#b8323a", trim: "#e8b830" }, onder: { id: "lendendoek", kleur: "#e4dcc6" }, schoenen: { id: "sandalen" }, pantser: { id: "lorica" }, helm: { id: "galea" }, wapen: { id: "gladius" }, schild: { id: "scutum", kleur: "#c8323c", kleur2: "#e8b830" } },
    stats: { hp: 80, sta: 65, kracht: 6, beh: 6, pantser: 2, charisma: 3 }, beloning: 70,
  },
];

const BLOK = { scutum: 0.3, rond: 0.45, geen: 0.75 };
// Tegenstander nummer n (0, 1, 2, …). Na de laatste komen ze terug voor een revanche, steeds sterker.
export function tegenstander(n) {
  const t = TEGENSTANDERS[n % TEGENSTANDERS.length], ronde = Math.floor(n / TEGENSTANDERS.length);
  const k = 1 + ronde * 0.25, st = t.stats;
  return {
    ...t, naam: ronde ? `${t.naam} ${["", "II", "III", "IV", "V"][Math.min(ronde, 4)] || ronde + 1}` : t.naam,
    titel: ronde ? `${t.titel}: revanche` : t.titel,
    stats: { ...st, hp: Math.round(st.hp * k), sta: Math.round(st.sta * k), kracht: st.kracht + ronde, beh: st.beh + ronde, blok: BLOK[t.uitrusting.schild?.id ?? "geen"] },
    beloning: Math.round(t.beloning * k),
  };
}
