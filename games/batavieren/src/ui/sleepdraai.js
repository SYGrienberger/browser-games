// Je strijder op het podium ronddraaien: sleep over het beeld. f: een figuur (kern/podium.js).
import { bijVertrek } from "../kern/schermen.js";

export function sleepdraai(stage, f) {
  let x = null;
  const pak = (e) => { if (!e.target.closest("button")) x = e.clientX; };
  const beweeg = (e) => { if (x === null) return; f.yaw += (e.clientX - x) * 0.8; x = e.clientX; };
  const los = () => { x = null; };
  stage.classList.add("draaibaar");
  stage.addEventListener("pointerdown", pak);
  addEventListener("pointermove", beweeg); addEventListener("pointerup", los); addEventListener("pointercancel", los);
  bijVertrek(() => { removeEventListener("pointermove", beweeg); removeEventListener("pointerup", los); removeEventListener("pointercancel", los); });
}
