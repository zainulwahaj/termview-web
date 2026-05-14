import { type ReactNode, type CSSProperties } from "react";

export function BrutBox({
  children,
  label,
  className = "",
  fill = "bg-bone",
  style,
}: {
  children: ReactNode;
  label?: string;
  className?: string;
  fill?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`relative border-[3px] border-ink shadow-brut ${fill} ${className}`}
      style={style}
    >
      {label && (
        <div className="absolute -top-[3px] left-4 -translate-y-1/2 bg-ink px-2 py-0.5 text-xs font-bold tracking-wider text-paper">
          {label}
        </div>
      )}
      {children}
    </div>
  );
}
