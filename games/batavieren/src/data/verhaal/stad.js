// Gebied 2, Noviomagus: de teksten rond de gevechten in de arena (de tegenstanders staan in STAD, data/verhaal.js).
// Je komt voor het eerst in Noviomagus aan, met de ronselaar (zie data/gebied/noviomagus.js, aankomst).
export const AANKOMST = {
  poort: "Een halve dag loop je achter de ronselaar aan, langs de Waal. Dan zie je het liggen: Noviomagus.",
  markt: "Stenen huizen, rode daken en een markt vol Romeinen. Het ruikt er naar vis, wijn en paardenmest.",
  r1: "\"Welkom in de stad, Batavier. Hier betalen ze in zilver, niet in eikels.\"",
  r2: "\"Daar is de wapensmid, daar de kleermaakster. IJzer krijgt een Bataaf niet meer, sinds de opstand. Maar brons snijdt ook.\"",
  r3: "\"En daar, achter de markt, staat de arena. Titus wacht al in het zand. Kom als je klaar bent.\"",
  weg: "De ronselaar verdwijnt in de drukte. Voor het eerst sta je alleen in een Romeinse stad.",
};

// Na je eerste gevecht in de arena kijkt er iemand mee. Wie hij is, hoor je pas in Castellum (VERHAAL.md: Wulfric).
export const PUBLIEKSMAN = {
  kijkt: "Op de voorste rij staart een man je aan. Een Bataaf, net als jij. Hij juicht niet.",
  zegt: "\"Ik ken dat gezicht. Van vorig jaar. Maar waarvan…?\"",
  weg: "Als je nog eens kijkt, is zijn plek leeg.",
};

// Ursus is verslagen. Daarna haalt Rome je op: de ronselaar stelt je voor aan Marcus Varro.
export const STADEINDE = {
  val: "Ursus wankelt. Dan valt hij, zo lang als hij is, in het zand.",
  stil: "Het is even doodstil. Dan ontploft de arena.",
  ursus: "\"Goed gevochten, kleine Batavier. Ze roepen nu jouw naam.\"",
  ronselaar1: "\"Een nieuwe kampioen! Ik wist het al vanaf het woud.\"",
  ronselaar2: "\"Geniet er maar van. Want Rome heeft weer Bataven nodig. En ik krijg betaald per stuk.\"",
  varro: "Van de andere kant stapt een bekende het zand in. Centurio Marcus Varro, dit keer zonder helm.",
  // zijn eerste zin hangt af van wat je na jullie gevecht deed (data/keuzes.js)
  opVarro: {
    respect: "\"Jij had me kunnen vernederen. Dat deed je niet. Zulke mannen wil ik in mijn centurie.\"",
    verneder: "\"Je voet stond op mijn helm. Straks sta jij onder mijn bevel. Ik verheug me erop.\"",
  },
  oproep: "\"De opstand is voorbij. Elke Bataaf die kan vechten, dient weer voor Rome. Jij dus ook.\"",
  ijzer: "\"Morgen vertrek je naar Castellum. In het leger draag je ijzer. Dat mag je zelf betalen.\"",
  slot: "Het was geen uitnodiging. Het was een bevel.",
};
