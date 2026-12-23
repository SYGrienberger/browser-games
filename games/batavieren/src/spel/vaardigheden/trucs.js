// Trucs: elke verhaalvechter heeft er één (T.truc in data/verhaal*), en op elke truc past een antwoord. Een truc is een
// vaardigheid die hij aankondigt en dan ook echt doet (ai.js: hij bedenkt zich niet), of een gewoonte die altijd geldt.
// Doorzie je hem, dan staat hij open. Er zijn acht soorten; een nieuwe truc is een regel in TRUCS.
//
//   soort      wat hij doet                                         het antwoord
//   laad       een beurt opladen, dan een enorme klap               schop hem: hij wankelt een beurt (of loop weg)
//   storm      hij rent op je af en slaat je omver                  verdedig: hij botst op je af
//   schijn     een schijnaanval die dwars door je dekking gaat      verdedig niet
//   greep      hij grijpt wie binnen bereik (ver) staat             stap achteruit
//   worp       hij springt achteruit en gooit iets                  kom vlak voor hem staan
//   adem       hij neemt even tijd en wordt sterker                 raak hem nu
//   riposte    gewoonte: slaat altijd terug na een blok             schop hem uit zijn dekking, of wacht
//   geheugen   gewoonte: kent je vorige aanval                      wissel af
//
// ziet: wat je boven zijn hoofd ziet; tegen: de tip (na de eerste keer raak, en voor je volgende gevecht);
// bij: wat er na een rake klap nog gebeurt (m, treffer).
const rond = (n) => Math.max(1, Math.round(n));
const gemiddeld = (m) => (m.ik.W.schade[0] + m.ik.W.schade[1]) / 2 + m.ik.kracht * 0.5;
const dicht = (m) => m.hij && m.afstand(m.hij) <= m.ik.W.bereik;

const SOORT = {
  laad: {
    icoon: "vuist", antwoord: ["schop", "terug"], tegen: "Schop hem voordat hij uithaalt.",
    ai: (m) => (dicht(m) ? 5 : 0),
    doe(m, T) {
      if (!m.ik.laadt) return m.laadt();
      m.laatLos();
      if (m.afstand(m.hij) > m.ik.W.bereik) return m.truc("doorzien", "Hij slaat in de lucht!");
      m.truc("raak"); const e = m.klap(m.hij, { maal: T.maal ?? 2.1, kans: 0.95, zwaar: true, anim: "zwaar" }); T.bij?.(m, e);
    },
  },
  storm: {
    icoon: "ren", antwoord: ["verdedig"], tegen: "Verdedig: dan botst hij op je af.",
    ai: (m) => (m.hij && m.afstand(m.hij) <= 4 ? 4 : 0),
    doe(m, T) {
      m.naar(m.hij);
      if (m.afstand(m.hij) > m.ik.W.bereik) return m.truc("doorzien", "Hij komt niet ver genoeg!");
      if (m.hij.verdedigt) { m.klap(m.hij, { maal: 0.5, kans: 0.9, anim: "zwaar" }); return m.truc("doorzien", "Hij botst op je af!"); }
      m.truc("raak"); const e = m.klap(m.hij, { maal: T.maal ?? 1.5, kans: 0.9, zwaar: true, anim: "zwaar" });
      if (e.raak && m.hij.hp > 0) m.duw(m.hij, 1); T.bij?.(m, e);
    },
  },
  schijn: {
    icoon: "zwaard", antwoord: ["normaal", "snel"], tegen: "Verdedig niet: hij wacht op je schild.",
    ai: (m) => (dicht(m) ? 4 : 0),
    doe(m, T) {
      if (!dicht(m)) return m.truc("doorzien", "Hij steekt in de lucht!");
      if (!m.hij.verdedigt) { m.truc("doorzien", "Je trapt er niet in!"); return m.klap(m.hij, { maal: 0.5, kans: 0.6, anim: "snel" }); }
      m.truc("raak"); const e = m.klap(m.hij, { maal: T.maal ?? 1.7, kans: 0.95, geenBlok: true, zwaar: true, anim: "normaal" });
      if (e.raak && m.hij.hp > 0) m.moe(m.hij, 12); T.bij?.(m, e);
    },
  },
  greep: {
    icoon: "vuist", antwoord: ["renterug", "terug"], tegen: "Stap achteruit: dan grijpt hij mis.",
    ai: (m, T) => (m.hij && m.afstand(m.hij) <= (T.ver ?? 1) ? 5 : 0),
    doe(m, T) {
      if (m.afstand(m.hij) > (T.ver ?? 1)) { m.naar(m.hij); return m.truc("doorzien", "Mis! Hij struikelt naar voren."); }
      m.truc("raak"); const e = m.klap(m.hij, { maal: T.maal ?? 1.4, kans: 0.92, geenBlok: true, anim: "zwaar" }); if (e.raak && m.hij.hp > 0) T.bij?.(m, e);
    },
  },
  worp: {
    icoon: "roep", antwoord: ["renvooruit", "vooruit"], tegen: "Kom vlak voor hem staan, dan kan hij niet gooien.",
    ai: (m) => (m.hij && m.afstand(m.hij) <= 4 ? 4 : 0),
    doe(m, T) {
      if (!m.ik.laadt && m.afstand(m.hij) < 2 && !(m.ik.plan?.ver >= 2)) { m.laadt(); return m.terug(2); }
      m.laatLos();
      if (m.afstand(m.hij) < 2) return m.truc("doorzien", "Je staat te dichtbij om te gooien!");
      m.truc("raak"); const e = m.klap(m.hij, { maal: T.maal ?? 0.8, kans: 0.9, anim: "snel" }); if (e.raak && !e.geblokt && m.hij.hp > 0) T.bij?.(m, e);
    },
  },
  adem: {
    icoon: "rust", antwoord: ["snel", "normaal"], tegen: "Raak hem nu: dan lukt het niet.",
    ai: (m) => (m.hij && m.afstand(m.hij) <= 4 ? 3.5 : 0),
    doe(m, T) { if (m.ik.verstoord) return m.truc("doorzien", "Je haalt hem uit zijn ritme!"); m.truc("raak"); T.bij(m); },
  },
  riposte: { icoon: "schild", gewoonte: true, brein: { verdedig: 1.7 }, tegen: "Sla niet op zijn schild: schop hem, of wacht." },
  geheugen: { icoon: "ster", gewoonte: true, tegen: "Doe nooit twee keer dezelfde aanval." },
};
// wat er bij een truc nog gebeurt
const gif = (soort, n = 3) => (m, e) => { if (!e || e.raak) m.gif(m.hij, n, rond(gemiddeld(m) * 0.25), soort); };
const vast = (m) => m.vast(m.hij, "bijl");
const op = (hp, lading, sta = 20) => (m) => { m.herstel(m.ik, { hp: m.ik.maxHp * hp, sta }); if (lading) m.lading(lading); };

const LIJST = {
  // ---- het woud
  strikken: { soort: "worp", naam: "Strik", ziet: "pakt een strik van zijn riem…", bij: (m) => m.raakt(m.hij, "mank") },
  schijnstoot: { soort: "schijn", naam: "Schijnstoot", ziet: "kijkt naar je voeten, maar zijn zwaard niet…" },
  wolfssprong: { soort: "laad", naam: "Wolfssprong", kort: "Sprong", ziet: "zakt door zijn knieën, als een wolf…", vol: "gaat springen!" },
  // ---- Noviomagus
  oogjesdicht: { soort: "storm", naam: "Ogen dicht en rennen", kort: "Ogen dicht", maal: 1.1, ziet: "doet zijn ogen dicht en neemt een aanloop…" },
  kushand: { soort: "adem", naam: "Kushand", ziet: "gooit kushandjes naar het publiek…", bij: (m) => { m.lading(0.6); m.publiek(25, "Het publiek gooit bloemen terug!"); } },
  tiende: { soort: "riposte", naam: "Schild van het Tiende", ziet: "loert over zijn schild: sla maar…" },
  berenknuffel: { soort: "greep", naam: "Berenknuffel", kort: "Knuffel", maal: 1.15, ziet: "doet zijn armen wijd open…", bij: (m) => m.moe(m.hij, 15) },
  // ---- Castellum
  poortram: { soort: "laad", naam: "Poortram", ziet: "zet zich schrap, zo breed als een poort…", vol: "gaat rammen!" },
  ruiterstoot: { soort: "storm", naam: "Ruiterstoot", ziet: "buigt voorover, alsof hij op een paard zit…" },
  veteraan: { soort: "riposte", naam: "Eerst blok, dan steek", ziet: "wacht achter zijn schild op jouw klap…" },
  lesgeven: { soort: "geheugen", naam: "Les één: verras me", ziet: "zag je vorige aanval, en schudt zijn hoofd…" },
  // ---- de Venen
  polsstok: { soort: "storm", naam: "Polsstoksprong", kort: "Polsstok", ziet: "prikt zijn speer in de grond en neemt een aanloop…" },
  lampworp: { soort: "worp", naam: "Lamp gooien", ziet: "zwaait met zijn lamp…", bij: gif("brand", 2) },
  mistspeer: { soort: "schijn", naam: "Speer uit de mist", kort: "Mistspeer", ziet: "wiegt zijn speer heen en weer. Te rustig…" },
  ketelslok: { soort: "adem", naam: "Slok uit de ketel", kort: "Slok", ziet: "haalt een groen flesje tevoorschijn…", bij: op(0.12, 0.3) },
  // ---- het dorp
  graai: { soort: "greep", naam: "Graaien", ziet: "wrijft in zijn handen en kijkt naar je spullen…", bij: (m) => { m.moe(m.hij, 18); m.herstel(m.ik, { sta: 18 }); } },
  aambeeld: { soort: "laad", naam: "Aambeeldslag", ziet: "tilt zijn hamer op, net als in de smidse…", vol: "laat de hamer vallen!" },
  kentje: { soort: "geheugen", naam: "Ik ken jou", ziet: "oefende een jaar met je, en kent die klap…" },
  discipline: { soort: "riposte", naam: "Volgens het boekje", ziet: "staat stil achter zijn schild, volgens het boekje…" },
  // ---- de kust
  kapiteinsgroet: { soort: "schijn", naam: "Kapiteinsgroet", kort: "Groet", ziet: "salueert heel beleefd…" },
  visnet: { soort: "worp", naam: "Visnet", ziet: "rolt een visnet uit…", bij: vast },
  snoetpak: { soort: "greep", naam: "Snoet, pak!", kort: "Snoet", ziet: "fluit naar zijn zeehond…", bij: gif("bloed", 2) },
  kielhalen: { soort: "laad", naam: "Kielhalen", ziet: "zwaait zijn bijl langzaam rond aan een touw…", vol: "laat het touw los!" },
  // ---- het hoogland
  mijnslag: { soort: "laad", naam: "Rotsbreker", ziet: "spuugt in zijn handen en zoekt een zwakke plek…", vol: "gaat hakken!" },
  runen: { soort: "adem", naam: "Runen werpen", kort: "Runen", ziet: "gooit botjes op de grond en leest ze…", bij: op(0.08, 0.6) },
  goudstof: { soort: "worp", naam: "Goudstof", ziet: "pakt een handvol goudstof…", bij: (m) => { m.raakt(m.hij, "zwak"); m.moe(m.hij, 15); } },
  aardschok: { soort: "greep", ver: 2, naam: "Aardschok", ziet: "tilt zijn hamer op boven de grond zelf…", tegen: "Ren achteruit: de schok gaat twee vakken ver.", bij: (m) => m.raakt(m.hij, "mank") },
  // ---- over de Rijn
  berserk: { soort: "storm", naam: "Berserkerloop", kort: "Berserk", ziet: "bijt in zijn schild en begint te rennen…" },
  witschild: { soort: "riposte", naam: "Het witte schild", ziet: "wacht achter haar witte schild…" },
  wijnslok: { soort: "adem", naam: "Nog een slokje", kort: "Slokje", ziet: "schenkt rustig een beker wijn in…", bij: op(0.14, 0) },
  // ---- Colonia
  gifprik: { soort: "greep", naam: "Gifprik", ziet: "geeft je een hand. In de andere zit iets…", maal: 1.1, bij: gif("gif") },
  buiging: { soort: "adem", naam: "Laatste buiging", kort: "Buiging", ziet: "maakt een diepe buiging voor de loge…", bij: (m) => { m.lading(0.8); m.publiek(25, "De omgekochte rijen juichen!"); } },
  lijfwacht: { soort: "geheugen", naam: "Oog van de lijfwacht", ziet: "volgt je wapenarm. Die klap zag hij net al…" },
  slangenworg: { soort: "laad", naam: "Slangendans", ziet: "wiegt heen en weer, als een slang…", vol: "gaat bijten!", maal: 1.8, bij: gif("gif") },
  // ---- Vetera
  dossier: { soort: "geheugen", naam: "Hij las alles over jou", ziet: "bladert in gedachten: die klap staat in je dossier…" },
};

// De trucs: { soort, naam, ziet, tegen, … }. Gewoontes doen mee in strijd/truc.js, de rest zijn vaardigheden.
export const TRUCS = Object.fromEntries(Object.entries(LIJST).map(([id, T]) => {
  const S = SOORT[T.soort];
  if (!S || !T.ziet || !T.naam) throw new Error(`truc ${id} is niet compleet`);
  return [id, { ...S, ...T, id, tegen: T.tegen ?? S.tegen }];
}));
// als vaardigheid (vaardigheden.js); zonder doelwit nodig: hij doet hem ook als jij wegloopt
export const TRUCVAARDIGHEDEN = Object.fromEntries(Object.values(TRUCS).filter((T) => !T.gewoonte).map((T) => [T.id, {
  truc: T.soort, kenmerken: [], naam: T.naam, ...(T.kort ? { kort: T.kort } : {}), icoon: T.icoon, kost: 10, afkoel: 3, anim: "zwaar", bereik: null,
  uitleg: T.tegen, ai: (m) => SOORT[T.soort].ai(m, T), doe: (m) => { SOORT[T.soort].doe(m, T); },
}]));
