import type { RenderOptions, RenderMode, ColorDepth, Charset } from "../lib/types";
import { BrutButton } from "./BrutButton";

const MODES: { mode: RenderMode; label: string }[] = [
  { mode: "ascii", label: "ASCII" },
  { mode: "block", label: "BLOCK" },
  { mode: "pixel", label: "PIXEL" },
  { mode: "sixel", label: "SIXEL" },
];

const DEPTHS: { depth: ColorDepth; label: string }[] = [
  { depth: "truecolor", label: "TRUECOLOR" },
  { depth: "256", label: "256" },
  { depth: "mono", label: "MONO" },
];

const CHARSETS: { value: Charset; label: string }[] = [
  { value: "standard", label: "STANDARD" },
  { value: "dense", label: "DENSE" },
  { value: "sparse", label: "SPARSE" },
  { value: "blocks", label: "BLOCKS" },
  { value: "custom", label: "CUSTOM" },
];

function Group({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative border-[3px] border-ink bg-bone p-4 shadow-brut">
      <div className="absolute -top-3 left-3 bg-ink px-2 py-0.5 text-[10px] font-bold tracking-widest text-paper">
        {label}
      </div>
      <div className="mt-1">{children}</div>
    </div>
  );
}

export function OptionsPanel({
  options,
  onChange,
}: {
  options: RenderOptions;
  onChange: (next: RenderOptions) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <Group label="RENDER MODE">
        <div className="grid grid-cols-2 gap-2">
          {MODES.map(({ mode, label }) => (
            <BrutButton
              key={mode}
              size="sm"
              active={options.mode === mode}
              onClick={() => onChange({ ...options, mode })}
            >
              {label}
            </BrutButton>
          ))}
        </div>
      </Group>

      <Group label="COLOR DEPTH">
        <div className="grid grid-cols-3 gap-2">
          {DEPTHS.map(({ depth, label }) => (
            <BrutButton
              key={depth}
              size="sm"
              active={options.depth === depth}
              onClick={() => onChange({ ...options, depth })}
            >
              {label}
            </BrutButton>
          ))}
        </div>
      </Group>

      <Group label="WIDTH (COLS)">
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={40}
            max={240}
            step={2}
            value={options.width}
            onChange={(e) =>
              onChange({ ...options, width: parseInt(e.target.value, 10) })
            }
            className="flex-1 accent-ink"
          />
          <span className="border-[3px] border-ink bg-paper px-2 py-1 font-bold text-sm tabular-nums">
            ⟦ {options.width.toString().padStart(3, " ")} ⟧
          </span>
        </div>
      </Group>

      <Group label="DITHER">
        <div className="grid grid-cols-2 gap-2">
          <BrutButton
            size="sm"
            active={options.dither}
            onClick={() => onChange({ ...options, dither: true })}
          >
            ON
          </BrutButton>
          <BrutButton
            size="sm"
            active={!options.dither}
            onClick={() => onChange({ ...options, dither: false })}
          >
            OFF
          </BrutButton>
        </div>
      </Group>

      {options.mode === "ascii" && (
        <Group label="CHARSET">
          <div className="grid grid-cols-2 gap-2">
            {CHARSETS.map(({ value, label }) => (
              <BrutButton
                key={value}
                size="sm"
                active={options.charset === value}
                onClick={() => onChange({ ...options, charset: value })}
              >
                {label}
              </BrutButton>
            ))}
          </div>
          {options.charset === "custom" && (
            <input
              type="text"
              value={options.customChars ?? ""}
              onChange={(e) =>
                onChange({ ...options, customChars: e.target.value })
              }
              placeholder="dark → light, e.g.  .:-=+*#%@"
              className="mt-3 w-full border-[3px] border-ink bg-paper px-3 py-2 font-mono text-sm placeholder:text-ink/40 focus:outline-none focus:bg-bone"
            />
          )}
        </Group>
      )}
    </div>
  );
}
