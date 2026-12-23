// De makker die met je meeloopt (spel/makkers.js: mee) helpt je één keer per gevecht, en het kost je beurt. Hij staat niet in
// de ring: je roept hem, hij doet zijn ding, en hij is weer weg. strijder.hulp = { id, op } (gezet door bouwOpzet, data/gevechten.js).
//   naam   wat hij doet; uitleg in één zin
//   mag    (ik, hij) → nu zinvol? anders: waarom niet
//   doe    (M, ik, hij, g, ev): M is dezelfde gereedschapskist als van een vaardigheid (motor.js)
import { motorVoor } from "./motor.js";
import { verlies, valt } from "./klap.js";
import { schuifPubliek } from "./veld.js";

export const HULP = {
  titus: { naam: "Brood", uitleg: "Titus gooit je een brood toe: +25% leven en +20 uithouding.", mag: (ik) => ik.hp < ik.maxHp || ik.sta < ik.maxSta, anders: "Je hebt geen honger",
    doe: (M, ik) => M.herstel(ik, { hp: ik.maxHp * 0.25, sta: 20 }) },
  felix: { naam: "Afleiden", uitleg: "Felix rent gillend voorbij: je tegenstander slaat een beurt over, en jij haalt vast uit: je volgende klap is 60% harder.", mag: (ik, hij) => !!hij && !hij.verdoofd, anders: "Hij kijkt al niet",
    doe: (M, ik, hij) => { M.suf(hij); M.lading(0.6); } },
  decimus: { naam: "Schild", uitleg: "Decimus houdt zijn schild voor je: van de volgende klap komt nog maar een kwart door.", mag: (ik) => !ik.afgedekt, anders: "Zijn schild staat er al",
    doe: (M, ik) => { ik.afgedekt = true; M.schild(); } },
  gerulf: { naam: "Zakkenrollen", uitleg: "Gerulf steelt een drankje uit zijn riem: +1 drankje, en je mag meteen drinken.", mag: (ik, hij) => !!hij && ik.drank != null, anders: "Er valt niets te halen",
    doe: (M, ik) => { ik.drank++; delete ik.afkoel?.drink; } },
  tammo: { naam: "Struikelen", uitleg: "Tammo steekt zijn been uit: hij valt en slaat een beurt over. Hij verliest 30 uithouding, loopt mank en slaat slapper.", mag: (ik, hij) => !!hij, anders: "Er is niemand",
    doe: (M, ik, hij) => { M.suf(hij); M.moe(hij, 30); M.raakt(hij, "mank"); M.raakt(hij, "zwak"); } },
  ebbo: { naam: "Bijl", uitleg: "Ebbo gooit zijn bijl. Hij mist nooit.", mag: (ik, hij) => !!hij, anders: "Er is niemand",
    doe(M, ik, hij, g, ev) { const e = ev.at(-1), n = Math.max(1, Math.round(Math.min(hij.maxHp * 0.15, ik.maxHp * 0.22))); e.schade = n; const na = []; verlies(g, hij, n, na); ev.push(...na); valt(g, ik, hij, ev); } },
};
export function hulpOptie(ik, hij) {
  const H = HULP[ik.hulp.id], mag = !ik.hulp.op && H.mag(ik, hij);
  return { mag: !!mag, naam: ik.hulp.naam, icoon: "vrienden", uitleg: H.uitleg, doet: H.naam, waarom: ik.hulp.op ? "Hij heeft al geholpen" : H.anders };
}
export function hulp(g, ik, hij, ev) {
  ik.hulp.op = true;
  ev.push({ type: "hulp", wie: ik.id, id: ik.hulp.id, naam: ik.hulp.naam, ...(hij ? { doel: hij.id } : {}) });
  HULP[ik.hulp.id].doe(motorVoor(g, ik, hij, ev), ik, hij, g, ev);
  schuifPubliek(g, ik, 6, ev, `${ik.hulp.naam} schiet je te hulp!`);
}
