// xterm 256-color palette construction + nearest-color lookup.

export type RGB = [number, number, number];

const CUBE_STEPS = [0, 95, 135, 175, 215, 255];

let PALETTE: RGB[] | null = null;

export function getXterm256Palette(): RGB[] {
  if (PALETTE) return PALETTE;
  const p: RGB[] = [];
  // 16 standard ANSI colors (rough VGA palette)
  const ansi16: RGB[] = [
    [0, 0, 0],
    [170, 0, 0],
    [0, 170, 0],
    [170, 85, 0],
    [0, 0, 170],
    [170, 0, 170],
    [0, 170, 170],
    [170, 170, 170],
    [85, 85, 85],
    [255, 85, 85],
    [85, 255, 85],
    [255, 255, 85],
    [85, 85, 255],
    [255, 85, 255],
    [85, 255, 255],
    [255, 255, 255],
  ];
  for (const c of ansi16) p.push(c);
  // 216 cube
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        p.push([CUBE_STEPS[r], CUBE_STEPS[g], CUBE_STEPS[b]]);
      }
    }
  }
  // 24 grayscale
  for (let i = 0; i < 24; i++) {
    const v = 8 + i * 10;
    p.push([v, v, v]);
  }
  PALETTE = p;
  return p;
}

/** Nearest xterm-256 index for an RGB triple. */
export function nearest256(r: number, g: number, b: number): number {
  const p = getXterm256Palette();
  let best = 0;
  let bestD = Infinity;
  for (let i = 16; i < p.length; i++) {
    const [pr, pg, pb] = p[i];
    const dr = r - pr;
    const dg = g - pg;
    const db = b - pb;
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

/** Convert RGB → mono RGB (luminance-based). */
export function toMono(r: number, g: number, b: number): RGB {
  const y = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
  return [y, y, y];
}

/** Floyd-Steinberg dither a Uint8ClampedArray RGBA buffer in-place against a palette quantizer.
 * quantize(r,g,b) returns the snapped RGB triple. */
export function fsDither(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  quantize: (r: number, g: number, b: number) => RGB,
): void {
  // Use a float buffer to accumulate error.
  const buf = new Float32Array(width * height * 3);
  for (let i = 0, j = 0; i < pixels.length; i += 4, j += 3) {
    buf[j] = pixels[i];
    buf[j + 1] = pixels[i + 1];
    buf[j + 2] = pixels[i + 2];
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 3;
      const oldR = buf[idx];
      const oldG = buf[idx + 1];
      const oldB = buf[idx + 2];
      const [nr, ng, nb] = quantize(oldR, oldG, oldB);
      buf[idx] = nr;
      buf[idx + 1] = ng;
      buf[idx + 2] = nb;
      const er = oldR - nr;
      const eg = oldG - ng;
      const eb = oldB - nb;
      // Distribute error
      if (x + 1 < width) {
        const i2 = (y * width + (x + 1)) * 3;
        buf[i2] += (er * 7) / 16;
        buf[i2 + 1] += (eg * 7) / 16;
        buf[i2 + 2] += (eb * 7) / 16;
      }
      if (y + 1 < height) {
        if (x > 0) {
          const i2 = ((y + 1) * width + (x - 1)) * 3;
          buf[i2] += (er * 3) / 16;
          buf[i2 + 1] += (eg * 3) / 16;
          buf[i2 + 2] += (eb * 3) / 16;
        }
        {
          const i2 = ((y + 1) * width + x) * 3;
          buf[i2] += (er * 5) / 16;
          buf[i2 + 1] += (eg * 5) / 16;
          buf[i2 + 2] += (eb * 5) / 16;
        }
        if (x + 1 < width) {
          const i2 = ((y + 1) * width + (x + 1)) * 3;
          buf[i2] += (er * 1) / 16;
          buf[i2 + 1] += (eg * 1) / 16;
          buf[i2 + 2] += (eb * 1) / 16;
        }
      }
    }
  }
  // Write back
  for (let i = 0, j = 0; i < pixels.length; i += 4, j += 3) {
    pixels[i] = Math.max(0, Math.min(255, buf[j]));
    pixels[i + 1] = Math.max(0, Math.min(255, buf[j + 1]));
    pixels[i + 2] = Math.max(0, Math.min(255, buf[j + 2]));
  }
}
