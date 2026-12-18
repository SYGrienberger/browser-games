// Je strijder groot in beeld, die je met de muis of je vinger kunt ronddraaien (en die vanzelf
// langzaam draait als je niks doet). Gebruikt door de karaktermaker en het strijderscherm.
import { el } from "../kern/dom.js";
import { bijVertrek } from "../kern/schermen.js";
import { buildFigure, applyPose, makeRenderer, POSES } from "../spel/figuur.js";

let R = null;   // één renderer voor allemaal (zelfde schaal als op het podium, met ruimte boven het hoofd)
export function draaiFiguur(look, { yaw = 25, pose = "staan" } = {}) {
  R ??= makeRenderer(240, 174, 2.76, 1.25);
  const canvas = el("canvas", { className: "draaifig", title: "Sleep om te draaien" });
  let rig, drag = null, stil = 0, id = 0, weg = false;
  const zet = (l) => { rig = buildFigure(l); applyPose(rig, POSES[pose] ?? POSES.staan); };
  zet(look);
  canvas.onpointerdown = (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => { if (drag !== null) { yaw += (e.clientX - drag) * 0.8; drag = e.clientX; stil = performance.now(); } };
  canvas.onpointerup = canvas.onpointercancel = () => (drag = null);
  const tick = (nu) => {
    if (weg || !canvas.isConnected && id) return;
    if (drag === null && nu - stil > 1500) yaw += 0.6;
    R.draw(rig.root, canvas, yaw); id = requestAnimationFrame(tick);
  };
  id = requestAnimationFrame(tick);
  const stop = () => { weg = true; cancelAnimationFrame(id); };
  bijVertrek(stop);
  return { canvas, zet, stop, draai: (d) => (yaw += d) };
}
