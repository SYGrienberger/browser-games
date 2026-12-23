// De vorm van een gesprek bij het vuur: na wat hij uit zichzelf vertelt (data/kampvuur/) vraagt hij iets, en jij antwoordt.
//   vraagt(vraag, a, b, terug)
//   a, b    [wat op de knop staat, wie het hoort, wat hij terugzegt]
//           wie: "hij" (hij mag je meer) of de plek van een makker die meeluistert ("romein", "decimus", "germaan"):
//           dan mag die je meer. Dat staat op de knop, dus je weet vooraf voor wie je kiest.
//   terug   { van: gebied, a, b }: wat hij eerst zegt over je antwoord in een eerder gebied
export const vraagt = (vraag, [ta, wa, na], [tb, wb, nb], terug = null) => ({ vraag, opties: { a: { tekst: ta, wie: wa, na }, b: { tekst: tb, wie: wb, na: nb } }, ...(terug ? { terug } : {}) });
