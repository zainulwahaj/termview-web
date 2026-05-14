import { useEffect, useRef, useState } from "react";
import { renderFrame, drawFrameToCanvas } from "../lib/renderers";
import type { FrameSource, RenderMode } from "../lib/types";
import { makeDemoImage } from "../lib/demo-image";

const MODES: { mode: RenderMode; label: string; ext: string }[] = [
  { mode: "ascii", label: "ASCII.TXT", ext: "TXT" },
  { mode: "block", label: "BLOCK.ANS", ext: "ANS" },
  { mode: "pixel", label: "PIXEL.PNG", ext: "PNG" },
  { mode: "sixel", label: "SIXEL.SIX", ext: "SIX" },
];

export function DemoStrip() {
  const [src, setSrc] = useState<FrameSource | null>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setSrc(makeDemoImage());
  }, []);

  useEffect(() => {
    if (!src) return;
    MODES.forEach(({ mode }, idx) => {
      const canvas = canvasRefs.current[idx];
      if (!canvas) return;
      const f = renderFrame(src, {
        mode,
        depth: "truecolor",
        width: mode === "sixel" ? 80 : 60,
        dither: false,
        charset: "standard",
      });
      canvas.width = 480;
      drawFrameToCanvas(canvas, f);
    });
  }, [src]);

  useEffect(() => {
    const t = setInterval(() => {
      setActiveIdx((i) => (i + 1) % MODES.length);
    }, 3000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {MODES.map(({ mode, label }, idx) => (
        <div
          key={mode}
          className={[
            "relative border-[3px] border-ink shadow-brut bg-canvas",
            "transition-none",
            activeIdx === idx ? "ring-4 ring-lime ring-offset-2 ring-offset-paper" : "",
          ].join(" ")}
        >
          <div className="border-b-[3px] border-ink bg-ink px-2 py-1 text-xs font-bold text-paper">
            {label}
          </div>
          <div className="aspect-[3/2] overflow-hidden bg-canvas">
            <canvas
              ref={(el) => {
                canvasRefs.current[idx] = el;
              }}
              className="h-full w-full"
              style={{ imageRendering: "pixelated" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
