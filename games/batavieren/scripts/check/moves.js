// Moves (data/moves.js): waar je ze leert, wat ze van je uitrusting vragen, kiezen, en of de server het eens is.
import { MOVESETS, SCHOLEN, rollenBij, BRONNEN, ALLE_MOVES, MAX_GEKOZEN, leer, metBeloning, moveBij, past, eisTekst, vulMoves } from "../../src/spel/moves.js";
import { VAARDIGHEDEN } from "../../src/spel/vaardigheden.js";
import { faal, train, winkans, opWeg } from "./hulp.js";
import { naGevecht } from "../../src/spel/tocht.js";
import { telKlussen } from "../../src/spel/prikbord.js";
import { vulAan, vechtwaarden, draagtNu, ITEMS } from "../../src/spel/winkel.js";
import { geef } from "../../src/spel/inventaris.js";
import { Nee, handel } from "../../src/spel/handelingen.js";
import { levelVan, geefXp } from "../../src/spel/level.js";
import { STAD } from "../../src/data/verhaal.js";
import { MISSIES } from "../../src/data/missies.js";
import { REGELS } from "../../src/data/gevechten.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { toeval } from "../../src/spel/toeval.js";
import { kiesActie } from "../../src/spel/ai.js";
import { xpUit } from "../../src/data/ervaring.js";
import { ICON } from "../../src/ui/pixel.js";
import fs from "node:fs";

const wil = (ok, m) => ok || faal(m), nee = (f, m) => { try { f(); faal(m); } catch (e) { if (!(e instanceof Nee)) throw e; } };
const kies = (s, gekozen) => { for (const id of gekozen) leer(s, id); handel(s, "moves", { gekozen }); return s; };

{ // ---- elke move is af: bron, eis, een eigen icoon en een eigen animatie (die laatste als tekst: daar hoort een scherm bij)
  const map = new URL("../../src/schermen/gevecht/animaties/move/", import.meta.url);
  const beeld = fs.readdirSync(map).filter((f) => f.endsWith(".js")).map((f) => fs.readFileSync(new URL(f, map), "utf8")).join("\n");
  for (const [sid, M] of Object.entries(MOVESETS)) for (const id of M.moves) {
    const V = VAARDIGHEDEN[id], B = BRONNEN[id];
    if (V?.set !== sid) { faal(`move ${id} staat niet (goed) in VAARDIGHEDEN`); continue; }
    wil(B?.waar && B.les, `move ${id} is nergens te leren (BRONNEN)`);
    wil(!B?.missie || MISSIES[B.missie]?.gebied === B.gebied, `move ${id}: missie ${B?.missie} bestaat niet in ${B?.gebied}`);
    wil(V.eis && eisTekst(id), `move ${id} vraagt niets van je uitrusting`);
    wil(ICON[V.icoon], `move ${id}: icoon ${V.icoon} bestaat niet`);
    wil(V.recept || new RegExp(`^  ${id}: \\{`, "m").test(beeld), `move ${id} heeft geen eigen animatie (animaties/move/)`);
  }
  const iconen = ALLE_MOVES.map((id) => VAARDIGHEDEN[id].icoon);
  wil(new Set(iconen).size === iconen.length, "twee moves hebben hetzelfde icoon");
  for (const id of Object.keys(BRONNEN)) wil(ALLE_MOVES.includes(id), `BRONNEN.${id}: die move bestaat niet`);
  // verspreid over het spel: elk gebied geeft er ongeveer evenveel, en nergens leer je er twee tegelijk
  for (const g of Object.keys(REGELS)) { const n = Object.values(BRONNEN).filter((B) => B.gebied === g).length; wil(n >= 9 && n <= 14, `${g} leert je ${n} moves (9 tot 14)`); }
  const plekken = Object.values(BRONNEN).map((B) => `${B.gebied}:${["missie", "n", "golf", "vrij", "raid", "rol"].filter((k) => B[k] !== undefined).map((k) => k + B[k])}`);
  wil(new Set(plekken).size === plekken.length, "twee moves zijn op dezelfde plek te leren");
}
{ // ---- een spreukrol: alleen waar je al bent, één keer, en je betaalt hem
  const s = vulAan({ goud: 100 }), rol = rollenBij(s, "woud")[0], prijs = BRONNEN[rol].rol;
  handel(s, "leer", { move: rol });
  wil(s.goud === 100 - prijs && s.moves.geleerd.join() === rol && !rollenBij(s, "woud").includes(rol), "een spreukrol kopen klopt niet");
  nee(() => handel(s, "leer", { move: rol }), "leer: dezelfde rol twee keer kopen lukt"); wil(s.goud === 100 - prijs, "een rol die je al kent kost toch geld");
  nee(() => handel(s, "leer", { move: "wolvenbeet" }), "leer: een spreuk kopen die geen rol is lukt");
  nee(() => handel(s, "leer", { move: "constructor" }), "leer: een onbekende move kopen lukt");
  s.goud = 1e6; nee(() => handel(s, "leer", { move: rollenBij(s, "vetera")[0] }), "leer: een rol kopen in een gebied waar je nog niet bent lukt");
  s.goud = prijs - 1; nee(() => handel(s, "leer", { move: rollenBij(s, "woud")[0] }), "leer: te duur lukt toch");
  // vrije gevechten en raids tellen ook, en je hoort het vooraf
  const v = vulAan({ voortgang: { woud: 4 }, vrij: { woud: { w: 2, p: 2 } }, raids: { draak: 1 } });
  wil(v.moves.geleerd.includes("hertensprong") && v.moves.geleerd.includes("drakenhart") && !v.moves.geleerd.includes("zwijnenstorm"), "spreuken uit vrije gevechten of raids kloppen niet");
  wil(moveBij(v, "woud", "vrij") === "zwijnenstorm" && moveBij(v, "venen", { modus: "raid", id: "moerwortel" }) === "moerreus", "moveBij kent vrije gevechten of raids niet");
}
{ // ---- leren: uit je voortgang (ook met terugwerkende kracht), nooit vanzelf mee, en maar één keer nieuw
  wil(!vulAan({}).moves.geleerd.length, "een nieuwe strijder kent al moves");
  const s = vulAan({ voortgang: { woud: 2 } });
  wil(moveBij(s, "woud", 2) === "speerdans" && !moveBij(s, "woud", 1), "moveBij wijst de verkeerde move aan");
  const wint = () => metBeloning(s, () => { s.voortgang.woud = 3; return { goud: 0 }; });
  wil(wint().moves?.join() === "speerdans" && !s.moves.gekozen.length, "je leert speerdans niet van Lucius, of hij gaat vanzelf mee");
  wil(!wint().moves, "een move is twee keer nieuw");
  const oud = vulAan({ voortgang: { woud: 4, noviomagus: 4 }, vlaggen: { "missie:draak": true }, overleven: { beste: 7, run: null } });
  for (const id of ["speerdans", "berserkergang", "aardbeving", "vuurbal", "ijzerenadem"]) wil(oud.moves.geleerd.includes(id), `een oude save kent ${id} niet`);
  wil(!oud.moves.geleerd.includes("vuistenregen") && !oud.moves.geleerd.includes("bloedhaal"), "een oude save kent moves die hij niet verdiende");
}
{ // ---- kiezen: alleen wat je kent, hoogstens drie, geen dubbele
  const s = vulAan({ voortgang: { woud: 4 } });
  nee(() => handel(s, "moves", { gekozen: ["handpalm"] }), "moves: een move meenemen die je niet kent lukt");
  for (const id of ALLE_MOVES) leer(s, id);
  wil(!leer(s, "handpalm") && !leer(s, "doorsteek") && !s.moves.gekozen.length, "leer() klopt niet");
  nee(() => handel(s, "moves", { gekozen: ALLE_MOVES.slice(0, MAX_GEKOZEN + 1) }), "moves: te veel moves meenemen lukt");
  nee(() => handel(s, "moves", { gekozen: ["handpalm", "handpalm"] }), "moves: twee keer dezelfde move lukt");
  handel(s, "moves", { gekozen: ["wervelschop", "ijzerenadem"] });
  wil(s.moves.gekozen.join() === "wervelschop,ijzerenadem", "moves: kiezen werkt niet");
}
{ // ---- je uitrusting: elke move is te gebruiken, en doet niet mee als je draagt wat er niet bij past
  const mee = (s, id) => vechtwaarden(s, s.aan).vaardigheden.includes(id);
  const draag = (s, slot, wie) => { const it = ITEMS.find((i) => i.slot === slot && wie(i)); if (it) s.aan[slot] = geef(s, it.id).uid; return s; };
  const s = kies(vulAan({}), ["speerdans", "bloedhaal", "schildstoot"]);
  draag(s, "wapen", (i) => i.look?.id === "framea"); wil(mee(s, "speerdans") && !mee(s, "bloedhaal"), "met een speer hoort speerdans mee te doen en bloedhaal niet");
  draag(s, "wapen", (i) => i.look?.id === "gladius"); wil(!mee(s, "speerdans") && mee(s, "bloedhaal"), "met een zwaard hoort bloedhaal mee te doen en speerdans niet");
  s.aan.schild = geef(s, "geen-schild").uid; wil(!mee(s, "schildstoot"), "schildstoot werkt zonder schild");
  const kan = new Set(), stukken = (slot) => [null, ...ITEMS.filter((i) => i.slot === slot)], t = vulAan({});
  for (const slot of ["wapen", "schild", "pantser", "mantel", "sieraad", "afstand"]) for (const it of stukken(slot)) { const u = { ...t.aan }; if (it) u[slot] = geef(t, it.id).uid; for (const id of ALLE_MOVES) if (past(id, draagtNu(t, u))) kan.add(id); }
  const zwaar = { ...t.aan }; for (const it of ITEMS.filter((i) => i.zwaar)) zwaar[it.slot] = geef(t, it.id).uid;
  for (const id of ALLE_MOVES) if (past(id, draagtNu(t, zwaar))) kan.add(id);
  for (const id of ALLE_MOVES) wil(kan.has(id), `${id} is met geen enkel stuk te gebruiken`);
}
{ // ---- het grootboek neemt moves nooit uit de save over: ze volgen uit wat de server zelf bijhoudt
  const { aangevuld, grootboekVan: gv, metGrootboek: mg, eersteBoek } = await import("../../src/spel/grootboek.js");
  const s = vulAan({}); for (const id of ALLE_MOVES) leer(s, id);
  const boek = gv(vulAan({})); delete boek.moves; aangevuld(boek, s);
  wil(!boek.moves?.geleerd?.length && !mg(s, boek).moves.geleerd.length, "moves uit een (vervalste) save komen in het grootboek");
  const e = eersteBoek({ ...s, ervaring: 1e6, punten: { kracht: 25 }, kisten: ["legioenskist"] });
  wil(!e.moves.geleerd.length && !e.kisten.length && !e.punten.kracht && levelVan(e.ervaring) <= 20, "moves, kisten, punten of xp uit een (vervalste) eerste save komen in het grootboek");
  // de server rekent gevechten met moves precies zo uit als het spel, ook wat je ervan leert
  const { begin, beoordeel } = await import("../../worker/scheidsrechter.js"), { soortVan, uitkomstVan } = await import("../../src/data/gevechten.js");
  let gelijk = 0, geleerd = 0; const gebruikt = new Set(), TRIO = [["wervelschop", "ijzerenadem", "drukpunt"], ["speerdans", "schildstoot", "berserkergang"], ["wintergreep", "ravenzwerm", "wortelstrik"], ["vuurbal", "bliksemschicht", "zielendief"]];
  for (let i = 0; i < 12; i++) {
    const data = vulAan({ v: 5, ch: { naam: "M" }, verhaal: "klaar", voortgang: { woud: 4, noviomagus: 3 }, vrij: {}, vlaggen: {}, overleven: { beste: 0, run: null } });
    for (const slot of ["mantel", "sieraad"]) data.aan[slot] = geef(data, ITEMS.find((x) => x.slot === slot && x.prijs).id).uid;
    opWeg(data, "noviomagus", 3); kies(data, TRIO[i % 4]); train(data, { kracht: 6, uithouding: 4 });
    const bk = gv(data), { lopend, antwoord } = begin(data, bk, "noviomagus", 3, 300 + i), g = maakGevecht(antwoord.opzet), r = toeval(i);
    while (!g.klaar && g.log.length < 1500) { const x = g.s[g.beurt]; doe(g, x.besturing === "speler" ? kiesActie({ ...g, rndAi: r }, x.id) : kiesActie(g, x.id)); }
    for (const a of g.log) if (a.wie === "a" && VAARDIGHEDEN[a.type]?.set) gebruikt.add(a.type);
    const eigen = mg(data, bk), uit = uitkomstVan(g), had = eigen.moves.geleerd.length;
    geefXp(eigen, xpUit(eigen, "noviomagus", 3, uit)); telKlussen(eigen, "noviomagus", 3, uit, Date.now()); naGevecht(eigen, "noviomagus", 3, uit); soortVan("noviomagus", 3).verwerk(eigen, uit);
    if (eigen.moves.geleerd.length > had) geleerd++;
    const norm = (b) => JSON.stringify({ ...b, soul: null, vlaggen: Object.keys(b.vlaggen ?? {}).sort() });
    if (norm(beoordeel(lopend, bk, g.log).boek) === norm(gv(eigen))) gelijk++;
  }
  wil(gelijk === 12, `scheidsrechter rekent gevechten met moves anders (${gelijk}/12)`);
  wil(gebruikt.size >= 8, `in gevechten met moves worden er maar ${gebruikt.size} gebruikt (${[...gebruikt].join(", ")})`);
  console.log(`  server en spel gelijk: ${gelijk}/12 · ${gebruikt.size} verschillende moves gebruikt · ${geleerd}× Aardbeving geleerd van Ursus`);
}
{ // ---- een monnik met blote handen is beter dan alleen vuisten, maar geen wondermiddel (de rest: npm run balans -- --moves)
  const nieuw = () => train(vulAan({ ch: { naam: "M" } }), { kracht: 2, beh: 2 }), kaal = nieuw(), monnik = nieuw();
  kaal.aan.wapen = monnik.aan.wapen = "geen-wapen"; kies(vulMoves(monnik), ["handpalm", "vuistenregen", "drukpunt"]);
  const k0 = winkans(kaal, 1, 800), k1 = winkans(monnik, 1, 800), kf = winkans(nieuw(), 1, 800);
  console.log(`  tegen ${STAD[1].naam}: blote vuisten ${k0}%, monnik (3 moves) ${k1}%, met framea ${kf}%`);
  wil(k1 >= k0 + 8 && k1 >= kf - 20, "de moves van de monnik helpen te weinig");
  wil(k1 <= kf + 20, "de moves van de monnik zijn te sterk");
}
