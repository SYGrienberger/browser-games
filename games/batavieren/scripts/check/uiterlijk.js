import "./hulp/scherm.js";
import { faal } from "./hulp.js";

// het uiterlijk: elk kapsel en elke baard met elke helm en mantel, en elke keuze van de maker, bouwt zonder kapotte
// maten; een oude save zonder de nieuwe velden blijft geldig en een kapsel op slot blijft dicht
{
  const { buildFigure, LAYERS } = await import("../../src/spel/figuur.js"), { UITERLIJK, uiterlijkGeldig, kapselOpen, willekeurig } = await import("../../src/spel/uiterlijk.js");
  const oud = { huid: 2, lengte: 1, buik: 1, schouders: 2, kapsel: "knot", haarkleur: 3, baard: "kort" };
  const bouwt = (ch, extra, wat) => {
    const rig = buildFigure({ ch, haar: { id: ch.kapsel, kleur: "#c0581e" }, baard: { id: ch.baard }, ...extra });
    rig.root.traverse((m) => { if (m.isMesh && !m.geometry.attributes.position.array.every(Number.isFinite)) faal(`uiterlijk: kapotte vorm bij ${wat}`); });
    return rig;
  };
  const kapsels = Object.keys(LAYERS.haar.items), helmen = Object.entries(LAYERS.helm.items).map(([id, m]) => (m.als ? { id: m.als, stijl: id } : { id })), mantels = Object.entries(LAYERS.mantel.items).map(([id, m]) => (m.als ? { id: m.als, stijl: id } : { id }));
  for (const kapsel of kapsels) helmen.forEach((helm, i) => { const mantel = mantels[i % mantels.length]; bouwt({ ...oud, kapsel }, { helm, mantel }, `${kapsel} met ${helm.stijl ?? helm.id} en ${mantel.stijl ?? mantel.id}`); });
  for (const u of UITERLIJK) for (const id of u.kleuren ? u.kleuren.keys() : u.keuzes.map((k) => k.id)) { const ch = { ...oud, [u.veld]: id }; if (!uiterlijkGeldig(ch)) faal(`uiterlijk: ${u.veld} ${id} is niet geldig`); bouwt(ch, {}, `${u.veld} ${id}`); }
  if (!uiterlijkGeldig(oud)) faal("uiterlijk: een oude save is niet meer geldig");
  if (bouwt(oud, {}, "oud").P.muscle !== 0.85) faal("uiterlijk: een oude save met brede schouders is zijn spieren kwijt");
  if (uiterlijkGeldig({ ...oud, kapsel: "bestaat-niet" }) || uiterlijkGeldig({ ...oud, neus: 99 })) faal("uiterlijk: een keuze die niet bestaat is geldig");
  if (kapselOpen({ slot: { open: (s) => s.winst > 5 } }, { winst: 1 }) || !kapselOpen({ slot: { open: (s) => s.winst > 5 } }, { winst: 6 }) || !kapselOpen({}, null)) faal("uiterlijk: het slot op een kapsel werkt niet");
  for (let i = 0; i < 50; i++) if (!uiterlijkGeldig(willekeurig((n) => Math.floor(Math.random() * n), null))) faal("uiterlijk: de dobbelsteen gooit iets dat niet bestaat");
}
