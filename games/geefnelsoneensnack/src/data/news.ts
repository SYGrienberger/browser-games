import { belly, inKnal, inOudNieuw, sps, type Save } from '../../shared/index.ts';

// Snacknieuws, all of it about how big Nelson is: [shows when, line, voice]. The ticker rotates through the lines your progress has unlocked. `voice`: the
// id De Nieuwslezer reads it under (`nieuws_<id>` in docs/elevenlabs-stemmen.md); without a recording yet, the browser
// voice reads it.
const NEWS: [(s: Save) => boolean, string, string?][] = [
  [() => true, 'Nelson ontkent dat hij is aangekomen. De weegschaal ontkent dat hij erop past.'],
  [(s) => s.allTime < 1e4, 'Buurman ziet Nelson een frikandel eten. "Hij lijkt me wel wat breder dan vorige week."'],
  [(s) => !!s.owned.oma, 'Oma\'s in de buurt vinden Nelson nog altijd te mager. Ze zijn de enigen.'],
  [(s) => !!s.owned.pan, 'Woningbouwvereniging: Nelsons voordeur moet een meter breder.'],
  [(s) => !!s.owned.snackbar, 'Snackbar vervangt de voordeur door een garagedeur. "Voor één vaste klant."'],
  [(s) => !!s.owned.wagen, 'Snackwagen rijdt voortaan achter Nelson aan. Naast hem was geen plek op de stoep.'],
  [(s) => !!s.owned.muur, 'Snackmuur onbereikbaar: Nelson staat ervoor en bedekt alle deurtjes tegelijk.'],
  [(s) => !!s.owned.bezorger, 'Bezorgers klagen: de route om Nelson heen is langer dan de route naar Nelson.'],
  [(s) => !!s.owned.fabriek, 'Frikandellenfabriek bouwt een bredere poort. Nelson wilde de rondleiding.'],
  [(s) => !!s.owned.raffinaderij, 'Havenbedrijf legt boeien rond Nelson. Er voeren al drie tankers tegen hem aan.'],
  [(s) => !!s.owned.portaal, 'Wetenschappers proberen Nelson door het frituurportaal te duwen. Hij blijft halverwege steken.'],
  [(s) => !!s.owned.tijdmachine, 'Tijdreiziger uit 2087: "Bij ons is Nelson een bergketen."'],
  [(s) => !!s.owned.kloon, 'Nelson laat zich klonen. Gemeente meldt dat de stad nu officieel vol is.'],
  [(s) => !!s.owned.satelliet, 'ISS moet uitwijken voor Nelsons buik.'],
  [(s) => !!s.owned.maan, 'Eerste snackbar op de maan geopend. Nelson kan zo bij het loket: hij staat gewoon op aarde.'],
  [(s) => !!s.owned.vulkaan, 'Vulkaan op IJsland barst uit. Nelson gaat erop zitten en het houdt meteen op.'],
  [(s) => !!s.owned.planeet, 'NASA ontdekt een nieuwe planeet. Bij nader inzien is het Nelsons knie.'],
  [(s) => !!s.owned.zon, 'Zonsverduistering verklaard: Nelson draaide zich om.'],
  [(s) => !!s.owned.wormgat, 'Bezorger reist door een wormgat naar Nelson en komt uit in zijn broekzak. Die is groter dan het wormgat.'],
  [(s) => !!s.owned.mayoweg, 'Astronomen meten de Melkweg opnieuw op. Nelson is breder.'],
  [(s) => !!s.owned.zwartgat, 'Zwart gat ontdekt. Het is kleiner dan Nelson, en het weet dat.'],
  [(s) => !!s.owned.quantum, 'Natuurkundigen meten Nelson op twee plekken tegelijk. Hij is zo breed dat dat gewoon klopt.'],
  [(s) => (s.allTime - s.reincAt) * 0.15 >= 6e24, 'Nelson weegt meer dan de aarde. De maan draait voortaan om hém.'],
  [(s) => (s.allTime - s.reincAt) * 0.15 >= 1.9e27, 'Nelson is zo zwaar als Jupiter. Astronomen noemen hem officieel een gasreus.'],
  [(s) => (s.allTime - s.reincAt) * 0.15 >= 2e30, 'Nelson weegt meer dan de zon. Het is hier opeens erg donker.'],
  [(s) => s.reincs > 0, 'Nelson herboren. Bij de geboorte weegt hij al meer dan de verloskundige.'],
  [(s) => s.reincs > 0, 'Begrafenisondernemer: "Voor Nelson hadden we een heel voetbalveld nodig."'],
  [(s) => !!s.owned.oerknal, 'Nelson start het heelal opnieuw op. Er was niet genoeg ruimte meer voor hem.'],
  [(s) => !!s.owned.multiversum, 'Nelson uit een ander heelal komt op bezoek. Hij moet buiten wachten: er past er maar één.'],
  [(s) => !!s.owned.simulatie, 'Wetenschappers: we leven in een simulatie. De computer loopt vast op Nelsons broekmaat.'],
  [(s) => !!s.owned.hemel, 'Frituurhemel opent een tweede poort. De eerste was te smal voor Nelson.'],
  [(s) => !!s.owned.oneindig, 'De eeuwige frituur moet groter. Nelson zat al in de pan.'],
  [(s) => !!s.owned.reuzenelson, 'Nelson is groter dan het heelal. Het heelal zit nu in Nelson.'],
  [(s) => s.gulls.length > 0, 'Meeuwen landen op Nelson. Ze denken dat het een duin is.'],
  [(s) => s.saus > 0, 'Gouden saus gevonden onder Nelsons onderkin. Niemand wist dat die daar zat.'],
  [(s) => s.caught > 0, 'Gouden kroket draait rondjes om Nelson. Hij is in zijn baan geraakt.'],
  [(s) => sps(s) >= 1e6, 'Economen: Nelson is nu groter dan de Nederlandse economie. Letterlijk.'],
  [(s) => belly(s) >= 1, 'Nelsons buik is nu vanuit de ruimte te zien.'],
  [(s) => s.detoxes > 0, 'Nelson terug van dieet: twee kilo kwijt, op een paar miljard.'],
  // The further you get, the bigger he gets.
  [(s) => s.allTime >= 1e6, 'Nelson neemt de lift. De lift neemt de trap.'],
  [(s) => s.allTime >= 1e8, 'KNMI meet een lichte aardbeving. Nelson ging even zitten.'],
  [(s) => s.allTime >= 1e9, 'Nelson neemt het vliegtuig. Hij krijgt de hele economyklasse.'],
  [(s) => s.allTime >= 1e10, 'Nelson nu zichtbaar op Google Maps. Staat aangegeven als nieuw eiland.'],
  [(s) => s.allTime >= 1e11, 'NASA bevestigt: Nelson heeft eigen zwaartekracht. Kroketten draaien rondjes om hem heen.'],
  [(s) => s.allTime >= 1e12, 'Efteling dicht: Nelson ging in de Python zitten. Hij zit er nog steeds.'],
  [(s) => s.allTime >= 1e13, 'Zeespiegel gestegen: Nelson nam een bad in de Noordzee.'],
  [(s) => s.allTime >= 1e14, 'De maan wil niet meer om de aarde draaien. Nelson trekt harder.'],
  [(s) => s.allTime >= 1e15, 'Zwart gat valt in Nelson in plaats van andersom.'],
  [(s) => s.allTime >= 1e16, 'Het heelal dijt uit. Wetenschappers: "Het maakt plaats voor Nelson."'],
  [(s) => sps(s) >= 1e9, 'Nederland meet voortaan in Nelsons. Het land is er ongeveer een kwart.'],
  [(s) => belly(s) >= 2, 'Nelsons buik heeft een eigen postcode gekregen.'],
  [(s) => belly(s) >= 3, 'Nelsons buik heeft nu ook eigen weer. Kans op jus: 80%.'],
  [(s) => s.taps >= 1e5, 'Nelsons vingers zijn zo dik dat elke tik drie knoppen tegelijk indrukt.'],
  [(s) => (s.owned.oma ?? 0) >= 100, 'Honderd oma\'s breien samen één sok voor Nelson. Hij past om zijn pink.'],
  [(s) => !!s.owned.portaal, 'Uit het frituurportaal stapt een Nelson die dun is. Iedereen schrikt.'],
  [(s) => !!s.owned.tijdmachine, 'Nelson reist terug naar 1954. De tijdmachine moet drie keer heen en weer voor heel Nelson.'],
  [(s) => !!s.owned.reactor, 'Ragoutreactor afgedekt met Nelson. Er komt geen straling meer doorheen.'],
  [(s) => (s.owned.kloon ?? 0) >= 2, 'Twee Nelson-klonen in één straat. De straat is nu eenrichtingsverkeer.'],
  [(s) => s.gulls.length >= 5, 'Meeuwen stichten een kolonie op Nelsons buik. Natuurmonumenten wil hem beschermen.'],
  [(s) => (s.rec.burnt ?? 0) > 0, 'Brandweer kan niet bij de verbrande kroket: Nelson staat ervoor.'],
  [(s) => s.buffs.some((b) => b.k === 'koorts' && b.until > s.t), 'Nelson in Vreetkoorts. Weegschaal geeft alleen nog "ERROR".'],
  [(s) => s.duelWins >= 10, 'Wedstrijdeters mijden Nelson. Aan de tafel past maar één persoon: hij.'],
  [(s) => s.draak > 0, 'Frituurdraak zoekt een warm plekje op Nelson. Hij woont nu in zijn navel.'],
  [(s) => s.draak >= 5, 'Frituurdraak volgroeid. Naast Nelson lijkt hij een hagedis.'],
  [(s) => s.fortunes >= 5, 'Gelukskoekje voor Nelson: "Je wordt groot." Iets te laat.'],
  [(s) => (s.oogst.goudknol ?? 0) > 0, 'Nelson oogst een goudknol. Naast hem lijkt het een erwt.'],
  [(s) => Object.keys(s.beurs).length > 0, 'Beursvloer ontruimd: Nelson wilde ook naar binnen.'],
  [(s) => s.kampioen > 0, 'Burgemeester geeft Nelson de sleutel van de stad. Nelson past niet door de stadspoort.'],
  [(s) => s.detoxes >= 3, 'Nelson op dieet, dag 1: hij past bijna door de deur. Dag 2: nee.'],
  [(s) => s.uitdaging === 'geentik', 'Nelson eet zonder handen. Zijn buik zit toch al tegen het bord.'],
  // Date easter eggs (Nelson's clock, not yours: s.t).
  [(s) => new Date(s.t).getMonth() === 9 && new Date(s.t).getDate() === 31, 'Halloween: Nelson gaat als pompoen. Hij hoeft alleen nog oranje te worden.'],
  [(s) => new Date(s.t).getDay() === 5, 'Het is vrijdag! Om 20:00 weten we wie koning van de week is. De troon is alvast verbreed.'],
  [(s) => new Date(s.t).getHours() < 5, 'Het is midden in de nacht. Nelson slaapt niet: hij past niet in bed.'],
  [(s) => inOudNieuw(s.t), 'Oliebollentest: Nelson at alle kramen leeg voor de jury kon proeven. Uitslag volgend jaar.'],
  [(s) => inOudNieuw(s.t), 'Goede voornemens van Nelson: "Dit jaar ga ik minder..." Verder kwam hij niet, er zat een oliebol in.'],
  [(s) => inOudNieuw(s.t), 'Oliebollenkraam verbouwt het luikje. Nelson kreeg zijn bestelling er niet meer doorheen.'],
  [(s) => inOudNieuw(s.t), 'Buren klagen over een harde knal. Het was geen vuurwerk: Nelson ging zitten.'],
  [(s) => inKnal(s.t), 'Gelukkig nieuwjaar! Nelson springt van de bank het nieuwe jaar in. De seismograaf in De Bilt slaat uit.'],
  // Groenteverse: news from the universe where Nelson loves vegetables.
  [(s) => !!s.owned.portaal, 'Groenteverse: Nelson past in maat S. Kledingwinkel belt 112.'],
  [(s) => !!s.owned.portaal, 'Groenteverse: Nelson verstopt zich achter een lantaarnpaal. Je ziet hem echt niet.'],
  [(s) => !!s.owned.portaal, 'Groenteverse: Nelson staat bij de frituur. Hij is zo dun dat ze hem niet zien.'],
  [(s) => !!s.owned.portaal, 'Groenteverse: Nelson moet een riem om. Wetenschap staat voor een raadsel.'],
  [(s) => !!s.owned.portaal, 'Groenteverse: oma\'s maken zich zorgen. "Hij is écht zo mager."'],
  [(s) => (s.rec.groen ?? 0) > 0, 'Groenteverse-Nelson stuurt een kaartje: "Mijn broek zakt af." Hier gebeurt dat nooit.'],
  [(s) => (s.rec.groen ?? 0) > 0, 'Nelson terug uit de Groenteverse. Binnen een uur past hij weer niet door de deur.'],
  [(s) => (s.rec.groen ?? 0) >= 5, 'Groenteverse-Nelson vraagt asiel aan in de frituur. Hier heeft hij binnen een kwartier zijn eigen maat terug.'],
  // Read by De Nieuwslezer: how big Nelson is, from every corner of the news
  [() => true, 'Weerbericht: in het oosten van het land blijft het donker. Nelson staat voor de zon.', 'weer'],
  [() => true, 'Verkeer: file op de A2. Oorzaak: Nelson past niet meer tussen de vangrails.', 'file'],
  [(s) => s.allTime >= 1e6, 'Sport: Nelson doet mee aan de marathon. De rest van het veld moet om hem heen. Dat duurt drie uur.', 'marathon'],
  [(s) => s.allTime >= 1e9, 'Wetenschap: Nelson heeft een eigen getijde. De Noordzee trekt naar hem toe.', 'getijde'],
  [(s) => s.known.length >= 60, 'Economie: kledingmerk lanceert maat negen keer XL. Er is één klant.', 'maat'],
  [(s) => (s.rec.omaweg ?? 0) > 0, 'Oma breit een sjaal voor Nelson. Ze is er drie jaar mee bezig en hij is nog niet om.', 'sjaal'],
  [(s) => s.ups.some((u) => u.startsWith('onrust:')), 'Breiclub koopt alle wol van Nederland op. Voor één trui.', 'breiclub'],
  [(s) => (s.rec.trui ?? 0) > 0, 'Oma\'s trui voor Nelson is af. Het circus huurt hem als tent.', 'trui'],
  [(s) => (s.rec.bloem ?? 0) > 0, 'Bloemist bezorgt bloemetje voor Nelson met een hoogwerker. "Anders kom je niet bij zijn hand."', 'bloemist'],
  [(s) => s.vol.length >= 3, 'Gezondheid: de huisarts weegt Nelson voortaan op de weegbrug van de vuilstort.', 'weegbrug'],
  [(s) => s.plek === 'vijver', 'Nelson neemt een duik in de vijver. De vijver ligt nu naast de vijver.', 'vijver'],
  [(s) => s.plek === 'stal', 'Boer laat Nelson schuilen in de stal. Nu schuilt de stal bij Nelson.', 'stal'],
  [(s) => s.plek === 'polder', 'Waterschap meet hoog grondwater in de hele polder. Nelson is even gaan zitten.', 'polder'],
  [(s) => s.plek === 'kermis', 'Kermis: het reuzenrad sluit. Nelson wilde erin, maar hij was groter.', 'kermis'],
  [(s) => s.plek === 'maan', 'Ruimtevaart: Nelson zet een stap op de maan. De maan heeft er een krater bij.', 'maan'],
  [(s) => s.plek === 'mars', 'Marsrover zoekt al een week naar de horizon. Nelson staat ervoor.', 'mars'],
  [(s) => s.plek === 'mayoweg', 'Sterrenkundigen zien een nieuw zwart gat op de Mayoweg. Het is Nelsons mond.', 'mayoweg'],
  [(s) => s.allTime >= 1e7, 'Nelson bezoekt Amsterdam. Hij komt de stad niet in: de grachten zijn te smal.', 'amsterdam'],
  [(s) => s.allTime >= 1e8, 'Rotterdam: Nelson wil de Erasmusbrug over. De brug wil niet.', 'rotterdam'],
  [(s) => s.lijf === 'meeuw', 'Meeuw-Nelson vliegt over Scheveningen. Strandgasten rennen weg voor het onweer.', 'meeuw'],
  [(s) => s.lijf === 'oma', 'Oma-Nelson past niet in een rollator. Hij heeft er nu drie, aan elkaar gelast.', 'oma'],
  [(s) => s.lijf === 'spook', 'Spook-Nelson wil door de muur. Niet door, eigenlijk: de muur gaat mee.', 'spook'],
  [(s) => s.lijf === 'draak', 'Draak-Nelson spreidt zijn vleugels. Schiphol legt alle vluchten stil.', 'draak'],
  [(s) => !!s.owned.multiversum, 'Wetenschappers vinden een heelal waarin Nelson slank is. Het is leeg.', 'heelal'],
  [(s) => !!s.owned.reuzenelson, 'Astronomen: Nelson is met het blote oog te zien. Vanaf Jupiter.', 'jupiter'],
];

/** Gelukskoekje headlines: one per gelukskoekje (by its index). */
export const FORTUNES = [
  'Gelukskoekje: "Je wordt groot." Tik hier!',
  'Gelukskoekje: "Wie veel eet, wordt veel." Tik hier!',
  'Gelukskoekje: "Er komt een brede toekomst aan." Tik hier!',
  'Gelukskoekje: "Je volgende broek is XXL. Die daarna XXXL." Tik hier!',
  'Gelukskoekje: "Straks kun je niet meer door de deur." Tik hier!',
];

/** The headline to show at time t (a new one every 8 seconds). */
/** The n-th headline your progress has unlocked (n counts up as the ticker moves on). */
export function headline(s: Save, n: number) {
  return newsItem(s, n)[0];
}
/** The n-th headline and the id De Nieuwslezer reads it under (none for a line he doesn't read). */
export function newsItem(s: Save, n: number): [text: string, voice?: string] {
  const lines = NEWS.filter(([when]) => when(s));
  const [, text, voice] = lines[n % lines.length];
  return [text, voice];
}
/** Everything De Nieuwslezer reads, for the voice script: [id, text]. */
export const NIEUWS_LINES = NEWS.filter(([, , v]) => v).map(([, text, v]): [string, string] => [v!, text]);
