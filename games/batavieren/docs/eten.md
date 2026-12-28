# Eten en dranken

Elk kamp heeft een voedselwinkel met een kok (`ga("herberg", gebied, deel)`, `schermen/herberg.js`). Je koopt er eten, dranken en runenstenen, en je slaapt er in je eigen bed.

- **Eten** is goedkoop en voor onderweg. Je eet buiten een gevecht: het geneest je, en je volgende gevecht begin je met wat extra leven (volle maag).
- **Dranken en runenstenen** zijn peperduur en voor in een gevecht. Je redt je ermee bij een baas waar je niet langs komt; wie er elk gevecht een gebruikt, gaat failliet.

## Aan welke knop draai je?

| Je wilt … | Pas aan | Nu |
|---|---|---|
| Een ander gerecht | `KAART` in `data/eten.js` | drie per gebied: hapje, specialiteit, feestmaal |
| Wat eten doet en kost | `GANGEN` in `data/eten.js` | 20, 40 of 75% leven; volle maag 3, 6 of 12%; 0,5, 1 of 2,5 keer de maat |
| Hoe sterk een drank is | `trappen` in `DRANKEN` (`data/buidel.js`) | per soort drie trappen |
| Wat een drank kost | `TRAPMAAT` en `STEENMAAT` (`data/buidel.js`), `DRANKMAAT` (`spel/proviand.js`) | trap I, II, III: 6, 16, 45 keer de maat; een steen 14; de gewone geneesdrank 4 |
| Waar een trap te koop is | `TRAP_HIER` in `data/buidel.js` | I in gebied 1 tot 5, II vanaf 4, III vanaf 7 |
| Welke spreuken in een steen zitten | `STENEN` in `data/buidel.js` | zeven, met het gebied vanaf waar je hem vindt |
| Hoe hard een steen is | `STEENKRACHT` | 1,6 keer dezelfde spreuk als move |
| Hoe vaak je iets vindt | `VONDST` in `spel/proviand.js` | na 8% van de gewonnen gevechten, meestal een steen |
| Hoeveel je draagt | `MAX_ETEN`, `MAX_BUIDEL` | 6 en 6 |
| Hoe de kok eruitziet en klinkt | `data/koks.js` | een per gebied, elk met een eigen stem |
| Wat de kok zegt | `data/kokpraat.js` | zes regels per kok; een nieuwe regel heeft een opname nodig ([stemmen maken](wereld.md#stemmen-maken)) |

**Daarna altijd** `node scripts/check.js proviand dranken`. De tweede speelt drie bazen met en zonder dure dranken en laat zien wat ze schelen.

## Regels die je moet kennen

- De **maat** (`prijzen.maat` van een gebied) is ongeveer een vijfde van wat een vrij gevecht daar oplevert. Eten rekent met de maat van zijn eigen gebied. Dranken en stenen rekenen met die van het verste gebied waar je al komt (`rijksteMaat`): teruglopen naar het woud maakt ze niet goedkoper.
- Alles staat in `save.tocht` (`knapzak`, `buidel`, `maag`; de gewone geneesdrank is `drank`), dus in het grootboek.
- In een gevecht zit alles bij elkaar in één knop, **Tasje** (`schermen/gevecht/tas.js`), met de gewone geneesdrank bovenaan. De speler leest overal "tasje"; "tas" zijn je spullen. In de code heet het `buidel`: de zet is `buidel:<id>` (`spel/strijd/buidel.js`). Hij kost je beurt, en deelt het wachten (`DRANK.afkoel`) met de gewone geneesdrank. Van dezelfde soort drank telt de sterkste.
- Geleend leven (volle maag, Reuzenhart) staat in `strijder.extra` en gaat er na het gevecht weer af.
- Alleen in gevechten die `blijvend` zijn ([de tocht](tocht.md)): niet in raids, tweegevechten of bij de stropop.
- De computer die voor jou speelt (inschatting, ghosts) gebruikt je buidel niet.

Bekijken: `?demo&ver=kust:3&kamp&herberg=dranken`, en in een gevecht `?demo&ver=kust:3&buidel=heel2,steen-vuurbal`.
