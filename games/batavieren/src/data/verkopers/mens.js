// Een verkoper kort opschrijven: naam, stem, [huid, lengte, buik, schouders], [kapsel, kleur], baard en zijn kleren.
// Kleren: ["model", kleur, rand] of "model:stof". Puur.
export function mens(naam, stem, [huid, lengte, buik, schouders], [haar, kleur], baard, kleren, ch = {}) {
  const uit = {};
  for (const [slot, k] of Object.entries(kleren)) {
    if (Array.isArray(k)) uit[slot] = { id: k[0], ...(k[1] ? { kleur: k[1] } : {}), ...(k[2] ? { trim: k[2] } : {}) };
    else { const [id, stof] = k.split(":"); uit[slot] = { id, ...(stof ? { stof } : {}) }; }
  }
  return { naam, stem, look: { ch: { huid, lengte, buik, schouders, ...ch }, haar: { id: haar, kleur }, baard: { id: baard }, wapen: { id: "geen" }, ...uit } };
}
