# De tutorial

Een nieuwe speler leert het spel door te spelen. Er is geen apart oefenlevel: op het moment dat je iets voor het eerst nodig hebt, verschijnt er één keer een korte tip bij de knop waar het om gaat.

![Een tip in het eerste gevecht](plaatjes/tip.webp)

## Afspraken

- **Niets houdt je tegen.** Je kunt altijd gewoon doorspelen.
- **Eén tip tegelijk**, hoogstens drie korte zinnen, en alleen over wat je nu kunt doen.
- **Elke tip één keer.** Uitzetten kan bij elke tip en in Meer. Daar weer aanzetten laat alles opnieuw langskomen.

## Welke tips, en wanneer

| Waar | Tip | Wanneer |
|---|---|---|
| Eerste twee gevechten | `lopen` | je staat te ver weg |
| | `slaan` | je kunt hem raken |
| | `rust` | minder dan 35% uithouding |
| | `dreiging` | hij kondigt een zware klap, een trap of een vaardigheid aan |
| | `mikken` | in je tweede gevecht, als je hem kunt raken |
| Elk gevecht op je tocht | `drank` | minder dan 45% leven en een drankje op zak |
| Kamp | `punt` | je hebt een punt te verdelen |
| | `move` | je kent een move en hebt nog een plek vrij |
| | `bed`, `slaap` | je bent gewond (en kunt een bed betalen, of hebt er een) |
| | `pad` | je eerste keer in het kamp |
| | `pop` | na drie overwinningen |
| Kaart van een gebied | `reizen` | er is een volgende stap in het verhaal |
| | `gewond` | buiten het kamp met minder dan 60% leven |
| Ontmoeting | `stats`, `weglopen` | je eerste uitdager |
| | `hinderlaag` | je eerste hinderlaag |

## Een tip erbij

1. De tekst: een regel in `LESSEN` (`src/data/lessen.js`).
2. Het moment: in het scherm `toonLes([[id, () => knop]])` (`src/kern/les.js`). In een gevecht: een regel in `kies` van `src/schermen/gevecht/lessen.js`; de bovenste gaat voor.
3. Bekijken met `&les` achter een demo-adres: `?demo&bos&les`, `?demo&woud=1&kamp=woud&les`. Zonder `&les` staan de tips in de demo uit.
4. Zet hem in de tabel hierboven, en het scherm in `scripts/ui/schermen.js`.

Wat je al zag, staat in `save.gezien["les:<id>"]`. Het ballonnetje zelf is het onderdeel [`wijzer`](../src/ui/onderdelen/wijzer/README.md).
