// De tutorial: tips uit data/lessen.js, elk één keer. Wat je al zag, staat in save.gezien ("les:id").
//
//   toonLes([[id, bij, { kant, blijf, hoog }?], …])   de eerste die je nog niet zag; na Oké de volgende. Lege regels
//                                 (null) mogen. bij(): de knop waar hij over gaat. Geeft { weg } of null.
//   geleerd(id) / leerde(id)      zag je hem al / nu wel
//   opnieuw()                     alle tips komen weer langs (Meer: Tips weer aanzetten)
import { save, bewaar, DEMO } from "./opslag.js";
import { instelling, zet } from "./instellingen.js";
import { LESSEN } from "../data/lessen.js";
import { wijzer } from "../ui/onderdelen.js";

// in de demo alleen met &les: anders staat er op elk plaatje een tip
const AAN = !DEMO || new URLSearchParams(location.search).has("les");
export const geleerd = (id) => !AAN || !instelling("tips") || !!save.gezien?.[`les:${id}`];
export function leerde(id) { (save.gezien ??= {})[`les:${id}`] = true; bewaar(); }
export function opnieuw() { for (const k of Object.keys(save?.gezien ?? {})) if (k.startsWith("les:")) delete save.gezien[k]; if (save) bewaar(); }

let nu = null;
export function toonLes(rij) {
  nu?.weg(); nu = null;
  const i = rij.findIndex((l) => l && !geleerd(l[0])); if (i < 0) return null;
  const [id, bij, opties] = rij[i];
  return (nu = wijzer({ tekst: LESSEN[id], bij, ...opties,
    // drukt hij op de knop zelf, dan begrijpt hij het; de volgende tip komt een andere keer
    oke: (gedrukt) => { nu = null; leerde(id); if (!gedrukt) toonLes(rij.slice(i + 1)); },
    uit: () => { nu = null; zet("tips", false); } }));
}
// De zichtbare knop met deze sneltoets; zijn het er twee (staand: een bordje en een tegel), dan de grootste.
export const metToets = (scherm, toets) => () => [...scherm.querySelectorAll(`[data-toets~="${toets}"]`)].map((k) => [k, k.offsetWidth * k.offsetHeight * (k.closest(".stage") ? 0.1 : 1)]).filter(([k]) => k.getClientRects().length).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
