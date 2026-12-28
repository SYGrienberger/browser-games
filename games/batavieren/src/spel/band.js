// Wat de save over je makkers onthoudt (GROOTBOEK: de server houdt het bij). De band zelf wordt eruit uitgerekend
// (data/mening.js: banden) en staat dus nergens los.
//   praat     { "gebied:makker": "a" | "b" }          je antwoord bij het vuur (data/gesprekken.js)
//   samen     { gebied: { id, optie } }               wie je gelijk gaf toen er twee met elkaar praatten
//   arm       { "gebied:makker": { n, won, reis } }   armpje drukken: hoe vaak, of je hem daar versloeg, en op welke reis het laatst
//   dobbel    null, of het potje dat nu loopt (spel/kampspel.js); gegooid: de reis waarop je het laatst speelde
//   mee       de plek van wie met je meeloopt ("romein", "decimus", "germaan"), of null
//   draagt    van welke makker je het aandenken draagt, of null
//   aandenken [makker]                                welke je kreeg (na zijn derde missie, en die houd je)
export const legeBand = () => ({ praat: {}, samen: {}, arm: {}, dobbel: null, gegooid: -1, mee: null, draagt: null, aandenken: [] });
