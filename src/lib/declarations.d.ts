declare module "gif.js" {
  interface GifOptions {
    workers?: number;
    quality?: number;
    width?: number;
    height?: number;
    workerScript?: string;
    background?: string;
    transparent?: number | null;
    dither?: boolean | string;
    debug?: boolean;
    repeat?: number;
  }
  interface GifFrameOptions {
    delay?: number;
    copy?: boolean;
    dispose?: number;
  }
  type GifEvent = "start" | "finished" | "progress" | "abort";
  class GIF {
    constructor(opts?: GifOptions);
    addFrame(
      image: CanvasImageSource | HTMLCanvasElement,
      opts?: GifFrameOptions,
    ): void;
    on(event: "finished", cb: (blob: Blob) => void): void;
    on(event: "progress", cb: (pct: number) => void): void;
    on(event: GifEvent, cb: (...a: unknown[]) => void): void;
    render(): void;
    abort(): void;
  }
  export default GIF;
}

declare module "gifuct-js" {
  export interface ParsedGifLSD {
    width: number;
    height: number;
  }
  export interface ParsedGif {
    lsd: ParsedGifLSD;
  }
  export interface DecompressedFrame {
    dims: { left: number; top: number; width: number; height: number };
    patch: Uint8Array;
    delay: number;
    disposalType: number;
  }
  export function parseGIF(buffer: ArrayBuffer): ParsedGif;
  export function decompressFrames(
    gif: ParsedGif,
    buildPatch: boolean,
  ): DecompressedFrame[];
}
