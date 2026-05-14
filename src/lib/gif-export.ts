// Wraps gif.js for animated frame export.
// gif.js ships no TS types in v0.2 — we declare a minimal interface inline.

interface GifInstance {
  addFrame(
    image: CanvasImageSource | HTMLCanvasElement,
    opts?: { delay?: number; copy?: boolean },
  ): void;
  on(event: "finished", cb: (blob: Blob) => void): void;
  on(event: "progress", cb: (pct: number) => void): void;
  render(): void;
}

// Lazy import to avoid SSR / type issues.
async function getGIF(): Promise<new (opts: object) => GifInstance> {
  const mod = await import("gif.js");
  // gif.js default exports a constructor function on the module.
  // It's also attached to window.GIF when loaded via script tag — both forms work.
  return (mod as unknown as { default: new (o: object) => GifInstance }).default;
}

export async function encodeGif(
  frames: { canvas: HTMLCanvasElement; delayMs: number }[],
  onProgress?: (pct: number) => void,
): Promise<Blob> {
  if (!frames.length) throw new Error("no frames");
  const w = frames[0].canvas.width;
  const h = frames[0].canvas.height;
  const GIF = await getGIF();
  const gif = new GIF({
    workers: 2,
    quality: 10,
    width: w,
    height: h,
    workerScript: "/gif.worker.js",
  });
  for (const f of frames) {
    gif.addFrame(f.canvas, { delay: f.delayMs, copy: true });
  }
  return new Promise<Blob>((resolve, reject) => {
    gif.on("finished", (blob) => resolve(blob));
    gif.on("progress", (pct) => onProgress?.(pct));
    try {
      gif.render();
    } catch (e) {
      reject(e);
    }
  });
}
