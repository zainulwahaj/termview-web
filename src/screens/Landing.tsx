import { DemoStrip } from "../components/DemoStrip";
import { UploadZone } from "../components/UploadZone";
import { TopBar } from "../components/TopBar";
import { Footer } from "../components/Footer";
import { Typewriter } from "../components/Typewriter";

type SampleKind = "sunset" | "rings" | "abstract";

const SAMPLES: { name: string; kind: SampleKind; color: string; desc: string }[] = [
  {
    name: "SUNSET.PNG",
    kind: "sunset",
    color: "bg-lime",
    desc: "STILL · 640×420",
  },
  {
    name: "RINGS.GIF",
    kind: "rings",
    color: "bg-orange",
    desc: "ANIMATED · 30F",
  },
  {
    name: "ABSTRACT.PNG",
    kind: "abstract",
    color: "bg-cobalt text-paper",
    desc: "STILL · 480×480",
  },
];

export function Landing({
  onFile,
  onSample,
}: {
  onFile: (file: File) => void;
  onSample: (kind: SampleKind, name: string) => void;
}) {
  return (
    <div className="min-h-screen">
      <TopBar />

      <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero */}
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
          <div className="order-2 lg:order-1">
            <h1
              className="font-bold uppercase leading-[0.95] tracking-tight"
              style={{ fontSize: "clamp(2.25rem, 7vw, 5.25rem)" }}
            >
              PUT YOUR<br />
              FILES IN THE<br />
              <span className="relative inline-block">
                <span className="relative z-10 bg-lime px-2">TERMINAL.</span>
              </span>
            </h1>
            <p className="mt-5 max-w-md text-sm font-medium leading-relaxed text-ink/80 sm:text-base">
              images. gifs. videos. ascii out. block art. pixel grids. download
              as png, gif, video, txt, or raw escape codes. all client-side. no
              upload.
            </p>
            <div className="mt-6 inline-block border-[3px] border-ink bg-ink px-3 py-2 font-mono text-xs text-lime shadow-brut-sm sm:text-sm">
              <Typewriter
                prefix="$ tv "
                phrases={[
                  "photo.jpg",
                  "movie.mp4",
                  "loop.gif",
                  "screenshot.png",
                  "render.webm",
                ]}
              />
            </div>
            <div className="mt-6 hidden flex-wrap items-center gap-3 text-xs font-bold sm:flex">
              <a
                href="#upload"
                className="brut-press-sm border-[3px] border-ink bg-lime px-4 py-2 uppercase tracking-widest shadow-brut-sm"
              >
                ▼ START
              </a>
              <a
                href="#how"
                className="brut-press-sm border-[3px] border-ink bg-bone px-4 py-2 uppercase tracking-widest shadow-brut-sm"
              >
                HOW IT WORKS
              </a>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <DemoStrip />
          </div>
        </section>

        {/* Upload zone */}
        <section id="upload" className="mt-12 sm:mt-16">
          <UploadZone onFile={onFile} />
        </section>

        {/* Samples */}
        <section className="mt-10 sm:mt-12">
          <h2 className="mb-5 text-base font-bold tracking-wider uppercase sm:text-xl">
            ▼ TRY A SAMPLE
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {SAMPLES.map((s, i) => (
              <button
                key={i}
                onClick={() => onSample(s.kind, s.name)}
                className={`border-[3px] border-ink ${s.color} shadow-brut brut-press p-5 text-left font-bold uppercase tracking-wider sm:p-6`}
              >
                <div className="text-2xl font-bold sm:text-3xl">0{i + 1}</div>
                <div className="mt-2 text-sm">{s.name}</div>
                <div className="mt-1 text-xs opacity-70">{s.desc}</div>
              </button>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mt-16 sm:mt-20">
          <h2 className="mb-6 text-base font-bold uppercase tracking-wider sm:text-xl">
            ▼ HOW IT WORKS
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[
              {
                n: "01",
                title: "ASCII",
                desc: "Characters mapped to luminance. Classic. Lightest output.",
              },
              {
                n: "02",
                title: "BLOCK",
                desc: "Half-block colored cells. Two pixels per character. Sharp.",
              },
              {
                n: "03",
                title: "PIXEL",
                desc: "Solid colored squares. The terminal pretending to be a screen.",
              },
              {
                n: "04",
                title: "SIXEL",
                desc: "Dense pixel grid. Highest fidelity at small sizes.",
              },
            ].map((card) => (
              <div
                key={card.n}
                className="border-[3px] border-ink bg-bone p-4 shadow-brut sm:p-5"
              >
                <div className="text-4xl font-bold leading-none text-ink/90 sm:text-5xl">
                  {card.n}
                </div>
                <div className="mt-3 text-base font-bold uppercase tracking-wider sm:text-lg">
                  {card.title}
                </div>
                <p className="mt-2 text-xs leading-snug text-ink/70 sm:text-sm">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Big copy */}
        <section className="mt-16 sm:mt-20">
          <div className="border-[3px] border-ink bg-ink p-6 text-paper shadow-brut sm:p-10">
            <div className="text-[10px] font-bold uppercase tracking-widest text-lime sm:text-xs">
              ▼ THE SHORT VERSION
            </div>
            <p
              className="mt-3 font-bold leading-snug sm:mt-4"
              style={{ fontSize: "clamp(1.25rem, 3.5vw, 2.5rem)" }}
            >
              Drop a file. Pick a mode. Tweak the width.<br />
              Download what comes out.
            </p>
            <p className="mt-5 max-w-2xl text-xs leading-relaxed text-paper/70 sm:mt-6 sm:text-sm">
              Everything runs in your browser. Your files never leave your
              machine. There is no backend. There is no analytics. There is no
              account. The website is 230kb gzipped and the source is open.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
