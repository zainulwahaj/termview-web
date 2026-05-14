import type { AnimatedSource } from "./types";

/** Synthetic animated demo GIF — pulsing concentric squares. */
export function makeDemoGif(): AnimatedSource {
  const W = 320;
  const H = 320;
  const FRAMES = 30;
  const DELAY = 60;
  const palette = ["#c6f432", "#ff5c1f", "#2e4cff", "#f4ede4", "#0a0a0a"];
  const frames: AnimatedSource["frames"] = [];

  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  for (let f = 0; f < FRAMES; f++) {
    const t = f / FRAMES;
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, W, H);
    const ringCount = 8;
    for (let i = ringCount - 1; i >= 0; i--) {
      // Each ring expands outward then loops
      const phase = (t + i / ringCount) % 1;
      const r = phase * (W * 0.55);
      ctx.fillStyle = palette[i % palette.length];
      ctx.fillRect(W / 2 - r, H / 2 - r, r * 2, r * 2);
    }
    // Rotating square in center
    const angle = t * Math.PI * 2;
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(angle);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-20, -20, 40, 40);
    ctx.restore();

    const data = ctx.getImageData(0, 0, W, H);
    frames.push({
      frame: { width: W, height: H, pixels: new Uint8ClampedArray(data.data) },
      delayMs: DELAY,
    });
  }

  return {
    frames,
    width: W,
    height: H,
    totalDurationMs: FRAMES * DELAY,
  };
}
