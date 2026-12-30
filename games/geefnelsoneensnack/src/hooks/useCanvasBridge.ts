import { useEffect, useRef, type RefObject } from 'react';
import { CanvasController } from '../engine/CanvasController';

interface Handlers { chewBeat: () => void; chewEnd: () => void }

/** Mounts the canvas engine once the photo has loaded; handlers always call the latest closures. */
export function useCanvasBridge(canvasRef: RefObject<HTMLCanvasElement | null>, imgSrc: string, handlers: Handlers) {
  const controller = useRef<CanvasController | null>(null);
  const latest = useRef(handlers);
  latest.current = handlers;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const img = new Image();
    let ctrl: CanvasController | undefined;
    img.onload = () => {
      ctrl = new CanvasController(cv, img, { chewBeat: () => latest.current.chewBeat(), chewEnd: () => latest.current.chewEnd() });
      ctrl.start();
      controller.current = ctrl;
    };
    img.src = imgSrc;
    return () => { ctrl?.stop(); controller.current = null; };
  }, [canvasRef, imgSrc]);

  return controller;
}
