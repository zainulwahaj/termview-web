import { drawFrameToCanvas } from "./renderers";
import type { RenderedFrame } from "./types";

/** Plain text output. ASCII mode: actual characters. Block mode: half-blocks. Pixel/sixel: full-blocks. */
export function frameToText(frame: RenderedFrame): string {
  const lines: string[] = [];
  for (let y = 0; y < frame.rows; y++) {
    let line = "";
    for (let x = 0; x < frame.cols; x++) {
      const c = frame.cells[y * frame.cols + x];
      if (frame.mode === "ascii") {
        line += c.ch;
      } else if (frame.mode === "block") {
        line += "▀"; // need color to be meaningful — text-only loses color
      } else {
        line += "█";
      }
    }
    lines.push(line);
  }
  return lines.join("\n");
}

/** ANSI escape codes (truecolor). Pastable into a terminal. */
export function frameToAnsi(frame: RenderedFrame): string {
  const ESC = "\x1b[";
  const RESET = ESC + "0m";
  const lines: string[] = [];
  for (let y = 0; y < frame.rows; y++) {
    let line = "";
    let lastFg = "";
    let lastBg = "";
    for (let x = 0; x < frame.cols; x++) {
      const c = frame.cells[y * frame.cols + x];
      const fg = `${ESC}38;2;${c.fg[0]};${c.fg[1]};${c.fg[2]}m`;
      const bg = `${ESC}48;2;${c.bg[0]};${c.bg[1]};${c.bg[2]}m`;
      if (fg !== lastFg) {
        line += fg;
        lastFg = fg;
      }
      if (bg !== lastBg) {
        line += bg;
        lastBg = bg;
      }
      line += c.ch;
    }
    line += RESET;
    lines.push(line);
  }
  return lines.join("\n") + "\n";
}

/** Render frame to a fresh canvas at a target output width. */
export function frameToCanvas(
  frame: RenderedFrame,
  targetWidthPx: number = 1280,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = targetWidthPx;
  canvas.height = 100; // placeholder, drawFrameToCanvas recomputes
  drawFrameToCanvas(canvas, frame);
  return canvas;
}

/** Trigger a file download. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(text: string, filename: string): void {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  downloadBlob(blob, filename);
}

export function downloadCanvasPng(
  canvas: HTMLCanvasElement,
  filename: string,
): void {
  canvas.toBlob((blob) => {
    if (!blob) return;
    downloadBlob(blob, filename);
  }, "image/png");
}

export async function copyToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // fallback
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
}
