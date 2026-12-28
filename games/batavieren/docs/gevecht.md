# Gevecht

De motor staat in `src/spel/strijd.js` (stukken in `strijd/`): puur, voorspelbaar, elke actie gaat in `g.log`.

## Het veld

- Twee teams (`"a"` links, `"b"` rechts) met elk één of meer strijders op een **baan** van vakken (standaard 9; een gebied kan een grotere arena geven, dan zoomt de camera uit).
- De teams wisselen om de beurt; binnen een team is steeds de volgende aan de beurt, wie knock-out is slaat over.
- Een strijder is gewone data (JSON): `id`, `team`, vak `x`, `grootte` (een groot monster neemt meer vakken in) en `besturing` (`"speler"`, `"ai"` of `"afstand"`).

## Het terrein

Elk gebied na het Woud heeft één eigen regel, die voor iedereen in het gevecht hetzelfde werkt: `opzet.terrein` (een id). In het Woud leer je vechten, dus daar is er geen. Ook geen bij raids, overleven, hinderlagen, tweegevechten en waar het niet past (de tent van Calvus, de meeste missies binnen).

| Gebied | Regel |
| --- | --- |
| Noviomagus | arena: het publiek schuift 1,5 keer zo ver |
| Castellum | palissade: tegen de rand gaat er 6% van je leven af en loop je mank |
| Venen | modder: drie vakken waar je niet kunt rennen en 10% makkelijker te raken bent |
| Dorp | vuur: twee vakken; wie er aan de beurt komt, verliest 6% |
| Kust | vloed: vanaf ronde 4 komt het water op, 7 vakken blijven droog; erin kost 6 uithouding per beurt |
| Hoogland | rots: op het middelste vak 10% vaker raak en 15% harder |
| Rijn | mist: twee van de vier ronden; een schot raakt 25% minder, zwaar 20%, normaal 10%, en je ziet geen plannen |
| Colonia | gunst: elke 3 ronden brood in de ring: 10% leven en 20 uithouding |
| Vetera | onweer: elke 2 ronden licht het vak van iemand op, een ronde later kost dat 10% en 10 uithouding |

De getallen staan in `TERREIN` (`src/spel/strijd/terrein.js`), wat het per beurt en ronde doet in `terreinwerk.js`, waar het geldt en de uitleg in `src/data/terrein.js`, het beeld in `src/schermen/gevecht/terrein.js`. Het terrein slaat nooit iemand neer (er blijft 1 leven over), en zijn toeval komt uit `g.rndVeld`. De computer stapt uit het gevaar, wil de rots en het brood, trapt je de palen in en slaat in de mist snel.

## Acties

| Actie | Wat |
|---|---|
| Lopen / rennen | 1 vak / tot 3 vakken (`REN`) |
| Aanvallen | snel, normaal of zwaar (`AANVALLEN`), eventueel gemikt op een zone |
| Schieten (`schiet`) | met je afstandswapen, zolang je munitie hebt (`SCHIET`); zie [afstandswapens](#afstandswapens) |
| Schoppen | duwt 2 vakken weg (`SCHOP`) |
| Verdedigen | blokken met je schild; niet geraakt → je komt op adem |
| Uitdagen | Het publiek schuift jouw kant op, en je krijgt tot 4 uithouding terug: hoe harder ze voor je juichen, hoe meer (`UITDAGEN` in `strijd/getallen.js`) |
| Rusten | uithouding terug |
| Drankje (`drink`) | 40% leven terug, kost je beurt, daarna 4 beurten wachten (`DRANK`); alleen op je tocht ([de tocht](tocht.md)) |
| Buidel (`buidel:<id>`) | een dure drank of een runensteen, één keer te gebruiken; deelt het wachten met het drankje ([eten en dranken](eten.md)) |
| Vaardigheid | van je wapen of een move (`VAARDIGHEDEN`) |
| Dekken (`dek`) | verdedigen, en de eerste klap per beurt op je bondgenoot vang jij op |
| Overeind helpen (`help`) | een gevallen bondgenoot staat weer op, één keer per gevecht |

Elke actie heeft een `doel` (standaard de dichtstbijzijnde vijand; bij `dek` en `help` de bondgenoot).

## Samen vechten

Alleen voor een team met `ploeg: true` (spelers met bondgenoten: missies en raids). Getallen: `SAMEN` in `strijd.js`.

- **Samenspel**: raak je een vijand die een bondgenoot net raakte, dan doet je klap ×1,15 schade. Het merk (`geraakt`) verdwijnt als hij zelf aan de beurt is geweest.
- **Dekken en helpen**: binnen 2 vakken, voor 8 en 15 uithouding. Wie geholpen wordt, krijgt 30% leven en 40% uithouding terug.
- De AI-bondgenoot doet dit ook: hij kiest graag jouw doelwit.
- Laat een regel nooit afhangen van `besturing`: die is op elk apparaat anders, en dan lopen de spelers in een raid uit elkaar.
- Meer samenwerking maakt een groepsgevecht makkelijker: kijk in `check.js` naar de winkansen van missies en raids.

## Raken

- **Zones** (`ZONES`): je mikt zelf (`actie.zone`) of de klap valt willekeurig. Elke plek doet iets eigens bij een echte treffer (niet geschampt, niet geblokt):

  | Zone | Raken | Schade | Effect |
  |---|---|---|---|
  | Hoofd | −12% | ×1,35 | +8% kans op verdoven |
  | Romp | +5% | ×1 | geen: de veilige keuze |
  | Armen | gewoon | ×0,85 | `zwak`: zijn volgende klap ×0,8 (`ZWAK`) |
  | Benen | gewoon | ×0,9 | `mank`: kan niet rennen, +5% om hem te raken (`MANK`) |

  Zwak en mank duren tot na zijn volgende beurt. Een groot monster (`grootte` > 1) merkt niets van zone-effecten.
- **Mikrij**: per zone hoeveel zijn pantser tegenhoudt van jouw wapen (`opties().dekking`, `dekkingTegen`); onder 10% staat er "bloot". Eronder één regel met wat de gekozen plek doet.
- **Voornemens**: de AI kiest zijn volgende zet al vooraf (`ik.plan`). In beeld staan alleen dreigingen: een zware klap, een trap of een vaardigheid, met waar hij op mikt.
- **Trucs** (`vaardigheden/trucs.js`, motor in `strijd/truc.js`): iedereen in het verhaal heeft er precies één (`truc` op de persoon). Hij kondigt hem altijd eerlijk aan. `SOORT` zegt per soort welk antwoord werkt; wie doorzien wordt staat open of verliest zijn beurt. Twee soorten zijn geen aanval maar een gewoonte (`riposte`, `geheugen`): die staan steeds boven zijn hoofd. Raakt een truc je voor het eerst, dan krijg je het antwoord te lezen (`save.gezien["truc:<id>"]`).
- **Voorspelbaar**: vanaf de derde keer dezelfde aanval gaat er 8% trefkans af per keer, hoogstens 24% (`RITME.voorspelbaar`). `opties()` geeft het als `straf`, en de knop toont het.
- **Graden** (`GRADEN`, `graadVan`): hoe ver de worp onder de trefkans blijft.

  | Graad | Effect |
  |---|---|
  | `mis` | focus +1, je staat open |
  | `schampt` | halve schade, nooit kritiek of verdoving, minder slijtage |
  | `raak` | gewoon |
  | `voltreffer` | ×1,3 schade, pantser vangt de helft op |

- **Missen heeft gevolgen**: je bouwt focus op (tot 3, meer trefkans en kritiekkans voor je volgende treffer), maar je staat open tot je volgende beurt: de ander raakt je makkelijker en harder, en wie verdedigde slaat meteen terug.
- **Verdoofd**: `verdoofd`, je volgende beurt ben je `suf`.

## Wapens en pantser

- `SOORTEN`: schadesoorten (snijden, doorboren, stomp; elementen als vuur).
- `WAPENS`: `delen` (uit welke soorten een klap bestaat, samen 1), `door` (door pantser), `breek` (pantser breken), `schild`, `krit`, `verdoof`.
- `PANTSER`: elk stuk dekt een deel van een of meer zones (`dekt`), heeft per soort een **bescherming** (`weer`, max 75%) en een **stevigheid** (`houdt`). Zelfde model als [balans/schaal.md](balans/schaal.md).

  | Stap | Formule |
  |---|---|
  | Wat het tegenhoudt | Σ deel × bescherming × (1 − door); een voltreffer gaat er half doorheen |
  | Slijtage per treffer | ruwe schade × `breek` × graad (schampt ½, voltreffer 1¼) × pantserdracht |
  | Op 0 | het stuk ligt eraf tot het eind van het gevecht (`pantserweg`) |
  | In beeld | wat het stuk tegenhield (`e.gered`): "PANTSER 14" bij de klap, en het totaal op het eindscherm |

- Onder de helft en onder een kwart van zijn stevigheid deukt het zichtbaar (`e.deuk`). Na het gevecht is alles weer heel.
- Kleding (`vast`) beschermt een beetje en slijt niet.
- De AI mikt op blote plekken: een los stuk pantser helpt weinig, een volle set veel. In een tweegevecht mikt hij ook op het effect: de benen van wie verder reikt, de armen van wie hard slaat.

| Wapen | Schade | Breek | Sterk tegen |
|---|---|---|---|
| Speer, pugio | doorboren | 0,6–1,2 | maliën en leer |
| Zwaard | snijden | 0,6–0,8 | licht pantser; ijzer houdt het tegen |
| Knots, hamer | stomp | 2,2–2,8 | ijzer: gaat erdoor en slaat het in een paar klappen kapot; een wambuis vangt het op |
| Bijl | snijden + stomp | 1,3 | schilden |

De echte getallen per wapen staan in het [rapport](balans/rapport.md). Waar een wapen van gemaakt is, hoort bij het gebied: [de trap](uitrusting.md#de-trap-waar-spullen-van-gemaakt-zijn).

Elk wapentype geeft een vaardigheid (`WAPENSOORTEN`): speer → doorsteek, zwaard → flits, knots → verpletter, bijl → splijt. Daarnaast neem je hoogstens twee moves mee ([progressie](progressie.md#moves)). Een spreuk kan je ook stil maken (even geen vaardigheden), bevriezen of vervloeken (werkt als gif), naar zich toe trekken, of zichzelf opladen (`lading`: de volgende rake klap is harder).

- **Een move kan pas als je bezield bent** (`BEZIELING` in `strijd/getallen.js`): een balk van 5, die al je moves delen. Een beurt waarin je raak slaat of schiet geeft 1, met een voltreffer of een kritieke klap 2; een move zelf vult niets. Een move maakt de balk leeg. Mist hij helemaal, dan houd je 2 over. Spreukkunst en een amulet geven je een voorsprong op de balk, en bij 15 punten is hij 4 lang (`aanp.bezieling`, `volVan` in `strijd/veld.js`). Spreukkracht (`aanp.schade.spreuk`) maakt schade, gif en genezen van een spreuk sterker. Zo komt er een of twee keer per gevecht een, en die is dan ook raak (+12% trefkans) en hard. Een move lukt ook als je moe bent: hij kost dan de uithouding die je nog hebt. Een baas met `bezield: true` (Saturninus) begint met een volle balk. De vaardigheid van je wapen koelt gewoon af (`afkoel`). Op de stropop is de balk altijd vol.
- **Een wond telt het hele gevecht** voor spreuken die harder slaan op wie brandt, bloedt, vergiftigd of bevroren is (`strijder.wonden`): tussen twee moves zitten te veel beurten.
- **Trekken gaat nooit langs iemand heen**: hij stopt naast de eerste tegenstander. Anders lopen ze daarna van elkaar weg en eindigt het gevecht nooit.
- **Je makker helpt**: loopt er een met je mee, dan staat hij één keer per gevecht bij Speciaal (`HULP` in `strijd/hulp.js`: brood, een schild, een bijl …). Het kost je beurt. Vecht hij zelf al mee, dan niet ([makkers](makkers.md)).
- **Elke move heeft een eigen level** en wordt sterker als je hem gebruikt ([progressie](progressie.md#hoe-het-werkt)).
- **Tegenstanders vanaf gebied 4 hebben zelf moves** (`data/vijandmoves.js`): in het verhaal één, een baas twee, en in het vrije spel en Overleven een op de drie een spreuk. Voor hen gelden dezelfde regels als voor jou, ook wat ze ervoor moeten dragen. Je ziet ze voor het gevecht bij "Spreuken" en tijdens het gevecht als voornemen.

## Afstandswapens

Een boog, kruisboog, slinger, stokslinger of iets om te gooien draag je **naast** je gewone wapen (slot `afstand`). In één gevecht gebruik je ze allebei: schieten zolang hij ver weg is, slaan als hij voor je staat. Regels en modellen: `SCHIET` en `AFSTANDSWAPENS` (`spel/regels/schieten.js`).

| Soort | Per gevecht | Bereik | Eigen |
|---|---|---|---|
| Boog, hoornboog | 10 pijlen | 6 | vaak schieten |
| Kruisboog | 6 bouten | 7 | hard en door pantser, daarna een beurt spannen (`herladen`) |
| Slinger | 8 stenen | 5 | stomp, kan verdoven |
| Stokslinger | 6 keien | 6 | harder, minder zuiver |
| Werppijl, spies, steen, brandpot | 5 | 4 | hard; de brandpot doet vuurschade |
| Harpoen | 4 | 4 | het hardst |

- **Munitie** (`ik.munitie`) is per gevecht; daarna heb je alles weer. De betovering `koker` geeft er meer.
- **Dichtbij** (hij staat naast je) mik je 20% slechter, en verder dan 2 vakken 3% per vak. Kracht telt voor 60% mee.
- Raken, zones, graden, blokken, focus en publiek werken als bij een klap. Schiet je mis van buiten zijn bereik, dan sta je niet open.
- De mikrij zegt erbij wat zijn pantser van een schot tegenhoudt als dat anders is (`opties().dekkingVer`).
- De AI schiet van ver en slaat van dichtbij (`SCHIETLUST` in `ai.js`). Een tegenstander krijgt er een met `afstand: { id, stof, munitie }`; in vrij spel soms vanzelf, een van zijn gebied (`AFSTAND_KANS`).
- **In beeld** (`schermen/gevecht/animaties/schot.js`): hij wisselt van wapen, doet zijn eigen beweging (`SCHIETEN` in `spel/aanvallen/schieten.js`), en het projectiel vliegt met een spoor (`kern/vlucht.js`). Raak: het blijft in lijf of schild steken, of ketst af. Mis: hij duikt weg en het ligt in het zand.

## Het publiek

De derde speler: een meter van −100 tot +100. Treffers en combo's maken het blij, steeds hetzelfde en rusten niet. Die meter telt in elk gevecht, ook als er niemand kijkt; dan heet hij OVERWICHT.

Wie er **echt** staat te kijken, staat in `data/publiek.js`, per tegenstander: legionairs op het oefenveld, sjouwers op de kade, een stam die alleen kijkt. Alleen waar in het verhaal ook mensen zijn. In de Venen, het woud en bij de oefenpop staat dus niemand, en dan is er ook geen gejuich en geen confetti.

- Ze staan in 3D achter of om het veld (`schermen/gevecht/publiek.js`) en reageren op de zet: juichen, joelen of schrikken als hun eigen held (`voor`) een klap krijgt. In een arena springen de geschilderde tribunes.
- **Uitdagen** is een act (`schermen/gevecht/animaties/uitdagen.js`): hij gooit zijn armen open, stampt, en brult in grote letters. Elk mens heeft zijn eigen schreeuw (`public/audio/roep/`).
- Win je met het publiek aan jouw kant, dan gooien ze geld: zoveel procent van je loon als de meter staat, dus een volle meter verdubbelt het (`gooitGeld` in `data/publiek.js`, `publiekBonus` in `data/gebied/beloning.js`).
- De tekst in beeld komt van de motor, met hun naam erin (`publiekZin`). Geen losse sfeerzinnen: wat er staat, is wat er gebeurde.

## AI en bazen

- **Een ghost** (`strijder.stijl`) kiest zoals de speler die hij nadoet (`speelstijl.js`), en laat zijn plan niet zien.
- `ai.js` kiest actie en doelwit met een **eigen toevalsstroom**, zodat zijn keuzes de worpen van het gevecht niet verschuiven. Karakter: een `brein` uit `BREINEN` (standaard, woest, voorzichtig, showman, beest).
- **Verdedigen hangt af van het schild** (`SCHILD_AI`, `schildMaal`): ((1 − blok) / 0,4)². Zonder schild ×0,4, rond ×1,9, parma ×2,4, scutum ×3,2. Zo is een beter schild ook voor de AI meer waard.
- Bazen met **fases**: `fases: [{ onder: 0.35, naam, tekst, stats, vaardigheden, brein, herstel }]`. Zakt het leven onder de grens, dan verandert hij (één keer per fase) met een aankondiging.
- Een vaardigheid krijgt een klein, veilig gereedschap (`klap`, `duw`, `moe`, `publiek`, `vijanden`, `raakt`, `naar`, `terug`, `offer` …; `spel/strijd/motor.js`) en hoeft de motor niet te kennen. Monsters hebben eigen vaardigheden (vuuradem, staartzwaai, brul).

## In beeld: 3D rondom

De motor rekent met vakken op één lijn; alleen het beeld is 3D. Niets hiervan verandert een uitkomst.

- **Podiumpixels blijven de taal** van alle animaties: x langs de baan, y omlaag. `schermen/gevecht/ruimte.js` maakt er een plek in de ruimte van (`punt`, `effect`, `boven`, `anker`). Een nieuw effect hangt dus gewoon in `B.fx`, `B.vonken` of een `anker`.
- **Het decor** is een kring van vier platen (`data/rondom.js`): de plaat van het gevecht vooraan, daarnaast en erachter een spiegelbeeld of een plaat met hetzelfde licht. De vloer wordt uit de plaat zelf teruggerekend. Een nieuwe plaat: een regel in `KIM` (waar de grond begint), en als hij alleen ligt een regel in `RONDOM`.
- **Het licht van een plaat** (`data/licht.js`, `kern/ruimte/zon.js`): elke plaat heeft een sfeer (de tinten), een zon en hoogstens vier lampen (vuur, fakkels, lantaarns, de maan) op de plek waar ze geschilderd zijn. Dat geeft de figuren kleur, randlicht en een echte slagschaduw; in het donker komt die van de sterkste lampen, en vuur flakkert en gloeit op de grond.
  - Elke wand rondom heeft zijn eigen licht, gespiegeld als de plaat dat is. Dat van de wand waar je naar kijkt telt; draait de camera, dan schuift het mee.
  - Een los ding werpt een schaduw met `metSchaduw(g)` (`kern/ruimte/figuren.js`). Het publiek en een raidbaas in zijn grote aanval houden een rondje.
  - Haalt een toestel de 25 beelden per tel niet, dan vallen de slagschaduwen in twee stappen weg (`kern/ruimte/vaart.js`). Zonder videokaart, zoals bij `npm run ui`, zie je dus vaak rondjes.
  - Een plat scherm krijgt hetzelfde licht met `stage.plaatlicht` (nu alleen het kamp).
  - Een nieuwe plaat: een regel in `PLAAT` en een in `LUCHT`; `node scripts/check.js licht` zegt wat er mist.
- **Leven in de lucht** (`data/lucht.js`, `kern/ruimte/lucht.js`): elke plaat heeft een bodem en wat er rustig zweeft of waait (bladeren, vuurvliegjes, mist, stof, sneeuw). Op een trage telefoon is het de helft of niets, met dezelfde meting als de schaduwen.
- **Voeten en grond** (`schermen/gevecht/sporen.js`): rennen, landen en vallen laat stof opstuiven in de kleur van de bodem (`B.stof`), in modder en water spat het. Voetstappen blijven tot het gevecht voorbij is; hout en steen houden ze niet vast.
- **Filmeffecten** (de instelling `mooi`, in Meer en in het menu; standaard aan). Uit: niets van dit rijtje.
  - *Bloom* (`kern/ruimte/bloom.js`): lampen en vuur op een plaat stralen uit. Dat is één keer uitgerekend als de plaat laadt, op de plek van zijn lampen in `data/licht.js`. Vlammen, wapensporen en episch of legendarisch spul gloeien mee; dat kost elk beeld werk, dus alleen als het toestel alles bijhoudt (`drukte()`).
  - *Color grading* (`data/kleuring.js`, `spel/kleuring.js`): een kleurfilter per gebied of plaat over decor en figuren samen. Zak je onder een derde van je leven, dan trekt de kleur weg.
  - *Squash & stretch* (`schermen/gevecht/veer.js`): `B.veer.naar(f, hoogte)` laat iemand naar een hoogte veren; springen, landen en geraakt worden gaan vanzelf. Niet bij "minder beweging".
  - *God rays*: `stralen` in `data/lucht.js`, banen zonlicht op vier platen in het bos.
  - *Secondary motion* (`spel/figuur/zwaai.js`): mantel, los haar, lange baard en rok slepen achter iemand aan en zwaaien na. Eén gewicht aan een veer per figuur (`f.zwaai`), gerekend in `poseer`, dus ook in het kamp. Een nieuwe mantel zet zichzelf in `rig.doeken`; haar hangt aan `los(rig)`, een lange baard aan `losBaard(rig)`.
  - *Reflections* (`NAT` in `data/lucht.js`, `kern/ruimte/plas.js`): plassen op natte grond. Het decor spiegelt er zijn eigen wand in; de vechters staan er ondersteboven in, en dat laatste alleen als het toestel alles bijhoudt.
- **Tekenwerk**: wat per pixel van het hele beeld rekent, is het duurst, niet het aantal onderdelen van een figuur. Omtrek, randlicht en gloed tekenen daarom alleen de vakken waar iets staat (`kern/ruimte/vakken.js`; een vorm die zichzelf verandert zet `frustumCulled = false`, dan telt het hele beeld), en het decor zoekt op één vel met alle vier de platen en hun gloed (`velVan` in `decor.js`).
- **Gezichten** (`spel/figuur/mimiek.js`, `schermen/gevecht/mimiek.js`): `f.stemming` is een regel uit `STEMMING` (pijn, inspanning, bang, juich, neer). Knipperen doet iedereen vanzelf. Dit staat altijd aan.
- **Nadruk** (`schermen/gevecht/nadruk.js`): bij een zware klap, een kritieke treffer of een voltreffer staat alles heel even stil en schiet de camera naar voren. De klap die het gevecht beslist, gaat in slow motion tot de verliezer ligt. De klok daarvoor zit in `kern/dom.js` (`houdStil`, `zetTraag`): gebruik `tween` en `wait`, dan doet een nieuwe animatie vanzelf mee.
- **Zeldzaam spul** (`glansVan` in `spel/inventaris.js`): episch en legendarisch glanst in zijn eigen kleur, en vanaf zeldzaam trekt een zwaai een spoor in die kleur. Elk ding gaat glanzen op Lv 4 en gloeien op Lv 6 bij de smid.
- **Minder beweging** (instelling van het apparaat): geen lucht, geen stof, geen schuddende of schietende camera en geen vaandels die dichtslaan. Stilstaan en slow motion blijven.
- **Meer mensen** staan in een halve kring om hun tegenstander (`KRING`, `f.z` in meters). Wie toeslaat, stapt naar het vlak van zijn doelwit. Wie voor de hoofdrolspelers staat, wordt doorzichtig.
- **De regie** (`regie.js`) kiest per moment een shot (`SHOTS`): laag bij een baas, over de schouder van een schutter, om de winnaar heen. Zelf draaien kan altijd en gaat zes tellen voor; met de knop AUTO/ZELF gaat de regie uit (instelling `regie`; wie zijn apparaat om minder beweging vraagt, begint met ZELF).
- Bekijken in de browser (alleen bij het ontwikkelen): `__B.regie.zetHoek(90, 13)`.

## Balans

Verander je hier een getal, volg dan [balans/README.md](balans/README.md).
