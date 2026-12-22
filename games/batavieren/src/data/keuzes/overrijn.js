// De keuzes van het Hoogland, over de Rijn en Colonia (gebied 7, 8 en 9). De velden: data/keuzes.js.
export const KEUZES_7_9 = {
  stam: {
    gebied: "hoogland", n: 3, stem: "Jerry", vraag: "Wat doe je met de stam van Adelmar?",
    terug: "Je denkt terug aan Adelmar Rotsvast op zijn rots. De hele stam wachtte op één zin van jou.",
    opties: {
      vrede: { tekst: "Sluit een eerlijke vrede", schuif: -10, blijft: true, na: ["\"Geen ketens, geen mijn, en wij houden onze bijlen. Goed. Mijn hand erop. Die is ook van rots.\""] },
      ontwapenen: { tekst: "Neem hun wapens af", schuif: 10, blijft: true, na: ["\"Een berg zonder stenen. Dat maak je van ons.\"", "De hamers gaan op een stapel. Een kind legt er een houten zwaardje bij."] },
    },
  },
  veleda: {
    gebied: "rijn", n: 3, stem: "Judith", vraag: "Rome wil Veleda hebben. Wat doe je?",
    terug: "Je denkt terug aan de toren aan de Lippe. Veleda keek je aan alsof ze het antwoord al wist.",
    opties: {
      gaan: { tekst: "Laat haar gaan", schuif: -15, blijft: true, na: ["\"Dan komt er een dag bij Vetera. Ik zag veel schilden drijven. Jij stond nog.\""] },
      uitleveren: { tekst: "Lever haar uit aan Rome", schuif: 15, blijft: true, na: ["\"Je redt er veel levens mee. Ze zullen je er nooit voor bedanken. Dat zag ik ook.\""] },
    },
  },
  calvus: {
    gebied: "colonia", n: 3, stem: "Alexander", vraag: "Wat doe je met het geheim van Calvus?",
    terug: "Je denkt terug aan het valse zilver van Calvus. Eén zin tegen de stadhouder was genoeg geweest.",
    opties: {
      geheim: { tekst: "Vertel het aan iedereen", goud: 1200, blijft: true, na: ["\"Dat… dat is uit zijn verband! Welk verband? Dat zoek ik nog uit!\"", "De arena fluit. Iemand gooit een ui. Je krijgt een beloning voor het aangeven van vals geld."] },
      eerlijk: { tekst: "Hou het bij een eerlijk gevecht", goud: 0, blijft: true, na: ["\"Je had me kunnen breken. En je doet niets. Wat bén jij voor iemand?\""] },
    },
  },
};
