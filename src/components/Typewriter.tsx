import { useEffect, useState } from "react";

/**
 * Types out each string in `phrases`, pauses, deletes, and moves to the next.
 * `prefix` and `suffix` stay static.
 */
export function Typewriter({
  phrases,
  prefix = "",
  suffix = "",
  typeMs = 70,
  holdMs = 1600,
  eraseMs = 35,
  className = "",
}: {
  phrases: string[];
  prefix?: string;
  suffix?: string;
  typeMs?: number;
  holdMs?: number;
  eraseMs?: number;
  className?: string;
}) {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"typing" | "holding" | "erasing">("typing");

  useEffect(() => {
    const current = phrases[idx % phrases.length];
    let timeout: ReturnType<typeof setTimeout>;
    if (phase === "typing") {
      if (text.length < current.length) {
        timeout = setTimeout(() => setText(current.slice(0, text.length + 1)), typeMs);
      } else {
        timeout = setTimeout(() => setPhase("holding"), 0);
      }
    } else if (phase === "holding") {
      timeout = setTimeout(() => setPhase("erasing"), holdMs);
    } else {
      // erasing
      if (text.length > 0) {
        timeout = setTimeout(() => setText(text.slice(0, -1)), eraseMs);
      } else {
        setIdx((i) => i + 1);
        setPhase("typing");
      }
    }
    return () => clearTimeout(timeout);
  }, [text, phase, idx, phrases, typeMs, holdMs, eraseMs]);

  return (
    <span className={className}>
      {prefix}
      {text}
      <span className="cursor-blink">█</span>
      {suffix}
    </span>
  );
}
