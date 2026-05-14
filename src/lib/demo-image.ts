import type { FrameSource } from "./types";

/**
 * High-contrast synthetic demo image — bold colors that render well in every mode.
 * Pass `t` in 0..1 to get an animated variant (sun arc, twinkling stars, color shift).
 */
export function makeDemoImage(t: number = 0): FrameSource {
  const W = 640;
  const H = 420;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  // Sky color shifts with time (day → sunset → night cycle)
  const phase = t % 1;
  // Sun moves along an arc, dipping below the horizon and back
  const sunX = W * (0.15 + phase * 0.7);
  const sunYBase = H * 0.32;
  const sunArc = Math.sin(phase * Math.PI) * H * 0.25;
  const sunY = sunYBase + (H * 0.2 - sunArc);

  // Sky gradient — interpolate sunset colors
  const g = ctx.createLinearGradient(0, 0, 0, H);
  // Top: hot orange at start, deep blue at end
  const topR = Math.round(255 - phase * 200);
  const topG = Math.round(92 + phase * 30);
  const topB = Math.round(31 + phase * 100);
  g.addColorStop(0, `rgb(${topR}, ${topG}, ${topB})`);
  g.addColorStop(0.45, `rgb(${Math.round(255 - phase * 100)}, ${Math.round(210 - phase * 80)}, ${Math.round(63 + phase * 60)})`);
  g.addColorStop(0.65, "#c6f432");
  g.addColorStop(1, "#2e4cff");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Sun halo
  const halo = ctx.createRadialGradient(sunX, sunY, 46, sunX, sunY, 140);
  halo.addColorStop(0, "rgba(255,248,220,0.6)");
  halo.addColorStop(1, "rgba(255,248,220,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 140, 0, Math.PI * 2);
  ctx.fill();

  // Sun
  ctx.fillStyle = "#fff8dc";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 46, 0, Math.PI * 2);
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

  // Twinkling stars — visible at later phase, twinkling driven by t
  const starAlpha = Math.max(0, phase - 0.3) * 1.4;
  if (starAlpha > 0) {
    const stars: [number, number, number][] = [
      [0.12, 0.1, 0],
      [0.22, 0.18, 1.3],
      [0.4, 0.08, 2.6],
      [0.85, 0.05, 0.7],
      [0.55, 0.15, 1.9],
      [0.95, 0.22, 3.1],
      [0.05, 0.25, 2.0],
    ];
    for (const [x, y, off] of stars) {
      const tw = 0.5 + 0.5 * Math.sin((t * 8 + off) * Math.PI);
      ctx.fillStyle = `rgba(255,248,220,${starAlpha * tw})`;
      const sz = 2 + tw * 2;
      ctx.fillRect(x * W - sz / 2, y * H - sz / 2, sz, sz);
    }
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
