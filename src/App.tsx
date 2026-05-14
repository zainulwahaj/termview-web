import { useCallback, useState } from "react";
import { Landing } from "./screens/Landing";
import { Convert } from "./screens/Convert";
import { loadFile } from "./lib/input";
import { makeDemoImage, makeDemoImageAlt } from "./lib/demo-image";
import { makeDemoGif } from "./lib/demo-gif";
import type { LoadedInput } from "./lib/types";

function App() {
  const [input, setInput] = useState<LoadedInput | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onFile = useCallback(async (file: File) => {
    setErr(null);
    setLoading(true);
    try {
      const loaded = await loadFile(file);
      setInput(loaded);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load file");
    } finally {
      setLoading(false);
    }
  }, []);

  const onSample = useCallback(
    (kind: "sunset" | "rings" | "abstract", name: string) => {
      setErr(null);
      if (kind === "rings") {
        setInput({
          kind: "gif",
          filename: name,
          animated: makeDemoGif(),
        });
        return;
      }
      const image = kind === "abstract" ? makeDemoImageAlt() : makeDemoImage();
      setInput({ kind: "image", filename: name, image });
    },
    [],
  );

  const onBack = useCallback(() => setInput(null), []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <div className="border-[3px] border-ink bg-bone p-8 shadow-brut-lg">
          <pre className="font-mono text-sm font-bold">
{`┌────────────────────┐
│  LOADING...        │
│  $ tv `}<span className="cursor-blink">_</span>{`            │
└────────────────────┘`}
          </pre>
        </div>
      </div>
    );
  }

  if (err && !input) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper p-6">
        <div className="max-w-lg border-[3px] border-ink bg-orange p-6 shadow-brut">
          <div className="font-mono text-sm font-bold uppercase">ERROR:</div>
          <p className="mt-2 font-mono text-sm">{err}</p>
          <button
            onClick={() => setErr(null)}
            className="brut-press mt-4 border-[3px] border-ink bg-bone px-4 py-2 text-xs font-bold uppercase tracking-widest shadow-brut-sm"
          >
            DISMISS
          </button>
        </div>
      </div>
    );
  }

  if (input) {
    return <Convert input={input} onBack={onBack} />;
  }
  return <Landing onFile={onFile} onSample={onSample} />;
}

export default App;
