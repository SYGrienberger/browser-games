# Wereld

## Gebieden

`data/gebieden.js` heeft de lijst en de uitleg voor een nieuw gebied (bovenin dat bestand).

| Gebied | Bestanden |
|---|---|
| 1 · Woud | `gebied/woud.js` (eerste gevecht en baas), `woud.regels.js`; de proloog zelf is `schermen/proloog.js` |
| 2 · Noviomagus | `gebied/noviomagus.js` (de aankomst, de arena en de oproep van Varro), `noviomagus.regels.js` |
| 3 · Castellum | `gebied/castellum.js` (aankomst, de dief, Odo, de eed), `castellum.regels.js`; vechters in `data/verhaal/castellum.js`, je makkers in `data/makkers.js`, verkopers in `data/verkopers/castellum.js` |
| 4 tot en met 10 | per gebied `gebied/<id>.js` en `<id>.regels.js`, allebei gemaakt met een sjabloon (hieronder); vechters in `data/verhaal/<id>.js`, plekken in `data/plaatsen/`, verkopers in `data/verkopers/` |

### Het sjabloon (gebied 4 en verder)

- `gebied/sjabloon.regels.js` maakt de regels uit de vechters, `gebied/sjabloon.js` de aankomst, de scènes en het eindscherm, `gebied/scene.js` speelt een lijst regels met keuzes af.
- Hoe sterk een vechter is, staat in `gebied/niveau.js` (`RIJ`: per gebied leven en kracht) maal zijn eigen `maal`. Bijstellen: `node scripts/afstellen.js`; de grenzen staan in `scripts/check/gebieden.js`.
- Wat er gebeurt hangt af van eerdere keuzes: een voorwaarde uit `data/verhaal/voorwaarden.js`, wie er leeft uit `data/mensen.js`, wat je makkers vinden uit `data/mening.js`, wat Calvus over je weet uit `data/calvus.js`.
- Uitproberen: `?demo&ver=kust:3` (drie gevechten gewonnen, met de spullen van daar), ook met `&kamp=kust`, `&gebied=kust`, `&winkel=kust:smid` of `&missie=snoet`.

Gedeelde stukken (na-regels, vrij spel) staan in `gebied/gemeen.js`, wat er na een gevecht komt (verder, doodgaan) in `gebied/afloop.js`; beloningen in `gebied/beloning.js`.

- **Achtergrond**: `gebied.bg(n)` geeft de plek van gevecht n (`public/bg/`, 1280×720, onderste derde leeg voor de vechters). In het woud: `bosrand` (ook de proloog), `stroper`, `deserteur`, `rovershol`; het kamp is `dorpje`.
- **Kamp**: elk gebied heeft er een (`gebied.kamp`: achtergrond, bordjes, naam). `ga("kamp")` werkt alleen als je tocht in een kamp is; anders kom je op de kaart. Je vindt er de herberg (eten, dranken, je bed), de oefenpop (`modi/stropop`), training, winkels, kisten, raids, vrienden en je clan. Vechten voor het verhaal doe je op pad. Staand staan winkels en training ook als tegels onder het beeld (`.plekken`).
- **Aankomst**: `aankomst(ctx)` in het gebied; `kamp.js` speelt hem één keer af (`save.gezien`).

### Achtergronden maken

Gemaakt met een beeldmodel (gpt-image-2.5-sunburst, 16:9, hoge kwaliteit) en als webp bewaard. Houd bij een nieuwe dezelfde opdracht aan, anders passen ze niet bij elkaar:

- **Altijd:** "16-bit pixel art (SNES era), crisp hard pixel edges, limited palette of about 32 colours, no anti-aliasing. Warm, detailed pixel-art style, Germania Inferior, year 70 AD. No people, no text, no letters, no numerals, no UI."
- **Gevecht en kamp:** "Background for a side-view 2D fighting game, seen straight from the side like a stage. The bottom 36% of the image is an empty, flat strip of ground running edge to edge, with nothing standing on it." In een kamp staan de smidse, stropop, keuken en kleding van links naar rechts op 16, 48, 66 en 86%.
- **Winkel:** onderste 31% leeg, toonbank tussen 45 en 91% van de breedte, bovenkant op 46% en voet op 65% van de hoogte.
- **Daarna:** een regel in `KIM` (`data/rondom.js`) het licht in `PLAAT` (`data/licht.js`) de bodem en de lucht in `LUCHT` (`data/lucht.js`; natte grond ook in `NAT`), en zo nodig zijn eigen kleurfilter in `PLAAT` (`data/kleuring.js`; zie [gevecht.md](gevecht.md#in-beeld-3d-rondom)).
- **Gebiedskaart:** "Top-down oblique (bird's-eye, about 60 degrees) area map", met zichtbare wegen; daarna zet je de plekken op die wegen (`data/plaatsen.js`).

### Stemmen maken

De stemmen komen van ElevenLabs. `node scripts/stemmen.js` schrijft op welke regels nog een opname missen (`scripts/nog-inspreken.json`). Neem per stem alle nieuwe regels in één keer op, met een pauze ertussen, en knip ze daarna los: zo klinkt iemand overal hetzelfde. Bewaar als mono mp3 van 64 kbit/s en luister of schrijf na of elke regel heel is. Pas op: laat je ElevenLabs een eigen opname uitschrijven, dan krijg je je invoertekst terug, en dat bewijst niets. Plak de opnames eerst aan elkaar tot een nieuw bestand; dat uitschrijven kost credits (ruim 5 per seconde), dus vraag eerst de prijs op.

## Je tocht

De kaarten, reizen, hinderlagen, je leven, bed, drankjes en doodgaan: [tocht.md](tocht.md).

## Verhaal

- Elk gebied heeft vier mensen: drie of vier uitdagers en een baas (`data/verhaal.js`: `WOUD`, `STAD`; vanaf gebied 3 `data/verhaal/<gebied>.js`), elk met een eigen `stem`, een `intro` en `na`.
- **Kampvuur** (`data/kampvuur.js`): vanaf gebied 4, na twee gevechten, per gebied met elke makker één gesprek, met een vraag aan jou. Alles over je makkers: [makkers.md](makkers.md).
- Een gewijzigde regel heeft een nieuwe opname nodig (`public/audio/stem/<hash>.mp3`, zie `tekstSleutel` en `stemmen.json`); zonder opname is er alleen tekst. Mét opname is er juist **geen** tekst (behalve met `ondertitels` aan): wat iemand zegt, gaat dus altijd door `verteller`, `spraak` of een `tekstballon` met stem. De stemmen van voorbijgangers, rovers en jou staan in `data/bijstemmen.js`. Nieuwe tekst die nog nagelezen moet worden, staat in `scripts/nog-inspreken.json` (`{ stem, tekst }`). `check.js verhaal` controleert dat elke regel een opname heeft of daarin staat.
- `tegenstanders.js`: de arena; na de laatste komen ze sterker terug. `monsters.js`: monsters en bazen die geen mens zijn (Smeul, de draak van de Veluwe, en in `monsters/` de vier raidbazen).

### Keuzes en de meter

- `data/keuzes.js`: wat je na een eerste overwinning kiest, hoeveel elke optie schuift (min = Germaan, plus = Romein) en wat er dan gezegd wordt. `maakKeuze` (`gebied/gemeen.js`) speelt het af. De speler ziet bij het kiezen altijd de meter (`volksmeter`) en op elke knop welke kant die op gaat (`volkskant`), ook in de kaart WEET JE NOG?; op het eindscherm schuift de meter.
- `data/verhaal/eindes.js`: de drie eindes van het verhaal. `eindeVan(save)` kiest op de meter; elk einde heeft een titel, een scène en een legendarisch stuk. Bekijken: `?demo&ver=vetera:4&kant=germaan` (of `romein`, `midden`) en dan winnen.
- Een optie zonder `schuif` gaat niet over je volk: dan is er geen meter in beeld. `goud` zijn sestertii die je ervoor krijgt (Gaius Ferox).
- Een keuze gaat via de handeling `kies` en staat in `save.keuzes`: één keer en voorgoed. De meter en je bijnaam worden daaruit uitgerekend (`spel/keuzes.js`), nooit los bewaard. Een bijnaam voor een daad (`DADEN`) gaat voor die van de meter.
- Een gemiste keuze (een oudere save, of halverwege gestopt) vraagt het kamp alsnog (`schermen/kamp/herinnering.js`). Uitproberen: `?demo&woud=4&kamp=woud&vergeten`.

### Het logboek

Wie je tegenkwam en wat er gezegd is, terug te lezen en te horen (`schermen/logboek.js`; knop in het kamp en op de kaart van een gebied, staand ook in het menu van het kamp). `data/logboek.js` rekent alles uit de save uit: voortgang, keuzes, `gezien`, `band` en vlaggen. Er wordt dus niets extra bewaard, en in een nieuwe ronde begint het opnieuw.

- Vanaf gebied 4, en voor missies, kampvuur en onderweg, komt nieuwe tekst er vanzelf in. De eerste drie gebieden spelen hun scènes met code af: verander je daar de volgorde of een regel, dan ook in `data/logboek/begin.js`.
- Iemand nieuw zonder plek in `data/mensen.js`: `data/logboek/mensen.js`. Zegt iemand anders een regel dan de tegenstander zelf: `ANDERS` in `data/logboek/regels.js`.
- `check.js logboek` controleert dat elke verhaalregel erin staat, bij wie de stem van de opname heeft, en dat er niets in staat wat nog moet komen.

## Het draaiboek: wat je ziet bij een zin

Wat de verteller zegt, gebeurt ook in 3D: `data/draaiboek/` koppelt een stukje van een zin aan wat er dan te zien is (het formaat staat bovenin `index.js`). Het speelt bij een ontmoeting, een hinderlaag, de aankomst in een kamp, de opening en de scènes na een gevecht, en als een baas verandert (de tekst van zijn fase). Tijdens het vechten verschijnt er verder niets uit het draaiboek; wie er kijkt, staat in `data/publiek.js` ([gevecht.md](gevecht.md#het-publiek)).

- **Dingen** (`kern/ruimte/stukken/`): een functie `(o) → { g, plat?, leef?(t, a) }`, gebouwd met `bouw.js`. `a` loopt van 0 naar 1 als het gebeurt: zo gaat een poort open of een lampje uit.
- **Opkomen** (`opkomst.js`): iemand komt uit een struik, het riet, de grond of de mist. Hij is dan pas te zien bij die zin.
- **Weer en licht**: `data/draaiboek/weer.js`, en `licht`, `nevel`, `schok`, `kantel` in de gebeurtenis zelf.
- Overslaan zet iedereen meteen op zijn plek. Als het gevecht begint, verdwijnen de dingen uit het verhaal weer.
- Verander je een zin, dan kan een moment zijn stukje kwijt zijn: `node scripts/check.js draaiboek` ziet dat.
- De kaart onderweg en de proloog hebben geen 3D-ruimte; daar speelt het draaiboek niet.
- Uitproberen: `?demo&ver=kust:3&kamp&logboek`.

## Vrij spel

`data/vrijspel.js`: eindeloos tegen willekeurige tegenstanders, zo sterk als de baas van het vorige gebied (niveau, namen, `wapens` en `spullen`, met hun stof: `vrij` in de regels van het gebied), per vrije overwinning 2% sterker (tot +40%), en vanaf gebied 4 vaak met een spreuk uit de school van dat gebied (`metSpreuk`). Stand per gebied in `save.vrij`.

## Spelmodi

`ga("gevecht", gebied, n)` met een getal (verhaal), `"vrij"`, of een modus: `{ modus: "missie", id }`, `{ modus: "overleven" }` … Op de kaart gaat daar altijd een `ga("ontmoeting", gebied, n)` aan vooraf.

Een modus (`MODI` in `modi/index.js`) geeft `ploeg()` (vijanden, bondgenoten, je leven), `titel`, `baan`, `intro`, `uitslag` en `opgeven`; het gevechtsscherm weet niets van missies. Regels (ook op de server) in `modi/<modus>.regels.js`, beeld in `modi/<modus>.js`.

| Modus | Waar |
|---|---|
| Missies | `data/missies/<gebied>.js`: eenmalig, op een plek op de kaart; met `open` kun je er een verstoppen achter een andere |
| Makker | `modi/makker`: de missies uit het verhaal van een makker, vanuit het kamp ([makkers.md](makkers.md)) |
| Hinderlaag, stropop | `modi/hinderlaag`, `modi/stropop`: onderweg en in het kamp |
| Overleven | `modi/golven.js` maakt de golven (licht begin, ze groeien steeds harder); na elke golf kies je een kracht uit `modi/krachten.js` (handeling `kracht`), alleen voor deze run. Controle: `node scripts/check.js overleven` |
| Raids en tweegevechten | `data/raids.js`; een raidbaas staat op de kaart, met vrienden en zo vaak je wilt; zie [server.md](server.md#raids) |
| Clanoorlog | `data/clanoorlog.js`, `modi/oorlog`; alleen met de server ([server.md](server.md#clanoorlog-en-ghosts)) |
