// Luminance-sorted character ramps. Darker → lighter.

export const CHARSETS = {
  standard: " .:-=+*#%@",
  dense: " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
  sparse: " .:!#@",
  blocks: " ░▒▓█",
} as const;

export function pickRamp(
  charset: keyof typeof CHARSETS | "custom",
  custom?: string,
): string {
  if (charset === "custom") {
    if (!custom || custom.length === 0) return CHARSETS.standard;
    return custom;
  }
  return CHARSETS[charset];
}
