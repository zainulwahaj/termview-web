/**
 * Video export using MediaRecorder + canvas.captureStream.
 * Falls back from MP4 (Safari) to WebM (everyone else).
 *
 * For video input, audio is captured from the source via videoEl.captureStream()
 * and mixed onto the canvas stream.
 */

import { captureVideoFrame } from "./input";
import { drawFrameToCanvas, renderFrame } from "./renderers";
import type {
  AnimatedSource,
  RenderOptions,
} from "./types";

export interface VideoExportOptions {
  fps?: number;
  bitrate?: number;
  preserveAudio?: boolean;
  maxDurationSec?: number;
  onProgress?: (pct: number) => void;
}

/** Pick the best supported mime type. Returns null if MediaRecorder is unavailable. */
export function pickVideoMime(): { mime: string; ext: string } | null {
  if (typeof MediaRecorder === "undefined") return null;
  const candidates = [
    { mime: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", ext: "mp4" },
    { mime: "video/mp4", ext: "mp4" },
    { mime: "video/webm;codecs=vp9,opus", ext: "webm" },
    { mime: "video/webm;codecs=vp8,opus", ext: "webm" },
    { mime: "video/webm", ext: "webm" },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mime)) return c;
  }
  return null;
}

export function isVideoExportSupported(): boolean {
  return !!pickVideoMime();
}

/** Encode a video by playing through the source and recording the rendered canvas. */
export async function encodeVideoFromSource(
  videoEl: HTMLVideoElement,
  renderTarget: HTMLCanvasElement,
  options: RenderOptions,
  exportOptions: VideoExportOptions = {},
): Promise<{ blob: Blob; ext: string }> {
  const mime = pickVideoMime();
  if (!mime) throw new Error("Video recording not supported in this browser");

  const fps = exportOptions.fps ?? 24;
  const bitrate = exportOptions.bitrate ?? 4_000_000;
  const maxDuration = exportOptions.maxDurationSec ?? 60;

  // Stream the canvas
  // captureStream is supported on HTMLCanvasElement in all evergreen browsers
  const canvasStream = (renderTarget as HTMLCanvasElement & {
    captureStream(fps?: number): MediaStream;
  }).captureStream(fps);

  // Try to pull audio from the source video
  if (exportOptions.preserveAudio !== false) {
    try {
      const sourceStream = (videoEl as HTMLVideoElement & {
        captureStream?: () => MediaStream;
        mozCaptureStream?: () => MediaStream;
      });
      const grab = sourceStream.captureStream || sourceStream.mozCaptureStream;
      if (grab) {
        const s = grab.call(videoEl);
        for (const track of s.getAudioTracks()) {
          canvasStream.addTrack(track);
        }
      }
    } catch {
      // No audio track — silent video is fine
    }
  }

  const recorder = new MediaRecorder(canvasStream, {
    mimeType: mime.mime,
    videoBitsPerSecond: bitrate,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  // Reset video to start, then play through while rendering each frame
  videoEl.currentTime = 0;
  await new Promise<void>((resolve) => {
    const onSeeked = () => {
      videoEl.removeEventListener("seeked", onSeeked);
      resolve();
    };
    videoEl.addEventListener("seeked", onSeeked);
  });

  const totalDur = Math.min(videoEl.duration || maxDuration, maxDuration);

  recorder.start();
  await videoEl.play();

  // Render loop — drive at requestAnimationFrame. The captureStream picks up
  // each canvas paint as a frame for the recording.
  let raf = 0;
  let stopRequested = false;
  const tick = () => {
    if (stopRequested) return;
    if (videoEl.currentTime >= totalDur) {
      stopRequested = true;
      videoEl.pause();
      recorder.stop();
      return;
    }
    exportOptions.onProgress?.(videoEl.currentTime / totalDur);
    const src = captureVideoFrame(videoEl);
    const f = renderFrame(src, options);
    drawFrameToCanvas(renderTarget, f);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  await stopped;
  cancelAnimationFrame(raf);

  const blob = new Blob(chunks, { type: mime.mime });
  return { blob, ext: mime.ext };
}

/** Encode a video from animated GIF frames. Drives a canvas at the GIF's frame timing. */
export async function encodeVideoFromAnimated(
  animated: AnimatedSource,
  renderTarget: HTMLCanvasElement,
  options: RenderOptions,
  exportOptions: VideoExportOptions = {},
): Promise<{ blob: Blob; ext: string }> {
  const mime = pickVideoMime();
  if (!mime) throw new Error("Video recording not supported in this browser");

  const fps = exportOptions.fps ?? 24;
  const bitrate = exportOptions.bitrate ?? 4_000_000;

  const canvasStream = (renderTarget as HTMLCanvasElement & {
    captureStream(fps?: number): MediaStream;
  }).captureStream(fps);
  const recorder = new MediaRecorder(canvasStream, {
    mimeType: mime.mime,
    videoBitsPerSecond: bitrate,
  });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };
  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  recorder.start();

  // Pre-render each animated frame, hold for its delay
  const total = animated.frames.length;
  for (let i = 0; i < total; i++) {
    const fr = animated.frames[i];
    const rendered = renderFrame(fr.frame, options);
    drawFrameToCanvas(renderTarget, rendered);
    exportOptions.onProgress?.(i / total);
    await new Promise((r) => setTimeout(r, fr.delayMs));
  }
  // Loop once more to make the file a bit longer for very short GIFs
  if (animated.totalDurationMs < 1500) {
    for (let i = 0; i < total; i++) {
      const fr = animated.frames[i];
      const rendered = renderFrame(fr.frame, options);
      drawFrameToCanvas(renderTarget, rendered);
      await new Promise((r) => setTimeout(r, fr.delayMs));
    }
  }

  recorder.stop();
  await stopped;

  const blob = new Blob(chunks, { type: mime.mime });
  return { blob, ext: mime.ext };
}
