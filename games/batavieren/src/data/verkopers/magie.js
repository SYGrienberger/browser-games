// De twee vrouwen die spreuken op je spullen leggen (data/betovering.js). Je versloeg ze allebei: hun gezicht en stem
// komen uit data/mensen.js. Velden: data/winkels.js.
import { MENSEN } from "../mensen.js";

const uit = ({ naam, stem, ch, haar, baard, uitrusting: { schild: _, ...kleren } }) => ({ naam, stem, look: { ch, haar, baard, ...kleren } });
export const MAGIEVERKOPERS = {
  wiske: {
    ...uit(MENSEN.wiske),
    welkom: ["Daar is mijn schatje weer. Mijn rug is nog blauw, hoor.", "Kom binnen. Ik beroof je niet. Ik heb nu prijzen.", "Pas op die lamp. Die bijt.", "Ruik je dat? Dat is magie. Of de kikker is over tijd.", "Leg je zwaard maar neer. Ik ga ertegen praten."],
    niks: ["Niks? Vroeger pakte ik het gewoon uit je zak. Betere tijden.", "Kijken kost ook geld. Grapje. Of niet.", "Dan zwaai ik je wel weer uit. Met een lampje."],
    gekocht: ["Zo. Niet aanraken tot het stopt met sissen.", "Als het 's nachts zingt, zing dan mee. Anders wordt het boos.", "Goed gekozen, schatje. De kikkers zijn het ermee eens."],
    duur: ["Zelfs een heks moet eten, schatje.", "Te weinig. En nee, je linkerschoen telt niet."],
    dag: ["Dag schatje. Volg geen lichtjes. Behalve de mijne.", "Loop recht naar huis. Als je kunt."],
  },
  gunna: {
    ...uit(MENSEN.gunna),
    welkom: ["De stenen zeiden al dat je kwam. Ze zeiden ook: voeten vegen.", "Ga zitten. Niet daar. Daar zit mijn man, al sinds de winter.", "Jij hebt koude handen en warme spullen. Dat moet andersom.", "Ik kerf, jij zwijgt. Zo doen we dat hier.", "Weer jij. De raaf zei het al. Die roddelt."],
    niks: ["Goed. Een rune kies je niet, die kiest jou.", "Niets? Dan kijk ik nog even in je hand. O jee. Nou ja. Dag.", "Je gaat met lege handen weg. De berg vindt dat verstandig."],
    gekocht: ["Hij brandt een beetje. Dat hoort. Dat stopt. Meestal.", "Nu zit er een stukje berg in. Wees er beleefd tegen.", "Klaar. Vraag niet wat er in het vuur zat."],
    duur: ["De goden doen het gratis. Ik niet.", "Kom terug met meer. Of met een geit."],
    dag: ["Ga. Er komt sneeuw. Er komt altijd sneeuw.", "Kijk niet om bij de derde steen."],
  },
};
