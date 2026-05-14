import { useEffect, useRef, useState } from "react";
import { renderFrame, drawFrameToCanvas } from "../lib/renderers";
import type { RenderMode } from "../lib/types";
import { makeDemoImage } from "../lib/demo-image";

const MODES: { mode: RenderMode; label: string; ext: string }[] = [
  { mode: "ascii", label: "ASCII.TXT", ext: "TXT" },
  { mode: "block", label: "BLOCK.ANS", ext: "ANS" },
  { mode: "pixel", label: "PIXEL.PNG", ext: "PNG" },
  { mode: "sixel", label: "SIXEL.MP4", ext: "MP4" },
];

/**
 * Animated hero demo. Continuously renders the synthetic sunset image (with the
 * sun moving across the sky and stars twinkling), cycling between render modes.
 */
export function DemoStrip() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const tRef = useRef(0);

  // Mode cycling
  useEffect(() => {
    const t = setInterval(() => {
      setActiveIdx((i) => (i + 1) % MODES.length);
    }, 2400);
    return () => clearInterval(t);
  }, []);

  // Continuous render loop
  useEffect(() => {
    if (!canvasRef.current) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      // Advance the demo time slowly — 30s for a full sun cycle
      tRef.current = (tRef.current + dt / 30) % 1;
      const src = makeDemoImage(tRef.current);
      const mode = MODES[activeIdx].mode;
      const canvas = canvasRef.current;
      if (canvas) {
        const wrapW = wrapperRef.current?.clientWidth ?? 640;
        canvas.width = Math.min(720, wrapW);
        const f = renderFrame(src, {
          mode,
          depth: "truecolor",
          width: mode === "ascii" ? 110 : mode === "sixel" ? 130 : 90,
          dither: false,
          charset: "standard",
        });
        drawFrameToCanvas(canvas, f);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activeIdx]);

  return (
    <div className="space-y-3">
      {/* Big preview canvas */}
      <div
        ref={wrapperRef}
        className="relative border-[3px] border-ink bg-canvas shadow-brut"
      >
        <div className="flex items-center justify-between border-b-[3px] border-ink bg-ink px-3 py-1.5 text-xs font-bold text-paper">
          <span>{MODES[activeIdx].label}</span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-orange cursor-blink" />
            LIVE
          </span>
        </div>
        <div className="relative aspect-[3/2] overflow-hidden bg-canvas">
          <canvas
            ref={canvasRef}
            className="block h-full w-full"
            style={{ imageRendering: "pixelated" }}
          />
          <div className="scanlines pointer-events-none absolute inset-0" />
        </div>
      </div>
      {/* Mode tabs */}
      <div className="grid grid-cols-4 gap-2">
        {MODES.map((m, idx) => (
          <button
            key={m.mode}
            onClick={() => setActiveIdx(idx)}
            className={[
              "border-[3px] border-ink py-1.5 text-[10px] font-bold tracking-widest transition-none sm:text-xs",
              activeIdx === idx
                ? "bg-lime shadow-brut-pressed translate-x-0.5 translate-y-0.5"
                : "bg-bone shadow-brut-sm brut-press-sm",
            ].join(" ")}
          >
            {m.mode.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}
