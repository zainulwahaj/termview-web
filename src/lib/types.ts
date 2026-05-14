export type RenderMode = "ascii" | "block" | "pixel" | "sixel";
export type ColorDepth = "truecolor" | "256" | "mono";
export type Charset = "standard" | "dense" | "sparse" | "blocks" | "custom";
export type OutputFormat = "png" | "gif" | "video" | "txt" | "ans";

export interface RenderOptions {
  mode: RenderMode;
  depth: ColorDepth;
  width: number; // columns
  dither: boolean;
  charset: Charset;
  customChars?: string;
}

export interface RenderedCell {
  ch: string; // character (or " " for pixel/block-only)
  fg: [number, number, number]; // foreground RGB
  bg: [number, number, number]; // background RGB
}

export interface RenderedFrame {
  cols: number;
  rows: number;
  cells: RenderedCell[]; // length = cols * rows
  mode: RenderMode;
}

export interface FrameSource {
  width: number;
  height: number;
  pixels: Uint8ClampedArray; // RGBA, length = w * h * 4
}

export interface AnimatedSource {
  frames: { frame: FrameSource; delayMs: number }[];
  width: number;
  height: number;
  totalDurationMs: number;
}

export type InputKind = "image" | "gif" | "video";

export interface LoadedInput {
  kind: InputKind;
  filename: string;
  // For images:
  image?: FrameSource;
  // For gif:
  animated?: AnimatedSource;
  // For video:
  videoEl?: HTMLVideoElement;
  videoDurationSec?: number;
  videoFps?: number;
}
