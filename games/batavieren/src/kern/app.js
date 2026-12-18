// De app-schil: op een telefoon of tablet (aanraakscherm) draait het spel als een app op het
// hele scherm, liggend of staand. html krijgt dan de klasse "app": geen kop, het podium vult het scherm (zie
// podium.js en ui/ui.css) en bij de eerste tik vraagt het om volledig scherm.
// Op een iPhone kan dat niet vanuit de browser: daar zet je het op je beginscherm (manifest),
// dan opent het zonder balken. Het menu legt dat uit (volledigSchermUitleg).

export const isApp = matchMedia("(hover: none) and (pointer: coarse)").matches;
// Rechtop (staand) heeft een eigen indeling: het beeld bovenin, alles wat je bedient eronder
// (html krijgt de klasse "staand"; zie podium.js, ui/ui.css en voor het gevecht ui/pult.js).
const rechtop = matchMedia("(orientation: portrait)");
export const isStaand = () => isApp && rechtop.matches;
// hoeveel pixels bovenin voor de klok en de camera van de telefoon zijn (staand: het beeld begint eronder)
let peil = null;
export const veiligBoven = () => {
  if (!peil) { peil = document.createElement("div"); peil.style.cssText = "position:fixed;top:0;height:env(safe-area-inset-top);visibility:hidden;pointer-events:none"; document.body.append(peil); }
  return peil.offsetHeight;
};
export const opBeginscherm = () => matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || navigator.standalone === true;
export const kanVolledig = () => !!document.documentElement.requestFullscreen && document.fullscreenEnabled !== false;
export const isVolledig = () => !!document.fullscreenElement || opBeginscherm();

export async function volledigScherm(aan = true) {
  try {
    if (!aan) { if (document.fullscreenElement) await document.exitFullscreen(); return; }
    if (!document.fullscreenElement && kanVolledig()) await document.documentElement.requestFullscreen({ navigationUI: "hide" });
  } catch { /* niet toegestaan of niet ondersteund: dan gewoon in de browser */ }
}

export const volledigSchermUitleg = () => (kanVolledig() ? null
  : /iPhone|iPad|iPod/.test(navigator.userAgent) ? "Volledig scherm op een iPhone: tik in Safari op Deel en kies 'Zet op beginscherm'. Dan start Batavieren als app."
  : null);

if (isApp) {
  document.documentElement.classList.add("app");
  const draai = () => document.documentElement.classList.toggle("staand", rechtop.matches);
  draai(); rechtop.addEventListener("change", draai);
  // de eerste tik (een gebruikersactie is verplicht) zet het spel op het hele scherm
  if (!opBeginscherm()) addEventListener("pointerup", () => volledigScherm(), { once: true, capture: true });
  // niet per ongeluk inzoomen of de pagina laten verschuiven
  addEventListener("gesturestart", (e) => e.preventDefault());
  addEventListener("dblclick", (e) => e.preventDefault(), { passive: false });
}
