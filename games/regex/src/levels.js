// De levels van Regex Express. Elk level leert één nieuw stukje.
//
// match: woorden die je regex moet vinden
// skip:  woorden die je regex juist níet mag vinden
// solution: een (korte) oplossing; de lengte daarvan is de "par" voor 3 sterren.
// `code` in intro en hint wordt als code getoond.
// scripts/check.js controleert dat elke oplossing echt werkt.

export const TIERS = [
  { id: "basis", title: "Basis", sub: "Van losse letters tot postcodes" },
  { id: "expert", title: "Expert", sub: "Woordgrenzen, terugverwijzen en vooruitkijken" },
  { id: "advanced", title: "Advanced", sub: "Echte patronen uit de praktijk" },
  { id: "recherche", title: "Advanced · Recherche", sub: "Echte zaken: logbestanden, fraude en speurwerk" },
];

export const LEVELS = [
  // ------------------------------------------------------------ basis
  {
    tier: "basis", title: "Gewoon letters", concept: "abc",
    intro: [
      "Een regex is een zoekpatroon. Het simpelste patroon is gewoon tekst: `kat` vindt elk woord waar “kat” ergens in staat.",
      "Elke wagon van de trein pakt een stukje van het woord. Lukt dat voor de hele trein, dan is het een match.",
    ],
    match: ["kat", "kater", "plakkat"],
    skip: ["hond", "kast", "maat"],
    solution: "kat",
    hint: "Welke drie letters zitten in alle groene woorden, en in geen enkel rood woord?",
  },
  {
    tier: "basis", title: "De joker", concept: ".",
    intro: [
      "Een punt `.` is een joker: hij pakt precies één teken, maakt niet uit welk.",
      "`b.l` vindt dus bal, bel en bol, maar ook b3l of b!l.",
    ],
    match: ["bal", "bel", "bil", "bol"],
    skip: ["blik", "lob", "bloem"],
    solution: "b.l",
    hint: "Alle groene woorden zijn b, iets, l. Dat “iets” is een punt.",
  },
  {
    tier: "basis", title: "Aan het begin", concept: "^",
    intro: [
      "Een `^` aan het begin betekent: hier moet de tekst beginnen. Het is een station, geen wagon: hij pakt zelf geen letter.",
      "`^st` vindt “start”, maar niet “kast”.",
    ],
    match: ["start", "stoel", "sterk"],
    skip: ["kast", "post", "soep", "sap"],
    solution: "^st",
    hint: "Ze beginnen allemaal met dezelfde twee letters. Zet `^` ervoor.",
  },
  {
    tier: "basis", title: "Aan het eind", concept: "$",
    intro: [
      "`$` is het eindstation: na `$` mag er niets meer komen.",
      "`er$` vindt “bakker”, maar niet “erwt”.",
    ],
    match: ["bakker", "slager", "visser"],
    skip: ["erwt", "herfst", "kermis", "vuur"],
    solution: "er$",
    hint: "Hoe eindigen de groene woorden allemaal?",
  },
  {
    tier: "basis", title: "Keuzevakje", concept: "[ ]",
    intro: [
      "Tussen blokhaken zet je een keuze: `[aei]` pakt één teken, en dat moet een a, e of i zijn.",
      "`p[aeo]t` vindt pat, pet en pot.",
    ],
    match: ["pak", "pek", "pik"],
    skip: ["pok", "puk", "pk"],
    solution: "[aei]k",
    hint: "Welke letters mogen er vóór de k staan? Zet die tussen `[ ]`.",
  },
  {
    tier: "basis", title: "Van tot", concept: "[0-9]",
    intro: [
      "In een keuzevakje kun je een bereik zetten met een streepje: `[a-z]` is elke kleine letter, `[0-9]` elk cijfer.",
      "Je mag ze combineren: `[a-zA-Z]` is elke letter.",
    ],
    match: ["kamer1", "kamer7", "kamer4"],
    skip: ["kamerA", "kamer", "kamerx"],
    solution: "[0-9]",
    hint: "Alleen de groene woorden hebben een cijfer.",
  },
  {
    tier: "basis", title: "Alles behalve", concept: "[^ ]",
    intro: [
      "Met een `^` direct na `[` draai je het keuzevakje om: `[^e]` pakt één teken dat géén e is.",
      "Let op: buiten blokhaken betekent `^` iets heel anders (het beginstation).",
    ],
    match: ["hok", "rot", "sop", "mol"],
    skip: ["hoek", "roet", "soep", "moer"],
    solution: "o[^e]",
    hint: "In de rode woorden staat na de o steeds een e. Vraag om een o, gevolgd door iets wat géén e is.",
  },
  {
    tier: "basis", title: "Snelkoppelingen", concept: "\\d \\w \\s",
    intro: [
      "Sommige keuzevakjes heb je zo vaak nodig dat ze een afkorting hebben:",
      "`\\d` is een cijfer (zelfde als `[0-9]`), `\\w` is een letter, cijfer of _, en `\\s` is een spatie.",
    ],
    match: ["kamer 12", "bus 7", "lijn 3"],
    skip: ["kamer twaalf", "bus zeven", "lijn"],
    solution: "\\d",
    hint: "Je zoekt een cijfer. Daar is een afkorting van twee tekens voor.",
  },
  {
    tier: "basis", title: "Eén of meer", concept: "+",
    intro: [
      "Een `+` achter iets betekent: dit één of meer keer. `m+` pakt m, mm, mmm, …",
      "Op het spoor zie je dat als een lus terug: de trein mag die wagon vaker nemen.",
    ],
    match: ["hm", "hmm", "hmmmm"],
    skip: ["h", "hum", "mmm", "hmmh"],
    solution: "^hm+$",
    hint: "Begin met h, dan een of meer m'en, en dan klaar. Gebruik `^`, `+` en `$`.",
  },
  {
    tier: "basis", title: "Nul of meer", concept: "*",
    intro: [
      "Een `*` betekent: nul of meer keer. Het mag dus ook helemaal ontbreken.",
      "Op het spoor zie je een lus terug én een omleiding eromheen.",
    ],
    match: ["bk", "bok", "book", "booook"],
    skip: ["bak", "boek", "boka"],
    solution: "^bo*k$",
    hint: "b, dan zoveel o's als je wilt (ook nul), dan k. Vergeet begin en eind niet.",
  },
  {
    tier: "basis", title: "Misschien", concept: "?",
    intro: [
      "Een `?` maakt iets optioneel: nul of één keer.",
      "`kleurs?` vindt “kleur” en “kleurs”.",
    ],
    match: ["mail", "email", "e-mail"],
    skip: ["gmail", "mails", "e-mails", "ee-mail"],
    solution: "^e?-?mail$",
    hint: "De e mag er staan, het streepje ook. Daarna altijd “mail”.",
  },
  {
    tier: "basis", title: "Precies zoveel", concept: "{n}",
    intro: [
      "Met accolades zeg je precies hoe vaak: `\\d{4}` is vier cijfers. `{2,3}` is twee tot drie keer, `{2,}` twee of meer.",
    ],
    match: ["1999", "2024", "1066"],
    skip: ["99", "12345", "20x4"],
    solution: "^\\d{4}$",
    hint: "Vier cijfers, en niets anders ervoor of erachter.",
  },
  {
    tier: "basis", title: "Groepjes", concept: "( )",
    intro: [
      "Met haakjes maak je van een paar wagons één groep. Een herhaling achter de haakjes geldt dan voor de hele groep.",
      "`(ha)+` is ha, haha, hahaha, …",
    ],
    match: ["ha", "haha", "hahaha"],
    skip: ["hah", "a", "hahah", "ah"],
    solution: "^(ha)+$",
    hint: "Zet “ha” tussen haakjes en herhaal de groep.",
  },
  {
    tier: "basis", title: "Wissels", concept: "|",
    intro: [
      "Een `|` is een wissel: het ene spoor óf het andere. `kat|hond` vindt kat of hond.",
      "Zet er haakjes omheen als de rest van je patroon voor alle sporen moet gelden: `^(kat|hond)$`.",
    ],
    match: ["kat", "hond", "vis"],
    skip: ["kater", "honden", "visser", "paard", "kip", "hand"],
    solution: "^(kat|hond|vis)$",
    hint: "Drie sporen tussen haakjes, met begin- en eindstation eromheen.",
  },
  {
    tier: "basis", title: "Postcode", concept: "alles samen",
    intro: [
      "Tijd om alles te combineren. Een Nederlandse postcode is vier cijfers, misschien een spatie, en twee hoofdletters.",
    ],
    match: ["1234 AB", "3512JK", "9999 ZZ"],
    skip: ["123 AB", "1234 ab", "12345AB", "1234 ABC"],
    solution: "^\\d{4} ?[A-Z]{2}$",
    hint: "`\\d{4}`, dan een optionele spatie, dan `[A-Z]` twee keer.",
  },
  {
    tier: "basis", title: "Mobiel nummer", concept: "alles samen",
    intro: [
      "Een mobiel nummer begint met 06, soms een streepje, en dan precies acht cijfers.",
    ],
    match: ["06-12345678", "0612345678", "06-98765432"],
    skip: ["06-1234567", "07-12345678", "06 12345678", "006-12345678"],
    solution: "^06-?\\d{8}$",
    hint: "Begin met 06, een optioneel streepje, en dan acht cijfers.",
  },

  // ------------------------------------------------------------ expert
  {
    tier: "expert", title: "Woordgrens", concept: "\\b",
    intro: [
      "`\\b` is een woordgrens: de plek tussen een letter en iets wat geen letter is (een spatie, leesteken, begin of eind).",
      "`\\bkat\\b` vindt “kat” als los woord, maar niet in “kater”.",
    ],
    match: ["de kat slaapt", "kat!", "een kat"],
    skip: ["kater", "plakkat", "katten"],
    solution: "\\bkat\\b",
    hint: "Zet aan beide kanten van “kat” een woordgrens.",
  },
  {
    tier: "expert", title: "Dubbelop", concept: "\\1",
    intro: [
      "Een groep onthoudt wat hij gepakt heeft. Met `\\1` vraag je: nog een keer precies hetzelfde als groep 1.",
      "`(.)\\1` vindt dus twee keer dezelfde letter achter elkaar.",
    ],
    match: ["boot", "kaas", "appel", "zee"],
    skip: ["bot", "kas", "apel", "ze"],
    solution: "(.)\\1",
    hint: "Pak een willekeurige letter in een groep, en vraag hem daarna nog een keer.",
  },
  {
    tier: "expert", title: "Spiegelwoord", concept: "\\1",
    intro: [
      "Een woord van drie letters dat achterstevoren hetzelfde is: de eerste en laatste letter zijn gelijk.",
    ],
    match: ["pap", "mam", "lol", "kok"],
    skip: ["pak", "map", "lot", "kook"],
    solution: "^(.).\\1$",
    hint: "Groep met één letter, dan een joker, dan dezelfde letter als de groep.",
  },
  {
    tier: "expert", title: "Vooruitkijken", concept: "(?= )",
    intro: [
      "`(?=…)` kijkt vooruit zonder iets te pakken: daarna moet dit komen. De trein staat stil terwijl hij kijkt.",
      "Zo kun je meerdere eisen stellen aan dezelfde tekst: `^(?=.*\\d)` betekent “er zit ergens een cijfer in”.",
    ],
    match: ["wacht1Woord", "Abc12345", "Fiets2025"],
    skip: ["wachtwoord", "WACHTWOORD", "abc12345", "Ab1"],
    solution: "^(?=.*\\d)(?=.*[A-Z]).{8,}$",
    hint: "Kijk vooruit naar een cijfer, kijk vooruit naar een hoofdletter, en eis dan minstens 8 tekens.",
  },
  {
    tier: "expert", title: "Alles behalve", concept: "(?! )",
    intro: [
      "`(?!…)` kijkt vooruit en eist dat iets er níet komt.",
      "`^(?!.*test)` betekent: in deze hele tekst komt “test” nergens voor.",
    ],
    match: ["app.js", "main.js", "chat.js", "jquery.min.js"],
    skip: ["app.test.js", "main.test.js", "style.css"],
    solution: "^(?!.*test).*\\.js$",
    hint: "Eerst: er mag nergens “test” in staan. Daarna: het eindigt op `\\.js` (met een backslash, want een losse punt is een joker).",
  },

  // ------------------------------------------------------------ advanced
  {
    tier: "advanced", title: "Klokkijken", concept: "uu:mm",
    intro: [
      "Een tijd op de 24-uursklok: uren van 0 tot 23 (met of zonder voorloopnul), minuten van 00 tot 59.",
    ],
    match: ["00:00", "09:45", "23:59", "7:05", "13:30"],
    skip: ["24:00", "12:60", "9:5", "12-30", "123:00"],
    solution: "^([01]?\\d|2[0-3]):[0-5]\\d$",
    hint: "Uren: `[01]?\\d` óf `2[0-3]`. Minuten: `[0-5]\\d`.",
  },
  {
    tier: "advanced", title: "Datum", concept: "dd-mm-jjjj",
    intro: [
      "Een datum als dd-mm-jjjj. Dagen 01 t/m 31, maanden 01 t/m 12. (Dat 31 februari niet bestaat, mag je vergeten.)",
    ],
    match: ["01-01-2024", "31-12-1999", "15-06-2025", "20-10-2020"],
    skip: ["32-01-2024", "00-05-2020", "12-13-2020", "1-1-2024", "12-00-2020"],
    solution: "^(0[1-9]|[12]\\d|3[01])-(0[1-9]|1[0-2])-\\d{4}$",
    hint: "Dag: `0[1-9]`, `[12]\\d` of `3[01]`. Maand: `0[1-9]` of `1[0-2]`.",
  },
  {
    tier: "advanced", title: "E-mailadres", concept: "naam@domein",
    intro: [
      "Een (simpel) e-mailadres: iets zonder spaties of @, dan één @, dan een domein met een punt erin.",
    ],
    match: ["jan@voorbeeld.nl", "a.b@c.nl", "info@pubquiz.nl"],
    skip: ["jan@", "@voorbeeld.nl", "jan de vries@x.nl", "jan@@x.nl", "jan@x"],
    solution: "^[^@\\s]+@[^@\\s]+\\.[a-z]+$",
    hint: "`[^@\\s]+` is “tekens die geen @ of spatie zijn”. Gebruik dat voor en na de @.",
  },
  {
    tier: "advanced", title: "Stotteraar", concept: "\\b(\\w+) \\1\\b",
    intro: [
      "Vind zinnen waarin per ongeluk hetzelfde woord twee keer achter elkaar staat.",
    ],
    match: ["de de kat", "het is is waar", "nou nou"],
    skip: ["de kat", "is het waar", "nou nouja", "de dek"],
    solution: "\\b(\\w+) \\1\\b",
    hint: "Een heel woord in een groep, een spatie, en dan dezelfde groep. Woordgrenzen eromheen.",
  },
  {
    tier: "advanced", title: "Kleurcode", concept: "#rrggbb",
    intro: [
      "Een kleurcode voor websites: een # en dan 3 of 6 tekens uit 0-9 en a-f (klein of groot).",
    ],
    match: ["#fff", "#00FF7f", "#c0ffee", "#ABC"],
    skip: ["fff", "#ffff", "#ggg", "#12345", "#1234567"],
    solution: "^#([\\da-fA-F]{3}){1,2}$",
    hint: "Een groep van drie hex-tekens, en die groep één of twee keer.",
  },
  // ------------------------------------------------------------ advanced · recherche
  {
    tier: "recherche", title: "Het serverlog", concept: "ERROR|FATAL",
    intro: [
      "🕵️ Zaak: de webshop lag er vannacht uit. In het logbestand staan duizenden regels; jij moet de echte foutmeldingen eruit vissen.",
      "Het niveau staat altijd als los woord in hoofdletters na de tijd: ERROR of FATAL. Een regel waarin alleen het woordje “error” in de tekst voorkomt, telt niet.",
    ],
    match: ["2024-05-01 03:12:09 ERROR database timeout", "2024-05-01 03:12:11 FATAL schijf vol", "2024-05-01 03:14:00 ERROR betaling mislukt"],
    skip: ["2024-05-01 03:12:10 WARN error rate stijgt", "2024-05-01 03:12:12 INFO no errors found", "2024-05-01 03:13:00 DEBUG ERRORS=0", "2024-05-01 03:13:30 INFO FATALE fout? nee"],
    solution: " (ERROR|FATAL) ",
    hint: "Een wissel tussen de twee woorden, met een spatie ervoor en erachter zodat ERRORS en FATALE afvallen.",
  },
  {
    tier: "recherche", title: "De getuige", concept: "K?-999-?",
    intro: [
      "🕵️ Zaak: een vluchtauto. De getuige weet nog: “Het kenteken begon met een K, in het midden stonden drie cijfers, en het eindigde op een letter.”",
      "Nederlandse kentekens van dit type zien er zo uit: twee letters, streepje, drie cijfers, streepje, één letter. Alleen hoofdletters.",
    ],
    match: ["KL-345-B", "KX-901-Z", "KT-112-D"],
    skip: ["PL-345-B", "KL-34-BB", "KL-345-9", "kl-345-b", "XKL-345-B", "KL-345-BB"],
    solution: "^K[A-Z]-\\d{3}-[A-Z]$",
    hint: "K, één hoofdletter, streepje, `\\d{3}`, streepje, één hoofdletter. Begin- en eindstation erbij.",
  },
  {
    tier: "recherche", title: "De export", concept: "[^;]*;",
    intro: [
      "🕵️ Zaak: de klantenservice heeft een export gemaakt met puntkomma's tussen de kolommen: nummer;naam;status;datum.",
      "Vind alle regels waarvan de derde kolom (de status) precies “open” is. Pas op: “open” kan ook in een naam staan.",
    ],
    match: ["1023;Jansen;open;2024-01-02", "1031;De Vries;open;2024-02-11", "1040;Open Haard BV;open;2024-03-01"],
    skip: ["1024;Open Haard BV;gesloten;2024-01-05", "1025;Bakker;heropend;2024-01-09", "1026;open;gesloten;2024-01-10", "1027;Smit;opening;2024-01-12"],
    solution: "^([^;]*;){2}open;",
    hint: "Een kolom is `[^;]*;`: tekens die geen puntkomma zijn, en dan de puntkomma. Sla er twee over en eis dan precies “open;”.",
  },
  {
    tier: "recherche", title: "Camerabeelden", concept: "CAM0[37]",
    intro: [
      "🕵️ Zaak: het schilderij verdween op 12 mei 2024 tussen 23:00 en 23:59. Alleen camera 3 en camera 7 hangen in de zaal.",
      "De bestanden heten CAMnn_jjjjmmdd_uumm.mp4. Vind precies de video's die je moet bekijken, en niets anders (geen foto's of back-ups).",
    ],
    match: ["CAM03_20240512_2315.mp4", "CAM07_20240512_2359.mp4", "CAM03_20240512_2300.mp4"],
    skip: ["CAM03_20240512_2215.mp4", "CAM13_20240512_2315.mp4", "CAM03_20240521_2315.mp4", "CAM07_20240512_2315.mp4.bak", "CAM03_20240512_2315.jpg", "CAM05_20240512_2330.mp4"],
    solution: "^CAM0[37]_20240512_23\\d\\d\\.mp4$",
    hint: "Bijna alles is vaste tekst. Alleen het cameranummer is een keuze `[37]` en de minuten zijn `\\d\\d`. Vergeet de backslash voor de punt niet.",
  },
  {
    tier: "recherche", title: "Grote bedragen", concept: "€ 1.250,00",
    intro: [
      "🕵️ Zaak: de fraudeafdeling wil alle overboekingen van duizend euro of meer zien.",
      "De bank schrijft bedragen als € 1.250,00: een punt tussen elke drie cijfers en twee cijfers achter de komma. Een spatie na het €-teken mag, maar hoeft niet.",
    ],
    match: ["overboeking € 1.250,00 aan J. Smit", "€12.000,50 naar rekening 44", "terugbetaling € 1.000.000,00 (!)"],
    skip: ["overboeking € 999,99 aan J. Smit", "€ 50,00 boodschappen", "€ 1.25 fooi", "huisnummer 1.250", "tank van 1.250,00 liter"],
    solution: "€ ?\\d{1,3}(\\.\\d{3})+,\\d\\d",
    hint: "€, een optionele spatie, 1 tot 3 cijfers, en dan één of meer keer “punt + drie cijfers”. Sluit af met een komma en twee cijfers.",
  },
  {
    tier: "recherche", title: "Spamfilter", concept: "SCHREEUW",
    intro: [
      "🕵️ Zaak: de mailbox loopt vol met spam. Spammers schreeuwen: minstens drie woorden in HOOFDLETTERS achter elkaar.",
      "Afkortingen zoals HR, NS of ABN AMRO komen ook in gewone mails voor, maar nooit drie op een rij.",
    ],
    match: ["GRATIS GELD VOOR JOU", "Nu: WIN EEN IPHONE vandaag", "Laatste kans!! KLIK HIER NU"],
    skip: ["Vergadering met HR om 10:00", "Uw NS-kaart verloopt", "PDF van je ABN AMRO rekening", "WIN een prijs NU"],
    solution: "([A-Z]{2,} ){2}[A-Z]{2,}",
    hint: "Een hoofdletterwoord met een spatie erachter, twee keer, en dan nog een hoofdletterwoord.",
  },
  {
    tier: "recherche", title: "Nachtelijke login", concept: "(23|0[01])",
    intro: [
      "🕵️ Zaak: iemand logde 's nachts in op het boekhoudsysteem. Het verdachte tijdvak loopt van 23:00 tot 01:59.",
      "Vind alle regels met “login” in dat tijdvak. Een “logout” of een login overdag telt niet.",
    ],
    match: ["[23:14] login sanne", "[00:02] login admin", "[01:47] login piet"],
    skip: ["[22:59] login jan", "[02:00] login admin", "[00:30] logout admin", "[13:00] login kees", "[11:15] login eva"],
    solution: "^\\[(23|0[01]):\\d\\d\\] login",
    hint: "Het uur is 23 óf 00/01. Let op: `[` is speciaal, dus een echt blokhaakje schrijf je als `\\[`.",
  },
  {
    tier: "recherche", title: "Amsterdam", concept: "1000–1109",
    intro: [
      "🕵️ Zaak: alle aangiftes uit Amsterdam moeten naar de juiste afdeling. Amsterdamse postcodes lopen van 1000 tot en met 1109.",
      "De postcode staat ergens in het adres: vier cijfers, misschien een spatie, twee hoofdletters.",
    ],
    match: ["Damrak 1, 1012 LG Amsterdam", "Kalverstraat 92, 1012PH", "Bijlmerdreef 101, 1102 AB Amsterdam", "IJburglaan 2, 1087 AA"],
    skip: ["Hoofdweg 3, 1110 AB Diemen", "Stationsplein 1, 2011 LR Haarlem", "Kantoor 1050, tweede etage", "Ringweg 12, 11012 AB", "Dorp 4, 0999 ZZ"],
    solution: "\\b1(0\\d|10)\\d ?[A-Z]{2}\\b",
    hint: "1000-1099 is “1, 0, cijfer, cijfer”. 1100-1109 is “1, 10, cijfer”. Zet die twee in een wissel na de 1.",
  },
  {
    tier: "recherche", title: "Gelekte wachtwoorden", concept: "naam+jaar",
    intro: [
      "🕵️ Zaak: er is een lijst met wachtwoorden gelekt. De meest gekraakte vorm is een woord met een geboortejaar erachter (1950 t/m 2029), soms met een ! aan het eind.",
      "Vind die zwakke wachtwoorden, zodat die mensen een mail krijgen.",
    ],
    match: ["Sanne1987", "voetbal2024!", "Rotterdam1999", "Max2005"],
    skip: ["S@nne#87x", "2024voetbal", "Sanne12345", "kat2031", "pizza1949", "Sanne1987!!"],
    solution: "^[A-Za-z]+(19[5-9]|20[0-2])\\d!?$",
    hint: "Letters, dan een jaartal: 19 met 5-9 óf 20 met 0-2, en dan nog één cijfer. Daarna een optioneel uitroepteken.",
  },
  {
    tier: "recherche", title: "Het telefoonnummer", concept: "+31 / 06",
    intro: [
      "🕵️ Zaak: in de getuigenverklaringen staan mobiele nummers op allerlei manieren: 06-12345678, 06 12345678, +31612345678, +31 6 12345678 of 0031 6 12345678.",
      "Vind ze allemaal. Een vast nummer, een Belgisch nummer of een nummer met te veel of te weinig cijfers telt niet.",
    ],
    match: ["bel me op 06-12345678", "nummer: 06 87654321", "+31612345678", "app naar +31 6 12345678", "0031 6 11223344"],
    skip: ["bel me op 06-1234567", "kantoor 020-1234567", "+32 6 12345678", "06-123456789", "zaaknummer 2006-12345678x"],
    solution: "(\\+31|0031|0) ?6[ -]?\\d{8}\\b",
    hint: "Het begin is +31, 0031 of 0 (een wissel), dan misschien een spatie, de 6, misschien een spatie of streepje, en acht cijfers. Een `\\b` aan het eind voorkomt een negende cijfer.",
  },
  {
    tier: "recherche", title: "De kluiscode", concept: "\\3\\2\\1",
    intro: [
      "🕵️ Zaak: de kluiskraker liet een briefje met mogelijke codes achter. Hij vertelde in het verhoor: “Mijn codes zijn altijd zes cijfers, en je leest ze van voor naar achter en van achter naar voor hetzelfde.”",
      "Vind de codes die hij echt gebruikt kan hebben.",
    ],
    match: ["123321", "908809", "555555", "100001"],
    skip: ["123123", "12321", "1233210", "123312", "12aa21"],
    solution: "^(\\d)(\\d)(\\d)\\3\\2\\1$",
    hint: "Onthoud drie cijfers in drie groepen, en vraag ze daarna in omgekeerde volgorde terug met `\\3\\2\\1`.",
  },
  {
    tier: "recherche", title: "Schrijfstijl", concept: "(?=…)(?=…)",
    intro: [
      "🕵️ Zaak: een anonieme dreigbrief. De verdachte heeft twee gewoontes: na een punt typt hij altijd twee spaties, en hij schrijft “ff” in plaats van “even”.",
      "Vind de berichten waarin beide gewoontes voorkomen. Met twee vooruitblikken aan het begin kun je twee eisen stellen, in willekeurige volgorde.",
    ],
    match: ["Ben ff weg.  Tot zo", "Klopt.  Ik kom ff langs", "Ff wachten.  Ik bel ff terug"],
    skip: ["Ben ff weg. Tot zo", "Klopt.  Ik kom even langs", "Koffie.  Effe niet", "ff.dus. ok", "Ben ffs weg.  Tot zo"],
    solution: "^(?=.*\\.  )(?=.*\\bff\\b)",
    hint: "`(?=.*\\.  )`: ergens een punt met twee spaties. `(?=.*\\bff\\b)`: ergens “ff” als los woord. Let op: Ff met hoofdletter hoeft niet.",
  },
  {
    tier: "recherche", title: "Kapotte HTML", concept: "</\\1>",
    intro: [
      "🕵️ Zaak: de nieuwsbrief ziet er raar uit. Ergens is een tag niet goed afgesloten.",
      "Vind de stukjes waarbij de sluittag precies dezelfde naam heeft als de openingstag, zoals `<b>vet</b>`. Gebruik een terugverwijzing.",
    ],
    match: ["<b>vet</b>", "<em>schuin</em>", "zie <p>hallo</p> hier", "<h2>Kop</h2>"],
    skip: ["<b>vet</i>", "<p>hallo<p>", "<em>schuin</e>", "<h2>Kop</h3>", "b>vet</b>"],
    solution: "<(\\w+)>[^<]*</\\1>",
    hint: "Onthoud de tagnaam in een groep, pak de tekst ertussen met `[^<]*` en vraag de naam terug met `\\1` in de sluittag.",
  },
  {
    tier: "recherche", title: "Dubbel betaald", concept: "(…).*\\1",
    intro: [
      "🕵️ Zaak: sommige facturen zijn twee keer betaald. In de bankomschrijving staat dan hetzelfde factuurnummer twee keer.",
      "Een factuurnummer is jjjj-nnnn, bijvoorbeeld 2024-0193. Een nummer dat toevallig ín een ander nummer zit, telt niet.",
    ],
    match: ["betaling 2024-0193 en 2024-0193", "2023-1111 / 2023-1111", "fact. 2024-0007 herinnering 2024-0007 voldaan"],
    skip: ["betaling 2024-0193 en 2024-0194", "2024-0193 en 12024-0193", "2024-01931 en 2024-0193", "2024-0193"],
    solution: "\\b(\\d{4}-\\d{4})\\b.*\\b\\1\\b",
    hint: "Pak een factuurnummer in een groep, met woordgrenzen eromheen. Dan `.*` en weer `\\b\\1\\b`.",
  },
  {
    tier: "recherche", title: "Het IBAN", concept: "IBAN",
    intro: [
      "🕵️ Zaak: een oplichter vraagt mensen geld over te maken. Zoek alle Nederlandse rekeningnummers in de chatberichten.",
      "Een Nederlands IBAN is NL, twee cijfers, vier hoofdletters (de bank) en tien cijfers. Mensen schrijven het aan elkaar of in blokjes van vier: NL91 ABNA 0417 1643 00.",
    ],
    match: ["NL91ABNA0417164300", "NL91 ABNA 0417 1643 00", "NL20INGB0001234567", "NL02 RABO 0123 4567 89"],
    skip: ["NL91 ABNA 0417 1643 0", "nl91abna0417164300", "BE68539007547034", "NL91ABN0417164300", "NL91ABNA04171643001"],
    solution: "^NL\\d\\d ?[A-Z]{4}( ?\\d{4}){2} ?\\d\\d$",
    hint: "Na de bankcode komen twee blokjes van vier cijfers, elk met een optionele spatie ervoor, en dan nog een optionele spatie en twee cijfers.",
  },
  {
    tier: "recherche", title: "Versienummers", concept: "1.14.3-beta",
    intro: [
      "🕵️ Zaak: de app crasht op sommige telefoons. In de crashrapporten staan versienummers, maar ook allerlei rommel die erop lijkt.",
      "Een geldig versienummer is drie getallen met punten ertussen, zonder voorloopnullen (wel een losse 0). Daarna mag een label komen, zoals -beta.2.",
    ],
    match: ["1.0.0", "2.14.3", "3.0.0-beta.2", "0.9.12", "10.20.30-rc1"],
    skip: ["1.0", "v1.0.0", "1.0.0.0", "01.0.0", "1.02.3", "1.0.0-"],
    solution: "^(0|[1-9]\\d*)(\\.(0|[1-9]\\d*)){2}(-[\\w.]+)?$",
    hint: "Eén getal is `(0|[1-9]\\d*)`: een losse 0, of een cijfer behalve 0 met daarachter wat je wilt. Daarna twee keer “punt + getal”, en een optioneel label `(-[\\w.]+)?`.",
  },
  {
    tier: "recherche", title: "Tijdstempels", concept: "ISO 8601",
    intro: [
      "🕵️ Zaak: twee systemen schrijven tijden in hetzelfde log. Alleen de ISO 8601-tijden zijn betrouwbaar voor de tijdlijn.",
      "Zo'n tijd is jjjj-mm-ddTuu:mm:ss, misschien met milliseconden (.123), en altijd een tijdzone: Z of +01:00 / -05:00.",
    ],
    match: ["2024-03-15T14:30:00Z", "2024-03-15T14:30:00.123Z", "2024-12-01T08:00:00+01:00", "2023-07-04T23:59:59-05:00"],
    skip: ["2024-03-15 14:30:00", "2024-3-15T14:30:00Z", "2024-03-15T14:30Z", "2024-03-15T14:30:00", "2024-03-15T14:30:00+0100"],
    solution: "^\\d{4}(-\\d\\d){2}T\\d\\d(:\\d\\d){2}(\\.\\d+)?(Z|[+-]\\d\\d:\\d\\d)$",
    hint: "Datum, T, tijd, dan optioneel `(\\.\\d+)?`, en tot slot een wissel: Z óf een plus/min met uu:mm.",
  },
  {
    tier: "recherche", title: "Het IP-adres", concept: "0-255",
    intro: [
      "🕵️ Zaak: de hacker liet sporen na in het firewall-log. Daar staan IP-adressen, maar ook versienummers en kapotte regels die erop lijken.",
      "Een IPv4-adres is vier getallen van 0 tot en met 255, met punten ertussen. 256 of hoger kan niet.",
    ],
    match: ["192.168.1.1", "10.0.0.255", "8.8.8.8", "172.16.254.3"],
    skip: ["256.1.1.1", "192.168.1", "1.2.3.4.5", "192.168.1.300", "10.0.0.2555", "1.2.3.a"],
    solution: "^((25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(25[0-5]|2[0-4]\\d|1?\\d?\\d)$",
    hint: "Een getal tot 255 is: `25[0-5]`, `2[0-4]\\d` of `1?\\d?\\d`. Zet dat met een punt in een groep, drie keer, en daarna nog één getal.",
  },
  {
    tier: "recherche", title: "Phishing", concept: "(?!ing.nl)",
    intro: [
      "🕵️ Zaak: klanten krijgen mails die van de ING lijken te komen. Vind alle links waarvan het domein “ing” bevat maar níet echt van ing.nl is.",
      "Het domein is alles tussen // en de eerste /. Echte links zijn ing.nl of een subdomein zoals mijn.ing.nl. Een link naar een andere bank met “ing” in het pad is gewoon veilig.",
    ],
    match: ["https://ing-veilig.nl/inloggen", "https://ing.nl.inlog-check.com/", "http://mijn-ing.com/pas", "https://www.ing.nl-beveiliging.net/x"],
    skip: ["https://ing.nl/inloggen", "https://mijn.ing.nl/internetbankieren", "https://www.rabobank.nl/betaling", "https://www.ing.nl"],
    solution: "//(?!([\\w-]+\\.)*ing\\.nl(/|$))[^/]*ing",
    hint: "Na `//` kijk je vooruit: komt hier (sub.)ing.nl gevolgd door / of het einde? Dan níet. Anders: zoek “ing” vóór de eerste /, met `[^/]*ing`.",
  },
  {
    tier: "recherche", title: "Het meesterbrein", concept: "uniek",
    intro: [
      "🕵️ Laatste zaak: het meesterbrein gebruikt een eigen wachtwoordregel. Minstens acht tekens, en geen enkel teken komt twee keer voor (hoofdletters en kleine letters tellen als verschillend).",
      "Vind zijn wachtwoorden tussen de rest. Combineer een negatieve vooruitblik met een terugverwijzing: “er bestaat géén teken dat later nog eens terugkomt”.",
    ],
    match: ["Fietsbak", "zebra!42X", "Kwartsj9", "Pubqiz17"],
    skip: ["Wachtwoord", "Abc123", "Pubquiz1", "zebra!42Xz", "Kampvuur"],
    solution: "^(?!.*(.).*\\1).{8,}$",
    hint: "`(?!.*(.).*\\1)`: kijk vooruit of er ergens een teken is dat later weer voorkomt; zo ja, dan niet. Daarna `.{8,}` voor de lengte.",
  },
];
LEVELS.forEach((l, i) => (l.n = i + 1));
export const par = (l) => l.solution.length;

// Sterren: opgelost = 1, binnen 1,5× par = 2, op of onder par = 3.
export function stars(level, length) {
  if (length == null) return 0;
  const p = par(level);
  return length <= p ? 3 : length <= Math.ceil(p * 1.5) ? 2 : 1;
}

// Controleert een patroon tegen een level met de echte RegExp.
export function judge(level, pattern) {
  let re;
  try { re = new RegExp(pattern); } catch (e) { return { error: e.message }; }
  const res = (w) => { const m = re.exec(w); return m ? { start: m.index, end: m.index + m[0].length } : null; };
  const match = level.match.map((w) => ({ w, m: res(w), want: true }));
  const skip = level.skip.map((w) => ({ w, m: res(w), want: false }));
  const ok = pattern.length > 0 && match.every((x) => x.m) && skip.every((x) => !x.m);
  return { match, skip, ok };
}
