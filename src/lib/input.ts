import { parseGIF, decompressFrames } from "gifuct-js";
import type {
  AnimatedSource,
  FrameSource,
  InputKind,
  LoadedInput,
} from "./types";

export function detectKind(file: File): InputKind {
  const t = (file.type || "").toLowerCase();
  const name = file.name.toLowerCase();
  if (t === "image/gif" || name.endsWith(".gif")) return "gif";
  if (t.startsWith("video/") || /\.(mp4|webm|mov|m4v|ogv)$/.test(name))
    return "video";
  return "image";
}

export async function loadFile(file: File): Promise<LoadedInput> {
  const kind = detectKind(file);
  if (kind === "image") {
    const image = await loadImage(file);
    return { kind, filename: file.name, image };
  }
  if (kind === "gif") {
    const animated = await loadGif(file);
    return { kind, filename: file.name, animated };
  }
  // video
  const { videoEl, durationSec, fps } = await loadVideo(file);
  return {
    kind: "video",
    filename: file.name,
    videoEl,
    videoDurationSec: durationSec,
    videoFps: fps,
  };
}

async function loadImage(file: File): Promise<FrameSource> {
  const url = URL.createObjectURL(file);
  try {
    const img = await imageFromUrl(url);
    return imageToFrameSource(img);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function imageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = url;
  });
}

export function imageToFrameSource(img: HTMLImageElement): FrameSource {
  // Clamp very large input dimensions so we don't blow memory on huge JPGs.
  const MAX_SIDE = 2048;
  let w = img.naturalWidth;
  let h = img.naturalHeight;
  if (w > MAX_SIDE || h > MAX_SIDE) {
    const s = MAX_SIDE / Math.max(w, h);
    w = Math.round(w * s);
    h = Math.round(h * s);
  }
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  return { width: w, height: h, pixels: data.data };
}

async function loadGif(file: File): Promise<AnimatedSource> {
  const buf = await file.arrayBuffer();
  const gif = parseGIF(buf);
  const frames = decompressFrames(gif, true);
  if (!frames.length) throw new Error("GIF has no frames");

  const w = gif.lsd.width;
  const h = gif.lsd.height;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // Disposal-aware composition: previous + current patch.
  let prevImageData: ImageData | null = null;
  const out: AnimatedSource["frames"] = [];
  let totalMs = 0;

  for (const f of frames) {
    // Apply disposal of previous frame
    // disposalType: 1 = no disposal (keep), 2 = restore to bg (clear), 3 = restore to previous
    // (gifuct-js uses `disposalType` on each frame, which applies to the NEXT frame)
    // We'll restore based on the previous frame's disposal before drawing this one:
    // simplest robust approach: keep a snapshot before each draw, then handle disposal.

    // Save snapshot before drawing (for disposal=3 restore-to-previous)
    const before = ctx.getImageData(0, 0, w, h);

    // Draw current frame's patch
    const dims = f.dims;
    const patch = new ImageData(
      new Uint8ClampedArray(f.patch),
      dims.width,
      dims.height,
    );
    const patchCanvas = document.createElement("canvas");
    patchCanvas.width = dims.width;
    patchCanvas.height = dims.height;
    patchCanvas.getContext("2d")!.putImageData(patch, 0, 0);
    ctx.drawImage(patchCanvas, dims.left, dims.top);

    const imgData = ctx.getImageData(0, 0, w, h);
    const delayMs = Math.max(20, (f.delay || 10) * 10); // gif spec: hundredths of sec; min ~20ms
    totalMs += delayMs;
    out.push({
      frame: {
        width: w,
        height: h,
        pixels: new Uint8ClampedArray(imgData.data),
      },
      delayMs,
    });

    // Handle disposal for NEXT frame
    if (f.disposalType === 2) {
      // Clear patch region to transparent (bg color)
      ctx.clearRect(dims.left, dims.top, dims.width, dims.height);
    } else if (f.disposalType === 3) {
      ctx.putImageData(before, 0, 0);
    }
    prevImageData = imgData;
  }
  void prevImageData;

  return { frames: out, width: w, height: h, totalDurationMs: totalMs };
}

async function loadVideo(
  file: File,
): Promise<{ videoEl: HTMLVideoElement; durationSec: number; fps: number }> {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.src = url;
  video.muted = false;
  video.playsInline = true;
  video.preload = "auto";
  video.crossOrigin = "anonymous";
  await new Promise<void>((resolve, reject) => {
    video.onloadedmetadata = () => resolve();
    video.onerror = () => reject(new Error("Failed to load video"));
  });
  // Default to 24fps if we can't detect (browsers don't easily expose framerate)
  const fps = 24;
  return { videoEl: video, durationSec: video.duration || 0, fps };
}

/** Capture current video frame into a FrameSource via an offscreen canvas. */
export function captureVideoFrame(video: HTMLVideoElement): FrameSource {
  const w = video.videoWidth;
  const h = video.videoHeight;
  if (!w || !h) {
    return { width: 1, height: 1, pixels: new Uint8ClampedArray([0, 0, 0, 255]) };
  }
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(video, 0, 0, w, h);
  return { width: w, height: h, pixels: ctx.getImageData(0, 0, w, h).data };
}
