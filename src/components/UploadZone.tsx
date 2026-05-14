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
        "cursor-pointer select-none border-[3px] border-dashed border-ink shadow-brut bg-bone",
        "flex flex-col items-center justify-center text-center transition-none",
        dragOver ? "bg-lime" : "",
        compact ? "p-6" : "p-12",
      ].join(" ")}
      style={{ minHeight: compact ? 120 : 360 }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*,.gif"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="font-mono text-ink/80">
        <pre className="text-left text-xs leading-[1.1] md:text-sm">
{`┌${"─".repeat(compact ? 28 : 44)}┐
│  DROP FILE HERE${" ".repeat(compact ? 12 : 28)}│
│  $ tv `}<span className="cursor-blink">_</span>{`${" ".repeat(compact ? 19 : 35)}│
│  or click to browse${" ".repeat(compact ? 8 : 24)}│
└${"─".repeat(compact ? 28 : 44)}┘`}
        </pre>
        {!compact && (
          <p className="mt-4 text-sm font-bold uppercase tracking-wider text-ink/70">
            images · gifs · videos · up to 100mb
          </p>
        )}
      </div>
    </div>
  );
}
