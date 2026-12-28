# De tocht

Reizen, hinderlagen, ontmoetingen onderweg, wonden, genezen en doodgaan. Waarom het zo werkt: [De bedoeling](bedoeling.md).

## Aan welke knop draai je?

| Je wilt … | Pas aan | Nu |
|---|---|---|
| Meer of minder hinderlagen | `HINDERLAAG.gebied`, `.wereld` in `data/hinderlaag.js`: [vast, per kaartpixel, hoogstens] | 2% tot 12% in een gebied, 6% tot 18% tussen gebieden |
| Sterkere overvallers | `HINDERLAAG.hp`, `.kracht` | 55% leven, 1 kracht minder dan vrij spel |
| Vaker of minder vaak iemand onderweg | `WEG` in `spel/onderweg.js` | 22% van de reizen zonder hinderlaag; dezelfde pas na 5 reizen weer |
| Vluchten makkelijker | `vluchtKans` in `spel/reizen.js` | 50%, ± 4% per punt verschil in behendigheid; altijd 15 tot 90% |
| De prijs van een bed, en de maat waarin al het andere rekent | `prijzen: { bed, maat }` in `data/gebied/<gebied>.regels.js` | Woud 25 en 8, Noviomagus 120 en 15, Castellum 300 en 30. Een vrij gevecht levert ongeveer vijf keer de maat op |
| Eten, dranken en runenstenen | [eten.md](eten.md) | |
| Wat een gewoon drankje doet | `DRANK` in `spel/strijd/getallen.js` | 40% leven, daarna 4 beurten wachten |
| Hoeveel je er draagt | `MAX_DRANK`, `BEGIN_DRANK` in `spel/tocht.js` | 5, en je begint met 1 |
| Wat doodgaan kost | `DOOD` in `spel/tocht.js` | 1 Soulpoint, of 25% van je geld als je er geen hebt |
| Wat een missie oplevert | `beloning` in `data/missies/<gebied>.js` | ongeveer wat vier vrije overwinningen in dat gebied opleveren, met een kist of een wapen |
| De woorden bij je kans | `WOORDEN` in `spel/inschatting.js` | vanaf 75%, 50% en 25% |
| Een plek of een weg | `KAARTEN` in `data/plaatsen.js` | zie hieronder |

**Daarna altijd** `node scripts/check.js tocht`: die laat de computer het hele woud spelen. Richtlijn: gemiddeld 2 tot 3 keer dood tot en met de baas. Raakte je het drankje of iets anders in het gevecht, dan ook `npm run balans`.

## Hoe het in elkaar zit

```mermaid
flowchart TB
  data["data/<br/>kaart, plaatsen, hinderlaag, missies"] --> spel["spel/<br/>tocht (de stand), reizen (de handelingen)"]
  spel --> schermen["schermen/<br/>reis, gebied, ontmoeting, kamp"]
  spel --> server["worker/<br/>rekent alles na"]
```

`save.tocht` is de hele stand; `spel/tocht.js` legt elk veld uit. Hij staat in het grootboek, dus de server is de baas ([server](server.md)).

| Moment | Waar |
|---|---|
| Waar ga ik verder? | `gaVerder()` in `kern/tocht.js`: hinderlaag, kamp of kaart |
| De wereldkaart | `data/kaart.js`, `schermen/reis.js` |
| De kaart van een gebied | `data/plaatsen.js`, `schermen/gebied.js` |
| De kaart schuiven en zoomen | `schermen/kaart/schuiven.js`: slepen, vegen (hij glijdt door), knijpen en scrollen (zoomt); de knopjes en grenzen in `kaartbeeld.js`. Uitzoomen kan tot de hele kaart erop past; een tik op een speld blijft een tik |
| Onderweg | handeling `reis`; `schermen/kaart/reis.js` laat je lopen. Kan de reis niet, dan zie je de kaart opnieuw met de reden (`opnieuw()` in `kern/tocht.js`) |
| Iemand onderweg | handeling `weg`; `data/onderweg.js`, `spel/onderweg.js`, `schermen/kaart/onderweg.js` |
| Oog in oog | `schermen/ontmoeting.js`, `ui/vergelijk.js`. Eén oordeel met hoogstens drie verschillen; de rest achter Alle getallen. Mis je leven, dan waarschuwt hij eerst dat je niet geslapen hebt (niet bij een hinderlaag of midden in Overleven) |
| Slapen, eten en drankjes kopen | handelingen `slaap`, `koopbed` (`spel/reizen.js`) en die van `spel/proviand.js`; `schermen/herberg.js` |
| Na een gevecht | `naGevecht`: wonden en drankjes bij, of `sterf` |
| De stropop | `data/modi/stropop.regels.js`, `schermen/kamp/oefenpop.js`, `ui/hud/schadeteller.js` |

## Regels die je moet kennen

- **`blijvend(gebied, n)`** zegt bij welke gevechten je leven blijft staan: verhaal, vrij spel, missies, overleven en hinderlagen. Niet: de proloog, raids, tweegevechten, clanoorlogen en de stropop.
- Bewaard wordt je **wond** (hoeveel leven je mist), niet je leven. Een beter pantser of een level erbij telt zo vanzelf mee.
- Sta je op de meter 40 of verder naar één kant, dan is elke derde overvaller iemand die daar boos om is: een Bataaf met een rekening, of een Romeinse patrouille (`HINDERLAAG.wraak`, teksten in `WRAAK`). Hij is even sterk als een gewone.
- **De vete** (`spel/vete.js`): wie je in vrij spel of een hinderlaag neerslaat, onthoudt je. Na drie reizen (`RUST`) kan een hinderlaag hij zijn, met hetzelfde gezicht, en elke keer dat hij wint sterker (`HINDERLAAG.vete`, hoogstens drie keer). Win je, dan is het voorbij: een kist en veel meer geld. Er is er één tegelijk (`save.vete`).
- Je **allereerste reis** is veilig. Na een hinderlaag (of als je neerging) zijn de volgende drie reizen dat ook (`RUSTIG` in `spel/tocht.js`).
- **Iemand onderweg** (`tocht.weg`) houdt je nooit tegen: je bent al aangekomen, en reis je door zonder te kiezen, dan is hij weg. Wat je koos staat in `tocht.ontmoet`: eenmalige ontmoetingen schuiven de meter een klein beetje op en kunnen later terugkomen (`als`). Wat vaker kan (`vaker`), raakt de meter niet.
- Een **plek** zie je pas als je eraan toe bent (`plaatsStand`). Vechten kan alleen waar je bent; de server controleert dat.
- **Weglopen bij overleven** begint de golven opnieuw.
- **Sluiten midden in een gevecht** is opgeven, en dat is doodgaan (`weggelopen` in `kern/scheidsrechter.js`).
- Het **toeval** van een reis volgt uit wat al in het grootboek staat (`worp`). De pagina verversen geeft dus geen nieuwe kans.

## Een plek erbij

1. Een regel in `KAARTEN[gebied].plaatsen`: `x`, `y` (kaartpixels, 960×540), `naam`, `tekst` en `vecht` (welk gevecht er wacht).
2. Een pad ernaartoe in `paden`, over de getekende weg. Een splitsing heet `k1`, `k2` … en staat in `kruis`.
3. `npm run inhoud`: zegt of hij te bereiken is en of elk gevecht een plek heeft.
4. Bekijken: `?demo&gebied=woud`.

## Iemand onderweg erbij

1. Een blok in `data/onderweg/eenmalig.js`, `vervolg.js` (met `als`) of `vaker.js`; de velden staan bovenin `data/onderweg.js`. Twee of drie opties, en minstens één die niets kost.
2. Geld reken je in de maat van het gebied (`goud: 2` = twee keer `prijzen.maat`; een geneesdrank kost er vier), zo klopt het overal.
3. `node scripts/check.js onderweg`: voert elke keuze uit, rijk en arm.
4. Bekijken: `?demo&gebied=woud&weg=<id>`. De teksten worden uitgesproken: de stem per gezicht staat in `data/bijstemmen.js`, en `node scripts/stemmen.js` zegt wat er nog opgenomen moet worden.

## Uitproberen

| Adres | Wat |
|---|---|
| `?demo&woud=2&gebied` | De kaart van het woud |
| `?demo=2&kaart` | De wereldkaart |
| `?demo=4&castellum=2&gebied` | De kaart van Castellum, na twee gevechten |
| `?demo=4&castellum=2&missie=zwaard&level=20` | Een missie, meteen in het gevecht |
| `?demo&woud=2&tegen=2&wond=15` | Een ontmoeting, gewond |
| `?demo&woud=2&gebied=woud&hinderlaag` | Een hinderlaag |
| `?demo&woud=2&gebied=woud&hinderlaag&vete=2` | Iemand die je al twee keer versloeg |
| `?demo&woud=3&gebied=woud&weg=gewonde&wond=20` | Iemand onderweg |
| `?demo=2&pop=lorica` | De stropop met pantser |
| `?demo&woud=2&kamp=woud&wond=40` | Gewond in het kamp (met `&bed`: je hebt een bed) |
| `?demo&woud=2&kamp=woud&gevallen` | Wakker worden nadat je doodging |
