import type { FrameSource } from "./types";

/** High-contrast synthetic demo image — bold colors that render well in every mode. */
export function makeDemoImage(): FrameSource {
  const W = 640;
  const H = 420;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  // Sunset gradient
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#ff5c1f"); // orange
  g.addColorStop(0.45, "#ffd23f"); // yellow
  g.addColorStop(0.65, "#c6f432"); // lime band
  g.addColorStop(1, "#2e4cff"); // cobalt
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Sun
  ctx.fillStyle = "#fff8dc";
  ctx.beginPath();
  ctx.arc(W * 0.7, H * 0.32, 46, 0, Math.PI * 2);
  ctx.fill();
  // Sun halo
  const halo = ctx.createRadialGradient(
    W * 0.7,
    H * 0.32,
    46,
    W * 0.7,
    H * 0.32,
    140,
  );
  halo.addColorStop(0, "rgba(255,248,220,0.6)");
  halo.addColorStop(1, "rgba(255,248,220,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(W * 0.7, H * 0.32, 140, 0, Math.PI * 2);
  ctx.fill();

  // Mountain range silhouette
  ctx.fillStyle = "#1a1a2e";
  ctx.beginPath();
  ctx.moveTo(0, H * 0.78);
  const peaks = [
    [0.08, 0.55],
    [0.18, 0.66],
    [0.3, 0.45],
    [0.42, 0.6],
    [0.55, 0.5],
    [0.7, 0.7],
    [0.85, 0.55],
    [1.0, 0.65],
  ];
  for (const [x, y] of peaks) ctx.lineTo(x * W, y * H);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Foreground ridge
  ctx.fillStyle = "#0a0a0a";
  ctx.beginPath();
  ctx.moveTo(0, H * 0.9);
  ctx.bezierCurveTo(W * 0.3, H * 0.82, W * 0.6, H * 0.95, W, H * 0.85);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // A couple of stars
  ctx.fillStyle = "#fff8dc";
  for (const [x, y] of [
    [0.12, 0.1],
    [0.22, 0.18],
    [0.4, 0.08],
    [0.85, 0.05],
  ]) {
    ctx.fillRect(x * W, y * H, 2, 2);
  }

  return {
    width: W,
    height: H,
    pixels: ctx.getImageData(0, 0, W, H).data,
  };
}

/** A second demo image variant — abstract grid for contrast variety. */
export function makeDemoImageAlt(): FrameSource {
  const W = 480;
  const H = 480;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, W, H);
  // Concentric squares in alternating accent colors
  const palette = ["#c6f432", "#ff5c1f", "#2e4cff", "#f4ede4"];
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = palette[i % palette.length];
    const inset = i * 30;
    ctx.fillRect(inset, inset, W - inset * 2, H - inset * 2);
  }
  // White center
  ctx.fillStyle = "#fff";
  ctx.fillRect(W / 2 - 20, H / 2 - 20, 40, 40);
  return {
    width: W,
    height: H,
    pixels: ctx.getImageData(0, 0, W, H).data,
  };
}
