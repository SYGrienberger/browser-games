// De schermen van het verbeteren bij de smid en de kleermaakster (zie ../schermen.js).
export const SMEDEN = {
  "winkel-beter": ["?demo&ver=vetera:4&set=zegetocht&winkel=vetera:smid&goud=99999", "klik:.railknoppen button:nth-last-child(2)"],
  "smeden-schroot": ["?demo&ver=vetera:4&winkel=vetera:smid&goud=99999&schroot=4500", "klik:.railknoppen button:nth-last-child(2)", "Enter", "wacht:.smeedstuk.af .knop"],
  "winkel-schroot": ["?demo&ver=vetera:4&winkel=vetera:smid&goud=99999&schroot=4500", "klik:.railknoppen button:nth-last-child(2)"],
  // het smeedmoment: tijdens het hameren, daarna wat er beter werd, en een paar stappen verder (hij glanst)
  "smeden": ["?demo&ver=vetera:4&winkel=vetera:smid&goud=99999", "klik:.railknoppen button:nth-last-child(2)", "Enter"],
  "smeden-af": ["?demo&ver=vetera:4&winkel=vetera:smid&goud=99999", "klik:.railknoppen button:nth-last-child(2)", "Enter", "wacht:.smeedstuk.af .knop"],
  "smeden-glans": ["?demo&ver=vetera:4&winkel=vetera:smid&goud=999999", "klik:.railknoppen button:nth-last-child(2)", "Enter", "wacht:.smeedstuk.af .knop", "Enter", "wacht:.smeedstuk.af .knop", "Enter", "wacht:.smeedstuk.af .knop"],
  // op Lv 4 kies je een extra; daarna staat hij eronder. En een ding dat al verder was en nog mag kiezen
  "smeden-gekozen": ["?demo&ver=vetera:4&winkel=vetera:smid&goud=999999", "klik:.railknoppen button:nth-last-child(2)", "Enter", "wacht:.smeedstuk.af .knop", "Enter", "wacht:.smeedstuk.af .knop", "Enter", "wacht:.smeedstuk.af .knop", "1", "wacht:.smeedextra.koos"],
  "smeden-lv6": ["?demo&ver=vetera:4&winkel=vetera:smid&goud=999999", "klik:.railknoppen button:nth-last-child(2)", "Enter", "wacht:.smeedstuk.af .knop", "Enter", "wacht:.smeedstuk.af .knop", "Enter", "wacht:.smeedstuk.af .knop", "1", "wacht:.smeedextra.koos", "Enter", "wacht:.smeedstuk.af .knop", "Enter", "wacht:.smeedstuk.af .knop"],
  "winkel-beter-kleer": ["?demo&ver=vetera:4&set=zegetocht&winkel=vetera:kleermaker&goud=99999", "klik:.railknoppen button:nth-last-child(2)", "Enter", "wacht:.smeedstuk.af .knop"],
};
