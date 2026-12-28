// Instellingen van dit apparaat (horen niet bij de voortgang en gaan niet mee met de exportcode).

const SLEUTEL = "arena.instellingen";
const STANDAARD = { geluid: true, stemmen: true, ondertitels: false, trillen: true, ranglijst: true, tips: true, vlug: false, regie: null, mooi: true, nieuws: null };
const waarden = (() => {
  try { return { ...STANDAARD, ...JSON.parse(localStorage.getItem(SLEUTEL)) }; } catch { return { ...STANDAARD }; }
})();
// oude losse sleutel van de geluidsknop
if (localStorage.getItem("arena.geluid") === "uit") { waarden.geluid = false; localStorage.removeItem("arena.geluid"); }

const luisteraars = [];
export const instelling = (k) => waarden[k];
export function zet(k, v) {
  waarden[k] = v;
  localStorage.setItem(SLEUTEL, JSON.stringify(waarden));
  for (const f of luisteraars) f(k, v);
}
export const opWijziging = (f) => luisteraars.push(f);

// Kort trillen op telefoons (als dat aan staat en kan).
export const tril = (ms = 30) => { if (waarden.trillen) navigator.vibrate?.(ms); };
