# De bedoeling

Wat voor spel dit is, en waarom het zo werkt. Zonder code: lees dit eerst, ook als je alleen wilt meedenken. Hoe het gebouwd is, staat in de documenten waar elk stuk naar verwijst.

## In één alinea

Je bent een Batavier die naakt en zonder geheugen wakker wordt in het bos. Je **reist** over een kaart van plek naar plek, komt uitdagers tegen en beslist elke keer: **vechten of weglopen?** Je wonden neem je mee. Alleen in een kamp kun je genezen, dus elke reis is een afweging: ga ik door, of eerst terug? Wie zich voorbereidt wint; wie maar doorrent gaat dood.

![De kaart van het woud](plaatjes/gebied.webp)

## Het rondje

```mermaid
flowchart LR
  K["Kamp<br/>slapen, kopen, trainen, oefenen"] --> R["Reizen<br/>over de kaart"]
  R -- "pech" --> H["Hinderlaag<br/>vluchten of vechten"]
  R -- "soms" --> W["Iemand onderweg<br/>helpen, gokken, doorlopen"]
  R --> O["Ontmoeting<br/>verhaal, dan zijn stats"]
  H --> O
  O -- "te sterk" --> R
  O -- "ik durf" --> G["Gevecht<br/>met drankjes"]
  G -- "gewonnen: geld, ervaring, wonden" --> R
  G -- "verloren: een Soulpoint kwijt" --> K
  R --> K
```

1. **Bereid je voor in het kamp.** Koop spullen, verdeel je punten, test je wapen op de stropop, slaap in je bed.
2. **Ga op pad.** De kaart laat alleen zien waar het verhaal verdergaat en waar je al kunt komen. Wie daar staat, weet je nog niet.
3. **Onderweg kan het misgaan.** Hoe langer de weg, hoe groter de kans op een hinderlaag. Die kans zie je voordat je vertrekt. Soms staat er iemand die geen ruzie zoekt: dan kies je, en later weet hij dat nog.
4. **Kijk voor je vecht.** Eerst het verhaal, dan zijn getallen naast die van jou en een inschatting in woorden.
5. **Vecht, of loop weg.** Weglopen kost niets. Eenmaal begonnen is er geen weg terug.
6. **Tel je wonden.** Door naar de volgende, of terug naar het kamp?

![De ontmoeting: zijn getallen naast die van jou](plaatjes/ontmoeting.webp)

## Wat je er op de lange termijn voor terugkrijgt

- **Een eigen karakter.** Na de meeste verhaalgevechten beslis je wat er met de verliezer gebeurt. Dat schuift een meter tussen **Germaan** en **Romein** en geeft je een bijnaam. Er is geen goede of foute kant, en je kiest maar één keer.
- **Een sterkere strijder.** Elk level geeft een punt dat je zelf verdeelt. Er zijn geen klassen.
- **Beter materiaal.** Elk gebied heeft zijn eigen materiaal, passend bij je rang: hout en steen in het woud, koper en brons in de stad, ijzer pas als je soldaat wordt. Zo zie je aan iemand hoe ver hij is.
- **Een clan.** Samen bouw je een dorp, praat je in de clanchat en vecht je een dag lang tegen een andere clan. Je vecht dan tegen hun **ghosts**: spelers zoals ze nu zijn, nagespeeld door de computer. Niemand hoeft tegelijk online te zijn.

![Het kamp: hier bereid je je voor](plaatjes/kamp.webp)

## Waarom het zo werkt

| Keuze | Waarom |
|---|---|
| Je leven blijft staan tussen gevechten | Anders telt een gevecht alleen als je het verliest. Nu is krap winnen iets anders dan ruim winnen |
| Genezen kan pas met een bed | Je eerste geld krijgt een doel, en het kamp wordt een plek waar je naar terug wilt |
| Doodgaan kost een Soulpoint | Wie steeds iets probeert wat te moeilijk is, betaalt daarvoor. Je krijgt er elke twee uur een terug (hoogstens tien) |
| Zonder Soulpoints betaal je met geld | Je kunt **altijd** door blijven spelen; het wordt nooit wachten |
| Je ziet zijn stats vooraf | Verliezen moet voelen als je eigen keuze, niet als pech |
| Weglopen is gratis | Voorbereiden moet lonen. Alleen uit een hinderlaag is wegkomen een gok |
| Iedere verhaalvechter heeft één eigen truc, met één goed antwoord | Winnen is meer dan betere spullen: je leert iemand kennen. Hij kondigt hem aan, en na de eerste keer vertellen we wat je ertegen doet |
| Een move of spreuk kan pas als je bezield bent (vijf keer raak), en je tegenstanders spelen met dezelfde balk | Een spreuk is een hoogtepunt, geen gewone klap: je verdient hem met goed vechten en kiest zelf je moment |
| Een move leer je pas als iemand hem tegen je gebruikt | Dan weet je wat hij doet, en is elke nieuwe move een gebeurtenis. Daarna wordt hij beter door hem te gebruiken, dus je bouwt iets op |
| Een vijand die je versloeg, komt terug | Verliezen krijgt een gezicht, en de volgende keer heb je iets goed te maken |
| Steeds dezelfde aanval raakt minder vaak | Anders is elk gevecht één knop |
| Een drankje kost je beurt, daarna 4 beurten wachten | Het redt je één keer, maar je wint er geen gevecht mee dat je niet aankunt |
| Je keuzes veranderen niet dát je generaal wordt, wel welk van de drie eindes je krijgt | Het verhaal blijft te maken en in te spreken, en je hoeft nooit bang te zijn dat je iets misliep |
| Missies geven meer | Ze zijn moeilijker en liggen verder weg |
| Raids, tweegevechten en clanoorlogen met vol leven | Samen spelen mag niet afhangen van hoe jouw reis net liep |

Twijfel je over een wijziging, leg hem dan naast deze drie vragen:

1. Geeft het de speler een **echte keuze**?
2. Kon hij het **zien aankomen**?
3. Kan hij **altijd verder**?

## Wat er nu is

| | |
|---|---|
| Speelbaar | Alle tien gebieden, van Het Woud tot en met Vetera; het verhaal staat in [VERHAAL.md](../VERHAAL.md) |
| Verhaal per gebied | Drie of vier uitdagers en een baas, met keuzes erna. Vanaf gebied 4 praat je 's avonds met je makkers bij het kampvuur. Het allereerste gevecht, tegen Kale Hrodulf, heb je voordat je op de kaart komt |
| Je makkers | Zes mensen met een eigen karakter: ze stellen vragen, lopen mee, helpen in een gevecht, en hebben elk een eigen verhaal van drie missies ([makkers](makkers.md)) |
| Moves | Zeldzaam: je leert ze van wie ze tegen je gebruikt, of koopt ze van een reiziger. Ze groeien mee als je ze gebruikt |
| Verder op elke kaart | Vrij spel, overleven en een of twee missies, elk met een eigen icoon |
| Logboek | Iedereen die je tegenkwam, en alles wat er gezegd en gekozen is: terug te lezen en te horen |
| In elk kamp | Winkels, een kok met eten, dure dranken en je bed, training, stropop, kisten (ook te koop), vrienden en je clan |
| Verzamelen | 110 epische stukken in tien sets met setbonussen, en legendes die echt zeldzaam zijn, met een eigen scherm |
| Elke dag | Het prikbord: drie klussen, en elke week een baas met een extra kist |
| Op lange termijn | Prestaties met een titel, iemand die je onthoudt en terugkomt, en na het einde het verhaal opnieuw, zwaarder |
| Samen | Verschil in level maakt niet uit: iedereen vecht op het level van de sterkste. Zes raids: een baas op de kaart die je alleen met vrienden aankunt, zo vaak je wilt, met een eigen legendarisch stuk. Verder tweegevechten (als je Noviomagus hebt uitgespeeld), clanchat en clanoorlogen |

## Verder lezen

- Reizen, wonden, doodgaan en alle getallen: [De tocht](tocht.md)
- Hoe een nieuwe speler het leert: [De tutorial](tutorial.md)
- Het gevecht zelf: [Gevecht](gevecht.md)
- Sterker worden: [Progressie](progressie.md) en [Uitrusting](uitrusting.md)
- Het verhaal, per gebied: [VERHAAL.md](../VERHAAL.md)
- Clans, chat en oorlogen: [Server](server.md#clans)
- Zelf iets maken: [Toevoegen](toevoegen.md)
