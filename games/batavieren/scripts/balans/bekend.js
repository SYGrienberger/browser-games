// Bekende afwijkingen in de spullen van het spel: wat scripts/balans/spel.js vindt maar nog niet
// opgelost is. Een nieuwe afwijking laat `npm run balans` falen; een afwijking hier niet.
// Haal een regel weg zodra hij opgelost is (de balansrun meldt dat vanzelf).
// Sleutel: "duur<goedkoop" (duurder item wint minder) of "item>max" (te sterk).
export const BEKEND = {
  "vleugel<pilum": "Vleugelknots is duur maar zwak: breekt pantser snel, de schade daarna komt te laat in het gevecht.",
  "vleugel<gladius": "Zie vleugel<pilum.",
  "vleugel<bijl": "Zie vleugel<pilum; de strijdbijl is ook aan de sterke kant voor 120.",
  "scutum<geen-schild": "Scutum kost uithouding en behendigheid (−1) en de AI verdedigt er te weinig mee om dat terug te winnen.",
};
