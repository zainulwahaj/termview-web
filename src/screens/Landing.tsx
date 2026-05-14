import { DemoStrip } from "../components/DemoStrip";
import { UploadZone } from "../components/UploadZone";
import { TopBar } from "../components/TopBar";
import { Footer } from "../components/Footer";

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

      <main className="mx-auto max-w-[1400px] px-6 py-12">
        {/* Hero */}
        <section className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div>
            <h1 className="text-5xl font-bold leading-[0.95] tracking-tight md:text-7xl">
              PUT YOUR<br />
              FILES IN THE<br />
              <span className="bg-lime px-2">TERMINAL.</span>
            </h1>
            <p className="mt-6 max-w-md text-base font-medium leading-relaxed text-ink/80">
              images. gifs. videos. ascii out. block art. pixel grids. download
              as png, gif, or raw escape codes. all client-side. no upload.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3 text-sm font-bold">
              <span className="border-[3px] border-ink bg-bone px-3 py-2 shadow-brut-sm">
                $ tv photo.jpg
              </span>
              <span className="border-[3px] border-ink bg-bone px-3 py-2 shadow-brut-sm">
                $ tv movie.mp4
              </span>
            </div>
          </div>
          <div>
            <DemoStrip />
          </div>
        </section>

        {/* Upload zone */}
        <section className="mt-16">
          <UploadZone onFile={onFile} />
        </section>

        {/* Samples */}
        <section className="mt-12">
          <h2 className="mb-6 text-xl font-bold tracking-wider uppercase">
            ▼ TRY A SAMPLE
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {SAMPLES.map((s, i) => (
              <button
                key={i}
                onClick={() => onSample(s.kind, s.name)}
                className={`border-[3px] border-ink ${s.color} shadow-brut brut-press p-6 text-left font-bold uppercase tracking-wider`}
              >
                <div className="text-3xl font-bold">0{i + 1}</div>
                <div className="mt-2 text-sm">{s.name}</div>
                <div className="mt-1 text-xs opacity-70">{s.desc}</div>
              </button>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mt-20">
          <h2 className="mb-8 text-xl font-bold uppercase tracking-wider">
            ▼ HOW IT WORKS
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                className="border-[3px] border-ink bg-bone shadow-brut p-5"
              >
                <div className="text-5xl font-bold leading-none text-ink/90">
                  {card.n}
                </div>
                <div className="mt-4 text-lg font-bold uppercase tracking-wider">
                  {card.title}
                </div>
                <p className="mt-2 text-sm leading-snug text-ink/70">{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Big copy */}
        <section className="mt-20">
          <div className="border-[3px] border-ink bg-ink p-10 text-paper shadow-brut">
            <div className="font-bold uppercase tracking-widest text-lime text-xs">
              ▼ THE SHORT VERSION
            </div>
            <p className="mt-4 text-2xl font-bold leading-snug md:text-4xl">
              Drop a file. Pick a mode. Tweak the width.<br />
              Download what comes out.
            </p>
            <p className="mt-6 max-w-2xl text-sm leading-relaxed text-paper/70">
              Everything runs in your browser. Your files never leave your
              machine. There is no backend. There is no analytics. There is no
              account. The website is 200kb and the source is 1500 lines.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
