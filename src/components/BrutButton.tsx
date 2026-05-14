import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "default" | "primary" | "danger" | "ghost";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  default: "bg-bone text-ink",
  primary: "bg-lime text-ink",
  danger: "bg-orange text-ink",
  ghost: "bg-paper text-ink",
};

const SIZES: Record<Size, string> = {
  sm: "px-3 py-1 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

export function BrutButton({
  children,
  variant = "default",
  size = "md",
  active = false,
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  active?: boolean;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 border-[3px] border-ink font-bold tracking-wider uppercase select-none brut-press transition-none";
  const shadow = active ? "shadow-brut-pressed translate-x-1 translate-y-1" : "shadow-brut";
  const fill = active ? "bg-lime text-ink" : VARIANTS[variant];
  return (
    <button
      type="button"
      className={`${base} ${SIZES[size]} ${shadow} ${fill} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
