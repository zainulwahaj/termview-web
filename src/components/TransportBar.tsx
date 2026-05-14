import { useEffect, useState } from "react";

function fmt(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const ss = (s % 60).toString().padStart(2, "0");
  return `${m.toString().padStart(2, "0")}:${ss}`;
}

interface Props {
  current: number; // seconds
  duration: number; // seconds
  playing: boolean;
  onTogglePlay: () => void;
  onSeek: (sec: number) => void;
  onStep?: (dir: -1 | 1) => void;
  onRestart?: () => void;
}

export function TransportBar({
  current,
  duration,
  playing,
  onTogglePlay,
  onSeek,
  onStep,
  onRestart,
}: Props) {
  const [hover, setHover] = useState<number | null>(null);
  // Force rerender each animation frame while playing (parent should pass updated current, but be defensive)
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const pct = duration > 0 ? Math.min(1, current / duration) : 0;

  return (
    <div className="border-t-[3px] border-ink bg-paper">
      <div className="flex items-center gap-2 px-3 py-2">
        <button
          onClick={onTogglePlay}
          className="brut-press-sm border-[3px] border-ink bg-bone shadow-brut-sm px-3 py-1 text-sm font-bold"
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? "❚❚" : "▶"}
        </button>
        {onStep && (
          <>
            <button
              onClick={() => onStep(-1)}
              className="brut-press-sm border-[3px] border-ink bg-bone shadow-brut-sm px-2 py-1 text-xs font-bold"
              aria-label="Previous frame"
            >
              ◀◀
            </button>
            <button
              onClick={() => onStep(1)}
              className="brut-press-sm border-[3px] border-ink bg-bone shadow-brut-sm px-2 py-1 text-xs font-bold"
              aria-label="Next frame"
            >
              ▶▶
            </button>
          </>
        )}
        {onRestart && (
          <button
            onClick={onRestart}
            className="brut-press-sm border-[3px] border-ink bg-bone shadow-brut-sm px-2 py-1 text-xs font-bold"
            aria-label="Restart"
          >
            ↺
          </button>
        )}
        <div
          className="relative h-6 flex-1 cursor-pointer border-[3px] border-ink bg-canvas"
          onClick={(e) => {
            const rect = (e.target as HTMLElement).getBoundingClientRect();
            const p = (e.clientX - rect.left) / rect.width;
            onSeek(p * duration);
          }}
          onMouseMove={(e) => {
            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
            const p = (e.clientX - rect.left) / rect.width;
            setHover(p * duration);
          }}
          onMouseLeave={() => setHover(null)}
        >
          <div
            className="absolute inset-y-0 left-0 bg-lime"
            style={{ width: `${pct * 100}%` }}
          />
          <div
            className="absolute top-0 h-full w-[3px] bg-orange"
            style={{ left: `calc(${pct * 100}% - 1px)` }}
          />
          {hover !== null && (
            <div
              className="pointer-events-none absolute -top-7 -translate-x-1/2 border-2 border-ink bg-bone px-1 py-0.5 text-[10px] font-bold"
              style={{ left: `${duration > 0 ? (hover / duration) * 100 : 0}%` }}
            >
              {fmt(hover)}
            </div>
          )}
        </div>
        <span className="font-mono text-xs font-bold tabular-nums">
          {fmt(current)} / {fmt(duration)}
        </span>
      </div>
    </div>
  );
}
