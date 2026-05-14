import type { FrameSource } from "./types";

/**
 * Resize a FrameSource to target (cols, rows) cells.
 * "cellAspect" is the height/width ratio of a single output cell:
 *   - ASCII / Block: ~2.0 (text cells are tall)
 *   - Pixel: 1.0 (square)
 *   - Sixel: 1.0 (square)
 *
 * Returns a frame where width=targetCols, height=targetRows (in source pixels).
 * Sampled via offscreen canvas (browser does bilinear or better).
 */
export function resizeForGrid(
  src: FrameSource,
  targetCols: number,
  cellAspect: number,
  isHalfBlock: boolean = false,
): FrameSource {
  const srcAspect = src.width / src.height;
  // We want output dimensions in "sub-cells" matching the grid.
  // For half-block: each row of cells has 2 vertical pixels, so the canvas is
  // targetCols × (targetRows * 2).
  // For pixel/sixel: 1 pixel per cell.
  // For ASCII: 1 pixel per cell, but cellAspect compresses vertically.
  const cols = Math.max(2, Math.floor(targetCols));

  // Effective image aspect on screen accounting for cell shape:
  // displayed width / displayed height = (cols * cellW) / (rows * cellH)
  // We want this to match the source aspect:
  // srcAspect = (cols * cellW) / (rows * cellH)
  // => rows = cols / srcAspect * (cellW / cellH) = cols / srcAspect / cellAspect
  let rows = Math.max(1, Math.round(cols / srcAspect / cellAspect));

  const outW = cols;
  const outH = isHalfBlock ? rows * 2 : rows;

  const inCanvas = document.createElement("canvas");
  inCanvas.width = src.width;
  inCanvas.height = src.height;
  const inCtx = inCanvas.getContext("2d")!;
  const imgData = new ImageData(
    new Uint8ClampedArray(src.pixels),
    src.width,
    src.height,
  );
  inCtx.putImageData(imgData, 0, 0);

  const outCanvas = document.createElement("canvas");
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext("2d")!;
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = "high";
  outCtx.drawImage(inCanvas, 0, 0, outW, outH);
  const out = outCtx.getImageData(0, 0, outW, outH);
  return {
    width: outW,
    height: outH,
    pixels: out.data,
  };
}

/** Compute target rows for given source aspect + cols + cell aspect. */
export function computeRows(
  src: FrameSource,
  cols: number,
  cellAspect: number,
): number {
  const srcAspect = src.width / src.height;
  return Math.max(1, Math.round(cols / srcAspect / cellAspect));
}
