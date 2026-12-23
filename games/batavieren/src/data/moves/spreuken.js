// De honderd spreuken: tien scholen, een per gebied, en waar je elke spreuk leert. De spreuken zelf zijn recepten in
// spel/vaardigheden/spreuken/ (daar staat bij elk ook waar je hem leert: leer); de zeven oudste staan in BRONNEN (../moves.js).
import { RECEPTEN } from "../../spel/vaardigheden/spreuken/scholen.js";

// plaats: hoe het gebied heet in "waar je hem leert"; wie: de tegenstanders van het verhaal, in volgorde
export const SCHOLEN = {
  woud: { naam: "School van het Woud", icoon: "wolvenbeet", kleur: "#7fa85a", plaats: "Het Woud", wie: ["Hrodulf", "Ansgar de stroper", "Lucius de deserteur", "Gerulf Wolfshoofd"], uitleg: "Beesten en bomen vechten met je mee." },
  noviomagus: { naam: "School van het Vuur", icoon: "vuur", kleur: "#ff8a3a", plaats: "Noviomagus", wie: ["Titus", "Gaius Ferox", "Varro", "Ursus"], uitleg: "Vlammen en as, uit het kooltje van de draak." },
  castellum: { naam: "School van het IJzer", icoon: "zwaardendans", kleur: "#a8b4c4", plaats: "Castellum", wie: ["Servius", "Wulfric", "Decimus", "Rufus"], uitleg: "Zwaarden, kettingen en schilden zonder handen eraan." },
  venen: { naam: "School van het Veen", icoon: "gifkus", kleur: "#8ac84a", plaats: "De Venen", wie: ["Oude Hemmo", "Pullo", "Brinno", "Moeder Wiske", "Moerwortel"], uitleg: "Gif, modder en lichtjes die je de verkeerde kant op lokken." },
  dorp: { naam: "School van de Geesten", icoon: "ziel", kleur: "#6ad8c0", plaats: "Het Dorp", wie: ["Pomponius de Hyena", "Wido", "Flavius Afer", "Saturninus"], uitleg: "Bloed, geesten en wat er in de put lag." },
  kust: { naam: "School van de Storm", icoon: "bliksem", kleur: "#6aa8ff", plaats: "De Kust", wie: ["Sextus Navius", "Ewout Wrakhout", "Tjalling", "Okke"], uitleg: "Zee, wind en bliksem." },
  hoogland: { naam: "School van de Winter", icoon: "winter", kleur: "#9fdcf4", plaats: "Het Hoogland", wie: ["Ruthard Steenhand", "Oude Gunna", "Cornelius Vulpes", "Adelmar"], uitleg: "IJs, steen en oude bergen." },
  rijn: { naam: "School van de Runen", icoon: "raaf", kleur: "#b86ae8", plaats: "Over de Rijn", wie: ["Ulfhednar", "Sigrun", "Quintus Rebilus", "Nidhögg"], uitleg: "Runen, raven en de grillen van Wodan." },
  colonia: { naam: "School van de Zon", icoon: "zonnestraal", kleur: "#ffd84a", plaats: "Colonia", wie: ["Publius Venenus", "Spiculus", "Severus Ferro", "Draco"], uitleg: "Zon, sterren en de goden van Rome." },
  vetera: { naam: "School van de Schaduw", icoon: "nachtmes", kleur: "#8a6ad0", plaats: "Vetera", wie: ["Wulfric", "Ulfhednar", "Sigrun", "Brinno", "Calvus"], uitleg: "Schaduw, tijd en het lot." },
};
const MISSIE = { tuniek: "De tuniek van Hrodulf", zwaard: "Het zwaard van Decimus", wacht: "De laatste wacht", koe: "De koe van Hemmo", snoet: "Snoet is weg", fles: "De kaart in de fles", mijnlicht: "Licht in de mijn", waterval: "De smid achter het water", drinkgelag: "Het drinkgelag", veteranen: "Terug in de arena", zegel: "Het schip van Calvus", tempel: "De leeuw van Magusanus" };
const RAID = { draak: "Smeul ontwaakt", moerwortel: "Moerwortel", wadworm: "De Wadworm", nidhogg: "Nidhögg", magusanus: "Magusanus" };
function waar(g, L) {
  const { plaats, wie } = SCHOLEN[g];
  if (L.missie) return `${plaats}, missie ${MISSIE[L.missie]}`;
  if (L.raid) return `${plaats}, raid ${RAID[L.raid]}`;
  if (L.vrij) return `${plaats}: win ${L.vrij === 1 ? "een vrij gevecht" : `${L.vrij} vrije gevechten`}`;
  return L.rol ? `${plaats}: een spreukrol in het kamp, ${L.rol} sestertii` : `${plaats}: ${wie[L.n]}`;
}
export const SPREUKBRONNEN = Object.fromEntries(Object.entries(RECEPTEN).flatMap(([gebied, lijst]) => Object.entries(lijst).map(([id, R]) => [id, { gebied, ...R.leer, waar: waar(gebied, R.leer), les: R.tekst }])));
