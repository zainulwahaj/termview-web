import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { OptionsPanel } from "../components/OptionsPanel";
import { TransportBar } from "../components/TransportBar";
import { TopBar } from "../components/TopBar";
import { Footer } from "../components/Footer";
import { BrutButton } from "../components/BrutButton";
import {
  copyToClipboard,
  downloadBlob,
  downloadCanvasPng,
  downloadText,
  frameToAnsi,
  frameToText,
} from "../lib/export";
import { encodeGif } from "../lib/gif-export";
import {
  encodeVideoFromAnimated,
  encodeVideoFromSource,
  isVideoExportSupported,
} from "../lib/video-export";
import { captureVideoFrame } from "../lib/input";
import { drawFrameToCanvas, renderFrame } from "../lib/renderers";
import type {
  LoadedInput,
  OutputFormat,
  RenderOptions,
  RenderedFrame,
} from "../lib/types";

const DEFAULT_OPTS: RenderOptions = {
  mode: "block",
  depth: "truecolor",
  width: 120,
  dither: false,
  charset: "standard",
};

export function Convert({
  input,
  onBack,
}: {
  input: LoadedInput;
  onBack: () => void;
}) {
  const [options, setOptions] = useState<RenderOptions>(DEFAULT_OPTS);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("png");
  const [downloading, setDownloading] = useState<{ pct: number; label: string } | null>(null);
  const [copyHint, setCopyHint] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Video / animation state
  const [playing, setPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0); // seconds for video, ms→seconds for gif
  const [duration, setDuration] = useState(() => {
    if (input.kind === "video") return input.videoDurationSec ?? 0;
    if (input.kind === "gif") return (input.animated?.totalDurationMs ?? 0) / 1000;
    return 0;
  });

  // Cache last rendered frame (so download knows what to grab)
  const lastFrameRef = useRef<RenderedFrame | null>(null);

  // Render the appropriate frame whenever options or playback time changes.
  const renderCurrent = useCallback(() => {
    if (!canvasRef.current || !containerRef.current) return;
    const containerW = containerRef.current.clientWidth;
    canvasRef.current.width = containerW;

    if (input.kind === "image" && input.image) {
      const f = renderFrame(input.image, options);
      lastFrameRef.current = f;
      drawFrameToCanvas(canvasRef.current, f);
    } else if (input.kind === "gif" && input.animated) {
      const frames = input.animated.frames;
      // pick frame by currentTime in ms
      let tMs = currentTime * 1000;
      tMs = tMs % (input.animated.totalDurationMs || 1);
      let acc = 0;
      let idx = 0;
      for (let i = 0; i < frames.length; i++) {
        acc += frames[i].delayMs;
        if (tMs < acc) {
          idx = i;
          break;
        }
      }
      const f = renderFrame(frames[idx].frame, options);
      lastFrameRef.current = f;
      drawFrameToCanvas(canvasRef.current, f);
    } else if (input.kind === "video" && input.videoEl) {
      const src = captureVideoFrame(input.videoEl);
      const f = renderFrame(src, options);
      lastFrameRef.current = f;
      drawFrameToCanvas(canvasRef.current, f);
    }
  }, [input, options, currentTime]);

  // Re-render on resize
  useEffect(() => {
    const handler = () => renderCurrent();
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, [renderCurrent]);

  // Render on options/time change
  useEffect(() => {
    renderCurrent();
  }, [renderCurrent]);

  // Video playback loop
  useEffect(() => {
    if (input.kind !== "video" || !input.videoEl) return;
    const v = input.videoEl;
    setDuration(v.duration || 0);

    let raf = 0;
    const tick = () => {
      setCurrentTime(v.currentTime);
      renderCurrent();
      raf = requestAnimationFrame(tick);
    };
    if (playing) {
      v.play().catch(() => setPlaying(false));
      raf = requestAnimationFrame(tick);
    } else {
      v.pause();
    }
    return () => cancelAnimationFrame(raf);
  }, [input, playing, renderCurrent]);

  // GIF playback loop (manual)
  useEffect(() => {
    if (input.kind !== "gif" || !input.animated) return;
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const total = input.animated.totalDurationMs / 1000;
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setCurrentTime((t) => (total > 0 ? (t + dt) % total : 0));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [input, playing]);

  const togglePlay = useCallback(() => setPlaying((p) => !p), []);
  const handleSeek = useCallback(
    (sec: number) => {
      if (input.kind === "video" && input.videoEl) {
        input.videoEl.currentTime = sec;
      }
      setCurrentTime(sec);
    },
    [input],
  );
  const handleStep = useCallback(
    (dir: -1 | 1) => {
      if (input.kind === "video" && input.videoEl) {
        const fps = input.videoFps ?? 24;
        input.videoEl.currentTime = Math.max(0, input.videoEl.currentTime + dir / fps);
        setCurrentTime(input.videoEl.currentTime);
      } else if (input.kind === "gif" && input.animated) {
        const frames = input.animated.frames;
        let tMs = currentTime * 1000;
        let acc = 0;
        let idx = 0;
        for (let i = 0; i < frames.length; i++) {
          acc += frames[i].delayMs;
          if (tMs < acc) {
            idx = i;
            break;
          }
        }
        const next = (idx + dir + frames.length) % frames.length;
        let newAcc = 0;
        for (let i = 0; i < next; i++) newAcc += frames[i].delayMs;
        setCurrentTime(newAcc / 1000);
      }
    },
    [input, currentTime],
  );
  const handleRestart = useCallback(() => {
    if (input.kind === "video" && input.videoEl) {
      input.videoEl.currentTime = 0;
    }
    setCurrentTime(0);
  }, [input]);

  const baseFilename = input.filename.replace(/\.[^.]+$/, "");

  const handleDownload = useCallback(async () => {
    if (!lastFrameRef.current) return;
    const frame = lastFrameRef.current;
    try {
      if (outputFormat === "txt") {
        downloadText(frameToText(frame), `${baseFilename}.txt`);
      } else if (outputFormat === "ans") {
        downloadText(frameToAnsi(frame), `${baseFilename}.ans`);
      } else if (outputFormat === "png") {
        const c = canvasRef.current!;
        downloadCanvasPng(c, `${baseFilename}.png`);
      } else if (outputFormat === "gif") {
        if (input.kind === "image" && input.image) {
          // For static input, GIF = single frame.
          const c = canvasRef.current!;
          downloadCanvasPng(c, `${baseFilename}.png`);
          return;
        }
        setDownloading({ pct: 0, label: "ENCODING GIF" });
        const framesToEncode: { canvas: HTMLCanvasElement; delayMs: number }[] = [];
        const targetWidth = canvasRef.current!.width;

        if (input.kind === "gif" && input.animated) {
          for (const ff of input.animated.frames) {
            const f = renderFrame(ff.frame, options);
            const c = document.createElement("canvas");
            c.width = targetWidth;
            drawFrameToCanvas(c, f);
            framesToEncode.push({ canvas: c, delayMs: ff.delayMs });
          }
        } else if (input.kind === "video" && input.videoEl) {
          const v = input.videoEl;
          const fps = 12;
          const total = Math.min(v.duration || 0, 8); // cap export to 8s
          const step = 1 / fps;
          const wasPlaying = !v.paused;
          v.pause();
          for (let t = 0; t < total; t += step) {
            await new Promise<void>((resolve) => {
              const onSeeked = () => {
                v.removeEventListener("seeked", onSeeked);
                resolve();
              };
              v.addEventListener("seeked", onSeeked);
              v.currentTime = t;
            });
            const src = captureVideoFrame(v);
            const f = renderFrame(src, options);
            const c = document.createElement("canvas");
            c.width = targetWidth;
            drawFrameToCanvas(c, f);
            framesToEncode.push({ canvas: c, delayMs: Math.round(1000 / fps) });
            setDownloading({
              pct: t / total,
              label: `EXTRACTING FRAMES ${Math.round((t / total) * 100)}%`,
            });
          }
          if (wasPlaying) v.play();
        }

        const blob = await encodeGif(framesToEncode, (pct) =>
          setDownloading({ pct, label: `ENCODING GIF ${Math.round(pct * 100)}%` }),
        );
        downloadBlob(blob, `${baseFilename}.gif`);
      } else if (outputFormat === "video") {
        if (input.kind === "image") {
          // Static images can't be video — fall back to PNG
          downloadCanvasPng(canvasRef.current!, `${baseFilename}.png`);
          return;
        }
        setDownloading({ pct: 0, label: "ENCODING VIDEO" });
        const renderTarget = document.createElement("canvas");
        renderTarget.width = canvasRef.current!.width;
        if (input.kind === "video" && input.videoEl) {
          const { blob, ext } = await encodeVideoFromSource(
            input.videoEl,
            renderTarget,
            options,
            {
              onProgress: (pct) =>
                setDownloading({
                  pct,
                  label: `RECORDING ${Math.round(pct * 100)}%`,
                }),
              maxDurationSec: 120,
            },
          );
          downloadBlob(blob, `${baseFilename}.${ext}`);
        } else if (input.kind === "gif" && input.animated) {
          const { blob, ext } = await encodeVideoFromAnimated(
            input.animated,
            renderTarget,
            options,
            {
              onProgress: (pct) =>
                setDownloading({
                  pct,
                  label: `RECORDING ${Math.round(pct * 100)}%`,
                }),
            },
          );
          downloadBlob(blob, `${baseFilename}.${ext}`);
        }
      }
    } finally {
      setDownloading(null);
    }
  }, [outputFormat, input, options, baseFilename]);

  const handleCopyAnsi = useCallback(async () => {
    if (!lastFrameRef.current) return;
    await copyToClipboard(frameToAnsi(lastFrameRef.current));
    setCopyHint("COPIED");
    setTimeout(() => setCopyHint(null), 1500);
  }, []);

  const sourceLabel = useMemo(() => {
    if (input.kind === "image" && input.image) {
      return `${input.filename} · ${input.image.width}×${input.image.height}`;
    }
    if (input.kind === "gif" && input.animated) {
      return `${input.filename} · ${input.animated.width}×${input.animated.height} · ${input.animated.frames.length}f`;
    }
    if (input.kind === "video" && input.videoEl) {
      return `${input.filename} · ${input.videoEl.videoWidth}×${input.videoEl.videoHeight}`;
    }
    return input.filename;
  }, [input]);

  const showTransport = input.kind === "gif" || input.kind === "video";

  const outputOptions = (
    [
      { v: "png", l: "PNG", on: true },
      { v: "gif", l: "GIF", on: input.kind !== "image" },
      {
        v: "video",
        l: "VIDEO",
        on: input.kind !== "image" && isVideoExportSupported(),
      },
      { v: "txt", l: "TXT", on: true },
      { v: "ans", l: "ANS", on: true },
    ] as { v: OutputFormat; l: string; on: boolean }[]
  ).filter((o) => o.on);

  const downloadCard = (
    <div className="relative border-[3px] border-ink bg-bone p-4 shadow-brut">
      <div className="absolute -top-3 left-3 bg-ink px-2 py-0.5 text-[10px] font-bold tracking-widest text-paper">
        OUTPUT
      </div>
      <div className="mt-1 grid grid-cols-3 gap-2">
        {outputOptions.map((o) => (
          <BrutButton
            key={o.v}
            size="sm"
            active={outputFormat === o.v}
            onClick={() => setOutputFormat(o.v)}
          >
            {o.l}
          </BrutButton>
        ))}
      </div>

      <button
        onClick={handleDownload}
        disabled={!!downloading}
        className="brut-press mt-5 block w-full border-[3px] border-ink bg-lime py-4 text-base font-bold uppercase tracking-widest shadow-brut disabled:opacity-50 sm:text-lg"
      >
        {downloading
          ? "…WORKING…"
          : `DOWNLOAD ${
              outputFormat === "video" ? "VIDEO" : `.${outputFormat.toUpperCase()}`
            }`}
      </button>

      <button
        onClick={handleCopyAnsi}
        className="brut-press-sm mt-3 block w-full border-[3px] border-ink bg-paper py-2 text-xs font-bold uppercase tracking-widest shadow-brut-sm"
      >
        {copyHint ?? "COPY ESCAPE CODES"}
      </button>
      <p className="mt-3 text-[10px] leading-snug text-ink/60">
        PNG = single rendered frame. GIF = animated, capped at 8s. VIDEO =
        full-length recording with audio (mp4 on safari, webm elsewhere).
        TXT/ANS = current frame.
      </p>
    </div>
  );

  return (
    <div className="min-h-screen pb-24 lg:pb-0">
      <TopBar filename={input.filename} onBack={onBack} />

      <main className="mx-auto max-w-[1500px] px-4 py-4 sm:px-6 sm:py-6">
        <div className="mb-3 flex flex-wrap items-center gap-2 sm:mb-4 sm:gap-3">
          <span className="font-mono text-xs font-bold sm:text-sm md:hidden">
            {input.filename}
          </span>
          <span className="hidden font-mono text-xs font-bold text-ink/60 md:inline-block">
            {sourceLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[3fr_2fr] lg:gap-6">
          {/* Render canvas */}
          <div className="border-[3px] border-ink bg-canvas shadow-brut">
            <div className="flex items-center justify-between border-b-[3px] border-ink bg-ink px-3 py-2">
              <span className="truncate font-mono text-[10px] font-bold text-paper sm:text-xs">
                {sourceLabel.toUpperCase()}
              </span>
              {(input.kind === "gif" || input.kind === "video") && (
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-orange">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-orange cursor-blink" />
                  LIVE
                </span>
              )}
            </div>
            <div
              ref={containerRef}
              className="relative bg-canvas"
              style={{ minHeight: 240 }}
            >
              <canvas
                ref={canvasRef}
                className="block h-auto w-full"
                style={{ imageRendering: "pixelated" }}
              />
              <div className="scanlines pointer-events-none absolute inset-0" />
              {downloading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-canvas/85 px-4 font-mono text-lime">
                  <div className="text-xs font-bold uppercase tracking-widest sm:text-sm">
                    {downloading.label}
                  </div>
                  <pre className="mt-3 text-[10px] sm:text-sm">
                    [
                    {"█".repeat(Math.floor(downloading.pct * 20)).padEnd(20, "░")}
                    ] {Math.round(downloading.pct * 100)}%
                  </pre>
                </div>
              )}
            </div>
            {showTransport && (
              <TransportBar
                current={currentTime}
                duration={duration}
                playing={playing}
                onTogglePlay={togglePlay}
                onSeek={handleSeek}
                onStep={handleStep}
                onRestart={handleRestart}
              />
            )}
          </div>

          {/* Desktop side panel */}
          <div className="hidden flex-col gap-5 lg:flex">
            <OptionsPanel options={options} onChange={setOptions} />
            {downloadCard}
          </div>

          {/* Mobile / tablet: download card inline, options open as a drawer */}
          <div className="lg:hidden">{downloadCard}</div>
        </div>
      </main>

      {/* Mobile options drawer */}
      <MobileOptionsDrawer>
        <OptionsPanel options={options} onChange={setOptions} />
      </MobileOptionsDrawer>

      <Footer />
    </div>
  );
}

function MobileOptionsDrawer({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {/* Floating action button */}
      <button
        onClick={() => setOpen(true)}
        className="brut-press fixed bottom-4 left-4 right-4 z-40 border-[3px] border-ink bg-lime py-3 text-sm font-bold uppercase tracking-widest shadow-brut lg:hidden"
      >
        ⬆ CONFIGURE
      </button>
      {/* Drawer overlay */}
      {open && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-ink/60 lg:hidden">
          <div className="border-t-[3px] border-ink bg-paper">
            <div className="flex items-center justify-between border-b-[3px] border-ink bg-ink px-4 py-2 text-paper">
              <span className="font-bold uppercase tracking-widest">
                ⚙ OPTIONS
              </span>
              <button
                onClick={() => setOpen(false)}
                className="brut-press-sm border-[3px] border-paper bg-paper px-3 py-1 text-xs font-bold text-ink shadow-[2px_2px_0_0_#c6f432]"
              >
                ✕ CLOSE
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto p-4">{children}</div>
          </div>
        </div>
      )}
    </>
  );
}
