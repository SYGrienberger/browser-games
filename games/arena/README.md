# Arena van Noviomagus

Een Batavier vecht zich een naam bij elkaar in de Romeinse arena van Nijmegen.

- `src/figuur.js`: de figuren. Een 3D-model (three.js) dat als pixel-art wordt getekend: lage resolutie, harde schaduwen, donkere omlijning. Een basislichaam met vaste keuzes (10 huidskleuren, 3 lengtes, 3 buiken, 3 schouderbreedtes) en lagen eroverheen: kapsel (10), baard, helm, kleding, pantser, mantel, schoenen, sieraden, wapen, schild. Elke laag leest de maten van het lichaam, dus alles past op alle 27 lichamen. Onder een helm geen kapsel.
- `src/gevecht.js`: de spelregels, los van de graphics. Het publiek is de derde speler: een meter van -100 tot +100.
- `src/tegenstanders.js`: startwaarden en tegenstanders; na de laatste komen ze sterker terug voor een revanche.
- `src/winkel.js`: het kamp. Alles wat smid en kleermaker verkopen (prijs, bonus, laag in figuur.js), training, en `vechtwaarden()`: start + training + uitrusting.
- `src/verhaal.js`: het begin van het verhaal. Alle teksten van de verteller (om later in te spreken), de kale man die jouw kleren draagt en de Romeinse ronselaar.
- `src/main.js`: titelscherm, proloog (wakker worden in het bos), karaktermaker, kamp (smid, kleermaker, training) en gevecht met animaties.
- `scripts/check.js`: speelt duizenden gevechten tussen computerspelers en controleert dat ze eindigen en dat de moeilijkheid oploopt.

Ontwikkelen: `npx vite --config games/arena/vite.config.js`. Snel een gevecht zien: `?demo=0` (of 1, 2) achter de url; `?demo=0&kamp` opent het kamp met 400 sestertii, `?demo=0&verhaal` start het verhaal en `?demo=0&bos` meteen het gevecht in het bos. Demo slaat niets op.
