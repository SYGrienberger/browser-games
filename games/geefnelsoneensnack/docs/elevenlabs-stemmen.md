# Stemmen voor ElevenLabs

Scripts om de stemmen van het spel in ElevenLabs te maken. Nu praat Nelson via de spraak van de browser (`sounds.say` in `src/audio/SoundEngine.ts`); met deze bestanden kan dat echte audio worden.

## Zo maak je ze

- **Model**: Eleven v4 (de proef met Nelson is daarmee gemaakt; v3 werkt ook). Dat spreekt Nederlands en snapt de *audio tags* tussen blokhaken (`[lacht]`-achtige aanwijzingen schrijf je in het Engels: `[laughs]`, `[chewing]`, `[whispers]`, `[excited]`, `[sighs]`, `[burps]`). Wil je ze niet, haal ze dan weg en gebruik Multilingual v2.
- **Stem**: maak per personage een stem met *Voice Design* en de beschrijving hieronder (in het Engels, dat werkt daar het best), of kies er een uit de bibliotheek die erop lijkt.
- **Lengte**: houd elke regel kort, onder de 2 seconden. In het spel overlappen ze anders.
- **Bestanden**: exporteer als mp3 en noem elk bestand naar zijn id, bijvoorbeeld `nelson_eet_1.mp3`; een tweede take krijgt `_b`. Ze staan in `public/stem/` en het moment met zijn takes staat in `src/audio/stem.ts`.
- **Stemmen**: ontworpen met de beschrijvingen hieronder en bewaard in ElevenLabs: Nelson `xRhWIEwjqVJ2xEWOvfzC`, De Frituurbaas `dC7fbxgY1tri747eYhKM`, Ome Henk `KG6lHGkYDDLKmKwFVlTu`, De Snackkoning `kJqBRkrHVXtX1ibjELw9`, Mukbang Mo `W6PXHnWLH0h4ZO0BjB7K`, De Frituurdraak `C16xcjCcLqyVI31sB4Jf`, Broeder Frituur `n6KyjAdHpikG8zqoEZqE`.
- **In het spel**: welke regel bij welk moment hoort staat in `src/audio/stem.ts`. De bestanden zijn omgezet naar mono 64 kbps (`ffmpeg -ac 1 -b:a 64k`). `draak_vers` is opgenomen maar zit er nog niet in: er is geen moment waarop je de draak iets vers geeft.
- Maak per regel 2 of 3 takes en kies de beste. Bij v3 verschilt elke take best veel.

## De personages

| Wie | Voice Design-beschrijving |
|---|---|
| **Nelson** | Young Dutch man in his twenties, warm and cheerful, a bit hoarse, always hungry. Talks fast with his mouth half full, smacks his lips, laughs easily. Casual Hollands accent, very informal. |
| **De Frituurbaas** (omroeper) | Middle-aged Dutch snack bar owner, loud and jovial, like a market seller announcing a deal. Big chest voice, slightly raspy, enthusiastic. |
| **Ome Henk** (uitdager) | Older Amsterdam man, gravelly voice, dry humor, a bit grumpy but friendly, strong Amsterdam accent. |
| **De Snackkoning** (uitdager) | Dramatic, pompous Dutch man who thinks he is royalty. Theatrical, slow and proud, rolls his r's. |
| **Mukbang Mo** (uitdager) | Young Dutch streamer, energetic, talks to his chat, mixes in English words, very upbeat. |
| **De Frituurdraak** | Small dragon, deep growly voice that cracks into a squeak, short grunts and sniffs, cute but trying to sound scary. |
| **De Nieuwslezer** (Snacknieuws) | Geen ontwerp: Michael uit de bibliotheek (`Aico6p59z1ke7BHtqmOH`), kalm, Algemeen Nederlands, rond de 50. |
| **Broeder Frituur** (tempel) | Solemn Dutch monk, slow and reverent, echoing church voice, takes deep-fried snacks very seriously. |

---

## Nelson

### Eten (bij een tik, willekeurig)
| id | Tekst |
|---|---|
| nelson_eet_1 | [chewing] Mmm, lekker! |
| nelson_eet_2 | Nog eentje! |
| nelson_eet_3 | [chewing] Krokant, hoor. |
| nelson_eet_4 | Smullen! |
| nelson_eet_5 | [happy] Heerlijk... |
| nelson_eet_6 | [chewing] Mmmh. Frituur. |
| nelson_eet_7 | Kom maar door! |
| nelson_eet_8 | [laughs] Wat een feest. |

### Per snack
| id | Tekst |
|---|---|
| nelson_frikandel | Frikandelletje! [chewing] |
| nelson_speciaal | Speciaal, met alles erop! |
| nelson_kroket | Kroketje, ja hoor. |
| nelson_bitterballen | Borreltijd! |
| nelson_kaassouffle | Au, heet! [laughs] Lekker. |
| nelson_patat | Patatje oorlog, kom maar! |
| nelson_kipcorn | Kipcorn, jawel! |
| nelson_loempia | [chewing] Knapperig, hoor. |
| nelson_bamischijf | Bamischijf, mijn favoriet! |
| nelson_mexicano | [coughs] Pittig! Water! |

### Te heet, boer, vol
| id | Tekst |
|---|---|
| nelson_heet_1 | [gasps] Te heet! Te heet! |
| nelson_heet_2 | Au au au, m'n tong! |
| nelson_boer_1 | [burps] Pardon. |
| nelson_boer_2 | [burps loudly] [laughs] Dat moest eruit. |
| nelson_boer_3 | [burps] Ruimte voor meer! |

### Gouden kroket
| id | Tekst |
|---|---|
| nelson_goud_1 | [excited] Een gouden kroket! |
| nelson_goud_2 | Pak 'm, pak 'm! |
| nelson_vreetbui_1 | [excited] Vreetbui! Alles erin! |
| nelson_vreetbui_2 | Ik kan niet meer stoppen! [laughs] |
| nelson_klikgekte | Tikken, tikken, tikken! |
| nelson_meevaller | Hé, dat scheelt! |
| nelson_ketting | Nog een! En nog een! |
| nelson_storm | [excited] Het regent kroketten! |
| nelson_brand | [gasps] Brand! De frituur staat in de fik! |
| nelson_maagpijn_1 | [groans] Oei, m'n buik... |
| nelson_maagpijn_2 | [groans] Even liggen... |
| nelson_koorts | [manic] Ik zie alles in goud! |

### Beestjes
| id | Tekst |
|---|---|
| nelson_meeuw_1 | Hé! Van mijn friet af! |
| nelson_meeuw_2 | Rotmeeuw! |
| nelson_meeuw_weg | [laughs] Wegwezen, jij! |
| nelson_wasbeer_1 | Een wasbeer! Hij gaat voor m'n bakje! |
| nelson_wasbeer_weg | Ksst! Hup, weg! |
| nelson_kat | [softly] Ah, poesje. Rustig tikken nu. |
| nelson_kat_weg | Ach nee, hij schrok. |
| nelson_mol | Mollen in de moestuin! Meppen! |
| nelson_ufo_1 | [whispers] Is dat... een ufo? |
| nelson_ufo_2 | Schiet 'm neer voor hij m'n snackbar meeneemt! |

### Groenteverse
| id | Tekst |
|---|---|
| nelson_groen_1 | [confused] Mmm... broccoli? |
| nelson_groen_2 | Nog een spruitje, graag. |
| nelson_groen_3 | Frituur? Nee dank je. |
| nelson_groen_terug | [gasps] Waar ben ik? Ik heb trek! |

### Eetwedstrijd
| id | Tekst |
|---|---|
| nelson_duel_start | Kom maar op! |
| nelson_duel_win | [laughs] Gewonnen! Volgende! |
| nelson_duel_verlies | [sighs] Volgende keer pak ik je. |

### Keuken
| id | Tekst |
|---|---|
| nelson_kook_1 | [chewing] Zelf gemaakt, dat proef je. |
| nelson_nieuw_recept | [excited] Een nieuw recept! |
| nelson_mislukt_1 | [coughs] Dat was geen snack. |
| nelson_mislukt_2 | Hmm. Ik eet het toch op. |
| nelson_bedorven | [disgusted] Bah, die is over de datum. |
| nelson_koelkast_vol | De koelkast zit vol! |

### Dieet, reïncarnatie, seizoen
| id | Tekst |
|---|---|
| nelson_dieet_1 | [sighs] Op dieet... [whispers] één frikandel mag toch? |
| nelson_dieet_2 | Ik voel me herboren! |
| nelson_reinc | [softly] Het licht... het ruikt naar frituur... |
| nelson_herboren | [gasps] Waar ben ik? Waar is de frituur?! |
| nelson_finale | Laatste uur! Alles of niks! |
| nelson_welkom_terug | [happy] Daar ben je weer! Ik heb wat gegeten, hoor. |

### 's Nachts (na middernacht)
| id | Tekst |
|---|---|
| nelson_nacht_1 | [whispers] Nachtsnack! |
| nelson_nacht_2 | [whispers] Niet tegen mama zeggen. |
| nelson_nacht_3 | Eén nog, dan ga ik slapen. |
| nelson_nacht_4 | [yawns] Wie is er nog meer wakker? |

---

## De Frituurbaas (omroeper)

Voor grote momenten, als een omroep door de snackbar.

| id | Tekst |
|---|---|
| baas_goud | Gouden kroket! Wie het eerst komt! |
| baas_vreetbui | Vreetbui! Alles zeven keer zo hard! |
| baas_klikgekte | Klikgekte! Tikken, mensen, tikken! |
| baas_storm | Kroketstorm! Grijp ze! |
| baas_ketting | Kroketketting! Laat 'm niet vallen! |
| baas_feestweek | Feestweek! Iedereen een rondje! |
| baas_finale | Nog één uur tot de finale! |
| baas_finale_klaar | En dat was het seizoen! Applaus voor de winnaars! |
| baas_nieuw_niveau | Een nieuw koksniveau! Chapeau! |

---

## Uitdagers bij de Eetwedstrijd

| id | Tekst |
|---|---|
| henk_uitdaging | Zo jochie. Denk je dat je mij kan bijhouden? |
| henk_win | [laughs] Te langzaam, jongen. Te langzaam. |
| henk_verlies | [grumbles] Ja ja. Volgende keer. |
| koning_uitdaging | Buig voor de Snackkoning! Daag mij uit, als je durft. |
| koning_win | [laughs dramatically] Zoals verwacht. Ik ben onverslaanbaar. |
| koning_verlies | Onmogelijk! Mijn kroon! |
| mo_uitdaging | Yo chat, kijk dit! Eén tegen één, let's go! |
| mo_win | [excited] Easy! Smash die like-knop! |
| mo_verlies | Nee man, chat, dit hebben jullie niet gezien. |

---

## De Frituurdraak

| id | Tekst |
|---|---|
| draak_ei | [cracking sound] [squeaks] Rrrr! |
| draak_eet_1 | [growls] [chewing] Lekker rot. |
| draak_eet_2 | [sniffs] Meer! Meer rot! |
| draak_groei | [roars, voice cracks into a squeak] Groter! |
| draak_vers | [sniffs] Bah. Te vers. |
| draak_aura | [growls proudly] Zo. Nu koken we. |

---

## Broeder Frituur (Frituurtempel)

| id | Tekst |
|---|---|
| broeder_zegen_1 | [solemn] Gezegend zij het vet. |
| broeder_zegen_2 | [solemn] Moge uw frituur nimmer doven. |
| broeder_mislukt_1 | [sighs] Het vet heeft gesproken. Het was niet goed. |
| broeder_mislukt_2 | [solemn] Boet, zondaar. Boet met maagpijn. |
| broeder_mirakel | [awed] Een frituurmirakel! Zevenenzeventig keer! |
| broeder_zonde | [whispers] Een zonde... maar wat een smaak. |
| broeder_relikwie | [awed] Een relikwie! Uit de oertijd der frituur! |

---

## Waar ze in het spel komen

| Moment | Waar in de code | ids |
|---|---|---|
| Tik op Nelson | `Snackbar.tsx` (`LINES`, `VOICE`, hete snack, boer) | `nelson_eet_*`, `nelson_<snack>`, `nelson_heet_*`, `nelson_boer_*` |
| Gouden kroket en effecten | `Snackbar.tsx` (`catchGolden`) | `nelson_goud_*`, `nelson_vreetbui_*`, `baas_*` |
| Beestjes | `Snackbar.tsx` (meeuw, wasbeer, kat, ufo), `Keuken.tsx` (mollen) | `nelson_meeuw_*`, `nelson_wasbeer_*`, `nelson_kat*`, `nelson_mol`, `nelson_ufo_*` |
| Groenteverse | `Snackbar.tsx` (`GROEN_LINES`) | `nelson_groen_*` |
| Eetwedstrijd | `Snackbar.tsx` (duel), rivalen uit `RIVALS` | `nelson_duel_*`, `henk_*`, `koning_*`, `mo_*` |
| Koken, draak | `Keuken.tsx` | `nelson_kook_*`, `nelson_mislukt_*`, `draak_*` |
| Zegeningen | `Tempel.tsx` | `broeder_*` |
| Dieet, reïncarnatie | `App.tsx` | `nelson_dieet_*`, `nelson_reinc`, `nelson_herboren` |
| 's Nachts | `Snackbar.tsx` (`NIGHT`) | `nelson_nacht_*` |

Het afspelen gaat via de bestaande `Stemmetjes van Nelson`-schakelaar in Meer. Ontbreekt een bestand, dan valt hij terug op de browserstem.

## Later toegevoegd (nog niet opgenomen)

Deze regels zitten al in het spel; tot hun opname er is, leest de stem van de browser ze voor. Opgenomen: zet de takes in `public/stem/` (`<id>.mp3` en `<id>_b.mp3`) en zet het moment met zijn id in `LINES` in `src/audio/stem.ts` (`'plek:vijver': ['nelson_plek_vijver']`, `'nieuws:weer': ['nieuws_weer']`).

### De Nieuwslezer (Snacknieuws)

Leest af en toe een kop uit het Snacknieuws voor, hooguit één per minuut. Stem: **Michael** uit de bibliotheek (`Aico6p59z1ke7BHtqmOH`), kalm en Algemeen Nederlands: een serieuze nieuwslezer met onzinnieuws. Zonder audio tags; lees het droog voor. Moment: `nieuws:<id>`.

| id | Tekst |
|---|---|
| nieuws_weer | Weerbericht: in het oosten van het land blijft het donker. Nelson staat voor de zon. |
| nieuws_file | Verkeer: file op de A2. Oorzaak: Nelson past niet meer tussen de vangrails. |
| nieuws_marathon | Sport: Nelson doet mee aan de marathon. De rest van het veld moet om hem heen. Dat duurt drie uur. |
| nieuws_getijde | Wetenschap: Nelson heeft een eigen getijde. De Noordzee trekt naar hem toe. |
| nieuws_maat | Economie: kledingmerk lanceert maat negen keer XL. Er is één klant. |
| nieuws_sjaal | Oma breit een sjaal voor Nelson. Ze is er drie jaar mee bezig en hij is nog niet om. |
| nieuws_breiclub | Breiclub koopt alle wol van Nederland op. Voor één trui. |
| nieuws_trui | Oma's trui voor Nelson is af. Het circus huurt hem als tent. |
| nieuws_bloemist | Bloemist bezorgt bloemetje voor Nelson met een hoogwerker. "Anders kom je niet bij zijn hand." |
| nieuws_weegbrug | Gezondheid: de huisarts weegt Nelson voortaan op de weegbrug van de vuilstort. |
| nieuws_vijver | Nelson neemt een duik in de vijver. De vijver ligt nu naast de vijver. |
| nieuws_stal | Boer laat Nelson schuilen in de stal. Nu schuilt de stal bij Nelson. |
| nieuws_polder | Waterschap meet hoog grondwater in de hele polder. Nelson is even gaan zitten. |
| nieuws_kermis | Kermis: het reuzenrad sluit. Nelson wilde erin, maar hij was groter. |
| nieuws_maan | Ruimtevaart: Nelson zet een stap op de maan. De maan heeft er een krater bij. |
| nieuws_mars | Marsrover zoekt al een week naar de horizon. Nelson staat ervoor. |
| nieuws_mayoweg | Sterrenkundigen zien een nieuw zwart gat op de Mayoweg. Het is Nelsons mond. |
| nieuws_amsterdam | Nelson bezoekt Amsterdam. Hij komt de stad niet in: de grachten zijn te smal. |
| nieuws_rotterdam | Rotterdam: Nelson wil de Erasmusbrug over. De brug wil niet. |
| nieuws_meeuw | Meeuw-Nelson vliegt over Scheveningen. Strandgasten rennen weg voor het onweer. |
| nieuws_oma | Oma-Nelson past niet in een rollator. Hij heeft er nu drie, aan elkaar gelast. |
| nieuws_spook | Spook-Nelson wil door de muur. Niet door, eigenlijk: de muur gaat mee. |
| nieuws_draak | Draak-Nelson spreidt zijn vleugels. Schiphol legt alle vluchten stil. |
| nieuws_heelal | Wetenschappers vinden een heelal waarin Nelson slank is. Het is leeg. |
| nieuws_jupiter | Astronomen: Nelson is met het blote oog te zien. Vanaf Jupiter. |

### Nelson: oma's, plekken en levensloop

Moment tussen haakjes.

| id | Tekst |
|---|---|
| nelson_oma_komt (`oma_komt`) | Oma! Ga lekker zitten! |
| nelson_oma_weg (`oma_weg`) | Doei oma! Dank je wel! |
| nelson_bloemetje (`bloemetje`) | Alstublieft, oma. Rustig maar. |
| nelson_vol (`vol`) | Oef. Ik zit vol. Bijna. |
| nelson_streek (`streek`) | Dit krijg je alleen hier! |
| nelson_plek_thuis (`plek:`) | Lekker thuis. |
| nelson_plek_vijver (`plek:vijver`) | Lekker bij het water! |
| nelson_plek_stal (`plek:stal`) | Het ruikt hier naar... gehakt? |
| nelson_plek_polder (`plek:polder`) | Wat een ruimte. Wat een meel! |
| nelson_plek_kermis (`plek:kermis`) | Kermis! Oliebollen! |
| nelson_plek_maan (`plek:maan`) | Een kleine hap voor Nelson! |
| nelson_plek_mars (`plek:mars`) | Rood zand, rode friet! |
| nelson_plek_mayoweg (`plek:mayoweg`) | Alles is hier mayo! |
| nelson_lijf_meeuw (`lijf:meeuw`) | Patat! Patat! Patat! |
| nelson_lijf_oma (`lijf:oma`) | Jongen, je bent zo mager. |
| nelson_lijf_draak (`lijf:draak`) | Grrr! Waar is de frituur? |
| nelson_lijf_spook (`lijf:spook`) | Boe... heb je nog een kroket? |

