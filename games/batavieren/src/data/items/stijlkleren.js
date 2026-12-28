// Het tweede kledingstuk per gebied: een andere snit voor dezelfde prijs en dezelfde bonus als zijn tweelingstuk (als). Je
// kiest dus op smaak, niet op getallen. [id, als, naam, tekst]; de stijl (het model) heet net als het item, tenzij er een vijfde
// staat. Uitzonderingen op het tweelingstuk: het zesde.
const RIJ = {
  woud: [
    ["jagershemd", "lang", "Jagershemd", "Leer, met franjes. De regen loopt eraf, de herten ook."],
    ["vachtvest", "mouwloos", "Vachtvest", "Je armen vrij en je buik warm. Het schaap had liever andersom."],
    ["veterbroek", "broek", "Veterbroek", "Zestien veters per been. Sta op tijd op."],
    ["franjerok", "rok", "Franjerok", "Elke franje is van een andere jager. Vraag niet waar de rest is."],
    ["bastschoen", "windsels", "Bastschoenen", "Gevlochten van boombast. Bij honger kun je er soep van trekken."],
    ["bontsok", "laarzen", "Bontsokken", "Zo stil dat je zelf vergeet dat je loopt."],
    ["bladermantel", "mantel", "Bladermantel", "In het bos zie je er niets van. In een taveerne des te meer."],
    ["tandketting", "torques", "Tandketting", "Allemaal van dieren. Bijna allemaal."],
    ["verenketting", "armbanden", "Verenketting", "Van een haan die te vroeg kraaide."],
  ],
  noviomagus: [
    ["clavus", "lang", "Tuniek met banen", "Twee rode banen. Hoe breder, hoe belangrijker. Deze zijn precies breed genoeg om op te vallen."],
    ["plooirok", "rok", "Plooirok", "Veertig plooien. Ga er één keer op zitten en het zijn er drie."],
    ["calceus", "laarzen", "Calcei", "Nette stadsschoenen. De modder van Noviomagus vindt ze ook mooi."],
    ["paenula", "mantel", "Paenula", "Je hoofd erdoor en klaar. Zelfs senatoren krijgen hem niet verkeerd aan."],
    ["bulla", "torques", "Bulla", "Romeinse kinderen dragen hem tegen het boze oog. Jij tegen het boze oor."],
  ],
  castellum: [
    ["marslaars", "caligae", "Marslaarzen", "Dicht van boven. Verboden bij parades, geliefd bij regen."],
    ["penning", "phalerae", "Soldatenpenning", "Je naam staat erop. Zo weten ze wie er te laat was."],
  ],
  venen: [
    ["rietponcho", "veentrui", "Rietponcho", "Ritselt als je loopt. Eenden komen kijken."],
    ["rietrok", "veenbroek", "Rietrok", "Vers gesneden. Blijft groen als je hem water geeft."],
    ["rietmantel", "mistmantel", "Rietmantel", "Ga stilzitten en je bent een pol. Er broedt al iets in."],
  ],
  dorp: [
    ["smidshemd", "dorpshemd", "Smidshemd", "Met een lap leer ervoor. De gaatjes zijn van vonken, niet van motten."],
    ["lapjesbroek", "oogstbroek", "Lapjesbroek", "Van zeven broeken gemaakt. Ze kunnen het goed met elkaar vinden."],
    ["werkschoen", "klompschoen", "Werkschoenen", "IJzer over je tenen. Laat maar vallen, dat aambeeld."],
    ["smidsmantel", "rouwmantel", "Smidsmantel", "Dik leer met klinknagels. Aan de onderkant is hij al eens uitgegaan."],
    ["sleutelbos", "dorpsring", "Sleutelbos", "Van alle deuren in het dorp. De deuren zijn er niet meer."],
  ],
  kust: [
    ["nethemd", "vissershemd", "Nethemd", "Vangt wind, zon, en af en toe een garnaal."],
    ["touwrok", "zeemansbroek", "Touwrok", "Oud scheepstouw. Kun je altijd nog mee aanmeren."],
    ["kaplaars", "duinschoen", "Kaplaarzen", "Met omgeslagen rand. Daar past precies één gestolen haring in."],
    ["netmantel", "stormmantel", "Netmantel", "Met kurken en schelpen. Je blijft drijven, je blijft alleen niet droog."],
    ["schelpketting", "barnsteen", "Schelpenketting", "Hou hem bij je oor en je hoort de zee. Of je hartslag. Of een krab."],
    ["ankerhanger", "barnsteen", "Ankerhanger", "Zodat je niet wegwaait."],
  ],
  hoogland: [
    ["schaapsjas", "bergtrui", "Schaapsjas", "Binnenstebuiten schaap. Het schaap draagt nu niets."],
    ["kilt", "bergbroek", "Kilt", "Wat je eronder draagt, is tussen jou en de wind."],
    ["spijkerlaars", "bontlaars", "Spijkerlaarzen", "Ze houden zich vast aan het ijs. Trek ze uit voor je Gunna's vloer op gaat."],
    ["schapenvacht", "wintervel", "Schapenvacht", "Ziet er lief uit. Dat is het gevaarlijke eraan."],
    ["berenklauw", "runensteen", "Berenklauw", "Vier nagels. De beer liep de rest van zijn leven een beetje scheef, zegt men."],
  ],
  rijn: [
    ["bladhemd", "woudhemd", "Bladhemd", "In de herfst wordt hij vanzelf rood."],
    ["bladrok", "woudbroek", "Bladrok", "Elke lente een nieuwe laag. Pas op voor geiten."],
    ["wortelschoen", "woudschoen", "Bosschoenen", "Mos, met wortels om je kuiten. Sta er niet te lang mee stil."],
    ["runenmantel", "wolvenmantel", "Runenmantel", "Langs de zoom staat een spreuk. Hij gaat over wasvoorschriften.", "runenmantel", { kleur: "mantel" }],
    ["ravenmantel", "wolvenmantel", "Ravenmantel", "Van Wodans raven. Ze willen de veren ooit terug."],
    ["vlechtring", "runenring", "Gedraaide halsring", "Acht draden goud. De smid deed er een winter over, en klaagde er twee."],
  ],
  colonia: [
    ["exomis", "zijdehemd", "Exomis", "Eén schouder bloot. In Colonia heet dat mode, in het woud heet dat verkouden."],
    ["pofbroek", "ruiterrok", "Pofbroek", "Uit het oosten. Er past een tweede broek in."],
    ["krulschoen", "rijlaars", "Krulschoenen", "De punt wijst naar boven, voor als je even kwijt bent waar dat is."],
    ["chlamys", "purpermantel", "Chlamys", "Over één schouder, zoals Alexander hem droeg. Die had ook altijd een koude arm."],
    ["camee", "ridderring", "Camee", "Een gezicht in blauwe steen. Het lijkt sprekend op iemand, maar niemand weet wie."],
    ["schakelketting", "ridderring", "Zware schakelketting", "Zo zwaar dat je vanzelf een buiging maakt."],
  ],
  vetera: [
    ["palmata", "triomftuniek", "Tunica palmata", "Purper met gouden palmtakken. Alleen voor winnaars, en voor wie hem kan betalen."],
    ["galabroek", "triomfrok", "Galabroek", "Met een gouden bies. Je benen lijken er langer door, en je geduld korter."],
    ["vleugelschoen", "adelaarslaars", "Vleugelsandalen", "Net als die van Mercurius. Alleen moet je zelf lopen."],
    ["adelaarsmantel", "generaalsmantel", "Adelaarsmantel", "Met gouden vleugels op je schouders. Deuren neem je voortaan schuin."],
    ["adelaarshanger", "lauwerkrans", "Adelaarshanger", "Hij kijkt iedereen aan alsof ze nog geld schuldig zijn."],
  ],
};

// id → zijn tweelingstuk (scripts/check/verbeteren.js telt ze apart in de winkel)
export const TWEELING = Object.fromEntries(Object.values(RIJ).flat().map(([id, als]) => [id, als]));

// catalogus: de items die er al zijn; het tweelingstuk staat daarbij
export function stijlkleren(catalogus) {
  const per = Object.fromEntries(catalogus.map((i) => [i.id, i]));
  return Object.entries(RIJ).flatMap(([gebied, lijst]) => lijst.map(([id, als, naam, tekst, stijl = id, anders = {}]) => {
    const { geschiedenis: _g, buit: _b, look, ...T } = per[als] ?? {};
    if (!look) throw new Error(`data/items/stijlkleren.js: ${id} lijkt op ${als}, maar dat item is er niet`);
    return { ...structuredClone(T), id, naam, tekst, waar: [gebied], look: { ...look, stijl }, ...anders };
  }));
}
