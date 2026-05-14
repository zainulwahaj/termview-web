# termview-web

The web version of [termview](https://github.com/zainulwahaj/termview). Drop an
image, GIF, or video. Get terminal-style ASCII / block / pixel / sixel-style
art. Download as PNG, animated GIF, plain text, or raw ANSI escape codes.

Everything runs client-side. Your files never leave your browser.

## Features

- **Four render modes** — ASCII characters, half-block colored cells, pixel
  grid, dense sixel-style grid
- **Three color depths** — truecolor, xterm 256-color, monochrome
- **Floyd-Steinberg dithering** for the quantized modes
- **Animated GIF playback** with play/pause/seek and frame stepping
- **Video playback** with the same controls
- **Four export formats** — `.png` (single frame), `.gif` (animated, 12fps),
  `.txt` (plain ASCII), `.ans` (truecolor escape codes you can `cat` in any
  truecolor terminal)
- **Copy to clipboard** the raw escape stream
- **No backend, no upload, no analytics, no signup**

## Local dev

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Outputs a static site in `dist/`. Deploy to any static host (Vercel, Netlify,
GitHub Pages, Cloudflare Pages, an S3 bucket, etc).

## Stack

Vite + React + TypeScript + Tailwind v3. Renders via Canvas API. GIF encoding
via [gif.js](https://github.com/jnordberg/gif.js). GIF decoding via
[gifuct-js](https://github.com/matt-way/gifuct-js).

## License

MIT
