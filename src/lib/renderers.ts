import { pickRamp } from "./charsets";
import {
  fsDither,
  getXterm256Palette,
  nearest256,
  toMono,
  type RGB,
} from "./palette";
import { resizeForGrid } from "./resize";
import type {
  FrameSource,
  RenderOptions,
  RenderedCell,
  RenderedFrame,
} from "./types";

/** ASCII cell aspect: text cells are ~2x tall. */
const ASCII_CELL_ASPECT = 2.0;
/** Block uses half-block trick: 2 vertical pixels per cell. */
const BLOCK_CELL_ASPECT = 2.0;
/** Pixel mode: square cells. */
const PIXEL_CELL_ASPECT = 1.0;
/** Sixel mode: square cells, but denser (each cell is small). */
const SIXEL_CELL_ASPECT = 1.0;

function applyDepth(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  depth: RenderOptions["depth"],
  dither: boolean,
): void {
  if (depth === "truecolor") return; // no quantization
  if (depth === "mono") {
    if (dither) {
      // 1-bit dither against pure black/white
      fsDither(pixels, width, height, (r, g, b) => {
        const y = 0.299 * r + 0.587 * g + 0.114 * b;
        return y > 127 ? [255, 255, 255] : [0, 0, 0];
      });
    } else {
      for (let i = 0; i < pixels.length; i += 4) {
        const [y] = toMono(pixels[i], pixels[i + 1], pixels[i + 2]);
        pixels[i] = pixels[i + 1] = pixels[i + 2] = y;
      }
    }
    return;
  }
  // 256
  const pal = getXterm256Palette();
  if (dither) {
    fsDither(pixels, width, height, (r, g, b) => pal[nearest256(r, g, b)]);
  } else {
    for (let i = 0; i < pixels.length; i += 4) {
      const idx = nearest256(pixels[i], pixels[i + 1], pixels[i + 2]);
      const c = pal[idx];
      pixels[i] = c[0];
      pixels[i + 1] = c[1];
      pixels[i + 2] = c[2];
    }
  }
}

/**
 * ASCII renderer: each cell = one character from the ramp, colored by source pixel.
 * Cells are positioned on a (cols × rows) grid. Background is black.
 */
function renderAscii(src: FrameSource, opts: RenderOptions): RenderedFrame {
  const resized = resizeForGrid(src, opts.width, ASCII_CELL_ASPECT, false);
  applyDepth(resized.pixels, resized.width, resized.height, opts.depth, opts.dither);
  const ramp = pickRamp(opts.charset, opts.customChars);
  const cells: RenderedCell[] = new Array(resized.width * resized.height);
  for (let y = 0; y < resized.height; y++) {
    for (let x = 0; x < resized.width; x++) {
      const i = (y * resized.width + x) * 4;
      const r = resized.pixels[i];
      const g = resized.pixels[i + 1];
      const b = resized.pixels[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const ch = ramp[Math.min(ramp.length - 1, Math.floor((lum / 255) * ramp.length))];
      cells[y * resized.width + x] = {
        ch,
        fg: [r, g, b],
        bg: [0, 0, 0],
      };
    }
  }
  return { cols: resized.width, rows: resized.height, cells, mode: "ascii" };
}

/**
 * Block renderer: uses half-block character `▀` so each cell stores top + bottom pixel.
 * Top color = fg, bottom color = bg.
 */
function renderBlock(src: FrameSource, opts: RenderOptions): RenderedFrame {
  const resized = resizeForGrid(src, opts.width, BLOCK_CELL_ASPECT, true);
  applyDepth(resized.pixels, resized.width, resized.height, opts.depth, opts.dither);
  const cols = resized.width;
  const rows = Math.floor(resized.height / 2);
  const cells: RenderedCell[] = new Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const topIdx = (y * 2 * resized.width + x) * 4;
      const botIdx = ((y * 2 + 1) * resized.width + x) * 4;
      const fg: RGB = [
        resized.pixels[topIdx],
        resized.pixels[topIdx + 1],
        resized.pixels[topIdx + 2],
      ];
      const bg: RGB = [
        resized.pixels[botIdx],
        resized.pixels[botIdx + 1],
        resized.pixels[botIdx + 2],
      ];
      cells[y * cols + x] = { ch: "▀", fg, bg };
    }
  }
  return { cols, rows, cells, mode: "block" };
}

/**
 * Pixel renderer: each cell is a solid colored block. No characters.
 * Square cells, so columns and rows reflect source aspect directly.
 */
function renderPixel(src: FrameSource, opts: RenderOptions): RenderedFrame {
  const resized = resizeForGrid(src, opts.width, PIXEL_CELL_ASPECT, false);
  applyDepth(resized.pixels, resized.width, resized.height, opts.depth, opts.dither);
  const cells: RenderedCell[] = new Array(resized.width * resized.height);
  for (let y = 0; y < resized.height; y++) {
    for (let x = 0; x < resized.width; x++) {
      const i = (y * resized.width + x) * 4;
      const c: RGB = [resized.pixels[i], resized.pixels[i + 1], resized.pixels[i + 2]];
      cells[y * resized.width + x] = { ch: " ", fg: [0, 0, 0], bg: c };
    }
  }
  return { cols: resized.width, rows: resized.height, cells, mode: "pixel" };
}

/**
 * Sixel renderer: same as pixel but denser (smaller cells). The cell-size difference
 * is enforced at draw time by the canvas drawer using a smaller cell px size.
 */
function renderSixel(src: FrameSource, opts: RenderOptions): RenderedFrame {
  // Boost target cols by 1.5x relative to user's "width" — sixel = denser.
  const denserCols = Math.round(opts.width * 1.5);
  const resized = resizeForGrid(
    { ...src },
    denserCols,
    SIXEL_CELL_ASPECT,
    false,
  );
  applyDepth(resized.pixels, resized.width, resized.height, opts.depth, opts.dither);
  const cells: RenderedCell[] = new Array(resized.width * resized.height);
  for (let y = 0; y < resized.height; y++) {
    for (let x = 0; x < resized.width; x++) {
      const i = (y * resized.width + x) * 4;
      const c: RGB = [resized.pixels[i], resized.pixels[i + 1], resized.pixels[i + 2]];
      cells[y * resized.width + x] = { ch: " ", fg: [0, 0, 0], bg: c };
    }
  }
  return { cols: resized.width, rows: resized.height, cells, mode: "sixel" };
}

export function renderFrame(
  src: FrameSource,
  opts: RenderOptions,
): RenderedFrame {
  switch (opts.mode) {
    case "ascii":
      return renderAscii(src, opts);
    case "block":
      return renderBlock(src, opts);
    case "pixel":
      return renderPixel(src, opts);
    case "sixel":
      return renderSixel(src, opts);
  }
}

/** Draw a RenderedFrame to an HTMLCanvasElement. Returns the resulting cell pixel dims. */
export function drawFrameToCanvas(
  canvas: HTMLCanvasElement,
  frame: RenderedFrame,
  opts: { background?: string } = {},
): { cellW: number; cellH: number } {
  const ctx = canvas.getContext("2d")!;
  const bg = opts.background ?? "#000000";

  // Cell pixel size per mode.
  // We pick a size such that the canvas matches a target pixel width close to current canvas width.
  const targetW = canvas.width;
  const cellW = Math.max(1, Math.floor(targetW / frame.cols));
  let cellH: number;
  switch (frame.mode) {
    case "ascii":
    case "block":
      cellH = Math.round(cellW * 2); // char cells are tall
      break;
    case "pixel":
    case "sixel":
      cellH = cellW; // square
      break;
  }
  const drawW = cellW * frame.cols;
  const drawH = cellH * frame.rows;
  canvas.width = drawW;
  canvas.height = drawH;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, drawW, drawH);

  if (frame.mode === "ascii") {
    const fontPx = Math.max(6, cellH - 2);
    ctx.font = `700 ${fontPx}px JetBrains Mono, ui-monospace, monospace`;
    ctx.textBaseline = "top";
    for (let y = 0; y < frame.rows; y++) {
      for (let x = 0; x < frame.cols; x++) {
        const c = frame.cells[y * frame.cols + x];
        if (c.ch === " ") continue;
        ctx.fillStyle = `rgb(${c.fg[0]},${c.fg[1]},${c.fg[2]})`;
        ctx.fillText(c.ch, x * cellW, y * cellH);
      }
    }
  } else if (frame.mode === "block") {
    // Half-block: top half = fg color, bottom half = bg color.
    const halfH = Math.floor(cellH / 2);
    for (let y = 0; y < frame.rows; y++) {
      for (let x = 0; x < frame.cols; x++) {
        const c = frame.cells[y * frame.cols + x];
        ctx.fillStyle = `rgb(${c.fg[0]},${c.fg[1]},${c.fg[2]})`;
        ctx.fillRect(x * cellW, y * cellH, cellW, halfH);
        ctx.fillStyle = `rgb(${c.bg[0]},${c.bg[1]},${c.bg[2]})`;
        ctx.fillRect(x * cellW, y * cellH + halfH, cellW, cellH - halfH);
      }
    }
  } else {
    // pixel / sixel: solid bg only
    for (let y = 0; y < frame.rows; y++) {
      for (let x = 0; x < frame.cols; x++) {
        const c = frame.cells[y * frame.cols + x];
        ctx.fillStyle = `rgb(${c.bg[0]},${c.bg[1]},${c.bg[2]})`;
        ctx.fillRect(x * cellW, y * cellH, cellW, cellH);
      }
    }
  }
  return { cellW, cellH };
}
