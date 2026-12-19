# Progressie

Geen klassen: je wordt beter in wat je doet, en wat je draagt en kunt maakt bepaalde acties beter.

## Skills

`SKILLS` in `spel/skills.js`, level 1 tot **100**, om te grinden.

| Groep | Skill | Wat het doet |
|---|---|---|
| Strijd | aanval | raakkans |
| | kracht | schade |
| | verdediging | blokken: er komt minder door (`stat: "blok"`) |
| Lijf en adem | gezondheid | leven |
| | behendigheid | raken en ontwijken |
| | uithouding | adem, rennen goedkoper |
| | pantserdracht | zwaar pantser hindert en slijt minder (`stat: "slijt"`) |
| Kunsten | wapenkunst | de vaardigheden van je wapen |
| | vechtkunst | schoppen, blote handen, moves |
| | charisma | het publiek |
| Later | afstand, bezwering, temmen, leiderschap | staan klaar (`later`), kamp toont ze grijs, `geefXp` geeft ze niets |

Een `later`-skill openzetten: regels in `XP_REGELS`, `aanpassingen` en `mijlpalen` invullen, `later` weghalen.

## De kromme

`XP_VOOR` verdubbelt elke 10 levels.

| Level | 2 | 10 | 20 | 50 | 70 | 89 | 100 |
|---|---|---|---|---|---|---|---|
| Xp | 70 | ≈ 1.000 | ≈ 3.600 | ≈ 33.000 | ≈ 120.000 | ½ van 100 | ≈ 885.000 |

Doel: level ~5 na het woud, ~10–20 in Noviomagus, ~70 aan het eind van gebied 10; 100 is voor wie blijft grinden. `scripts/check.js` bewaakt het tempo. Het verband met de sterkte van spullen staat in [balans/schaal.md](balans/schaal.md).

## Xp

`xpVan(opzet, log, id)` speelt het gevecht na en telt per gebeurtenis (`XP_REGELS`). Hoe je vecht, bepaalt wat je traint:

- snel → aanval, zwaar → kracht, normaal → beide; blote handen ook vechtkunst;
- schade doen en opvangen → gezondheid; blokken → verdediging; klappen op je pantser → pantserdracht; ontwijken → behendigheid;
- rennen en rusten → uithouding; wapenvaardigheden → wapenkunst; het publiek → charisma.

Xp hangt aan de schade, dus sterkere tegenstanders geven vanzelf meer.

- Elk level levert een klein beetje op (`aanpassingen(L)`); op 25, 50, 75 en 100 een **mijlpaal** (★). `aanpassingenOp(id, L)` geeft beide.
- `strijdniveau(save)`: je gevechtswaarde in één getal.
- Na een gevecht komen de xp-chips onder de uitslagknoppen (`toonXp`). Goud: een level erbij; ★: een mijlpaal.
- Oude saves: `migreerXp` (`save.xp._v = 2`) en `vanTraining` (oude training met geld), in `vulAan`, dus ook op de server.

## Eisen op uitrusting

`eis: { verdediging: 10 }` op een item: kopen en aantrekken pas met dat level (`koop` en `draag` in `spel/handelingen.js`, dus ook op de server). Wat je al aanhebt, houd je aan.

## Kenmerken en aanpassingen

- **Kenmerken** (`spel/kenmerken.js`): labels op acties (`ACTIE_KENMERKEN`: aanval, snel, zwaar, schop, lopen, ren, verdedig, rust, publiek, vaardigheid) en op vaardigheden.
- **Aanpassingen** op items en skills:

  | Vorm | Betekent |
  |---|---|
  | `{ kenmerk, kost }` | × uithouding |
  | `{ kenmerk, kans }` | + trefkans |
  | `{ kenmerk, schade }` | × schade |
  | `{ stat, plus }` | + stat |
  | `voorwaarde` | alleen als (`VOORWAARDEN`: zonderSchild, lichtGekleed, zwaarGepantserd …) |

- `vechtwaarden` bouwt ze in `strijder.aanp`; de motor vraagt alleen `kostVan`, `kansErbij` en `schadeMaal`. Zo werken laarzen, een lorica of een mouwloze tuniek zonder dat de motor items kent.

## Moves

- Moves (`data/moves.js`, `spel/moves.js`) zijn vaardigheden die je leert (`set: "monnik"` in `VAARDIGHEDEN`, kenmerk `martiaal`). Je neemt er hoogstens `MAX_GEKOZEN` (3) mee, naast wat je wapen kan.
- Zolang je een move uit een set meeneemt, gelden de aanpassingen van die set. De monnik (De open hand) vecht beter licht gekleed en met blote handen.
- `save.moves = { geleerd, gekozen }` staat in het grootboek: alleen `leer(save, id)` in een beloning geeft een move. **Nu geeft nog niets een move** (bewaakt in `check.js`). Uitproberen: `?demo&monnik`.
