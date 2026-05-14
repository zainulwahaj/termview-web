import { useCallback, useRef, useState } from "react";

export function UploadZone({
  onFile,
  compact = false,
}: {
  onFile: (file: File) => void;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      onFile(files[0]);
    },
    [onFile],
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
      }}
      className={[
        "group cursor-pointer select-none border-[3px] border-dashed border-ink shadow-brut bg-bone",
        "flex flex-col items-center justify-center text-center transition-none",
        dragOver ? "bg-lime" : "hover:bg-paper",
        compact ? "p-5" : "p-8 sm:p-12",
      ].join(" ")}
      style={{ minHeight: compact ? 110 : 280 }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*,.gif"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="font-mono text-ink/80">
        {/* Desktop ASCII frame */}
        <pre className="hidden text-left text-xs leading-[1.1] sm:block sm:text-sm">
{`┌${"─".repeat(compact ? 28 : 44)}┐
│  DROP FILE HERE${" ".repeat(compact ? 12 : 28)}│
│  $ tv `}<span className="cursor-blink">_</span>{`${" ".repeat(compact ? 19 : 35)}│
│  or tap to browse${" ".repeat(compact ? 10 : 26)}│
└${"─".repeat(compact ? 28 : 44)}┘`}
        </pre>
        {/* Mobile-friendly minimal version */}
        <div className="sm:hidden">
          <div className="text-2xl font-bold uppercase tracking-tight">
            ▼ TAP TO BROWSE
          </div>
          <div className="mt-2 font-mono text-sm">
            $ tv <span className="cursor-blink">_</span>
          </div>
        </div>
        {!compact && (
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-ink/70 sm:mt-4 sm:text-sm">
            images · gifs · videos · up to 100mb
          </p>
        )}
      </div>
    </div>
  );
}
