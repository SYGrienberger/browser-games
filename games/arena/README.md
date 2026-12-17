# Arena van Noviomagus

Een Batavier vecht zich een naam bij elkaar in de Romeinse arena van Nijmegen.

- `src/figuur.js`: de figuren. Een 3D-model (three.js) dat als pixel-art wordt getekend: lage resolutie, harde schaduwen, donkere omlijning. Een basislichaam met vaste keuzes (10 huidskleuren, 3 lengtes, 3 buiken, 3 schouderbreedtes) en lagen eroverheen: kapsel (10), baard, helm, kleding, pantser, mantel, schoenen, sieraden, wapen, schild. Elke laag leest de maten van het lichaam, dus alles past op alle 27 lichamen. Onder een helm geen kapsel.
- `src/gevecht.js`: de spelregels, los van de graphics. Het publiek is de derde speler: een meter van -100 tot +100.
- `src/tegenstanders.js`: startwaarden en tegenstanders; na de laatste komen ze sterker terug voor een revanche.
- `src/winkel.js`: het kamp. Alles wat smid en kleermaker verkopen (prijs, bonus, laag in figuur.js), training, en `vechtwaarden()`: start + training + uitrusting.
- `src/hud.js`: HUD en knoppen op het podium. Houten borden met hartjes in het woud, vaandels met een amfora in de arena. Links lopen, rechts AANVAL en OVERIG die als lijstje openklappen. Op een telefoon alleen liggend.
- `src/verhaal.js`: het verhaal en gebied 1, het woud (vier tegenstanders, de laatste is de baas). Pas na de baas opent gebied 2, de arena. Alle teksten van de verteller (om later in te spreken), de kale man die jouw kleren draagt en de Romeinse ronselaar.
- `src/main.js`: titelscherm, proloog (wakker worden in het bos), karaktermaker, kamp (smid, kleermaker, training) en gevecht met animaties.
- `scripts/check.js`: speelt duizenden gevechten tussen computerspelers en controleert dat ze eindigen en dat de moeilijkheid oploopt.

Ontwikkelen: `npx vite --config games/arena/vite.config.js`. Snel een gevecht zien: `?demo=0` (of 1, 2) achter de url; `?demo=0&kamp` opent het kamp met 400 sestertii, `?demo=0&verhaal` start het verhaal en `?demo=0&bos` meteen het gevecht in het bos, `?demo=0&woud=3` de baas (met `&sterk` win je makkelijk). Demo slaat niets op.

## Geluid en de reiskaart

- `src/geluid.js`: Web Audio. Effecten (`speel`), sfeer (`sfeer("bos"|"arena")`) en de ingesproken verhaalregels (`zeg`). Het geluid start na de eerste tik; de knop 🔊 zet het aan of uit (bewaard in localStorage).
- `public/audio/`: effecten (ElevenLabs), `public/audio/stem/<hash>.mp3`: elke regel uit `verhaal.js`, per tekst-hash (zie `tekstSleutel`). `src/stemmen.json` zegt welke regels een opname hebben. Een gewijzigde regel heeft dus een nieuwe opname nodig; zonder opname valt de verteller terug op alleen tekst.
- `src/kaart.js`: plekken en paden op `/bg/kaart.webp`. Gebied 1 (het woud) en 2 (Noviomagus) zijn speelbaar, de rest staat er al en komt later.
- Demo: `?demo=0&kaart` toont de reiskaart.
