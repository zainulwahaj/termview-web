import { useState } from "react";

export function TopBar({
  filename,
  onBack,
}: {
  filename?: string;
  onBack?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b-[3px] border-ink bg-ink text-paper">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="brut-press-sm shrink-0 border-[3px] border-paper bg-orange px-2 py-1 text-xs font-bold uppercase tracking-wider text-ink shadow-[2px_2px_0_0_#f4ede4]"
              aria-label="Back"
            >
              ← BACK
            </button>
          )}
          <a href="/" className="flex shrink-0 items-center gap-2">
            <span className="text-xl font-bold tracking-tight sm:text-2xl">
              TERMVIEW
            </span>
            <span className="hidden border-2 border-paper bg-lime px-1.5 py-0.5 text-[10px] font-bold text-ink sm:inline-block">
              v0.1.0
            </span>
          </a>
          {filename && (
            <span className="hidden truncate border-l-2 border-paper/40 pl-3 font-mono text-xs text-paper/70 md:inline-block">
              {filename}
            </span>
          )}
        </div>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-4 text-sm font-bold tracking-wider sm:flex">
          <a
            href="https://github.com/zainulwahaj/termview"
            target="_blank"
            rel="noopener"
            className="hover:text-lime"
          >
            CLI
          </a>
          <span className="text-paper/40">│</span>
          <a
            href="https://github.com/zainulwahaj/termview-web"
            target="_blank"
            rel="noopener"
            className="hover:text-lime"
          >
            GITHUB
          </a>
          <span className="text-paper/40">│</span>
          <a href="#how" className="hover:text-lime">
            HOW
          </a>
        </nav>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMenuOpen((m) => !m)}
          className="brut-press-sm border-[3px] border-paper bg-paper px-2.5 py-1 text-xs font-bold text-ink shadow-[2px_2px_0_0_#c6f432] sm:hidden"
          aria-label="Menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>
      {/* Mobile menu */}
      {menuOpen && (
        <nav className="border-t-[3px] border-paper/20 bg-ink px-4 py-3 text-sm font-bold uppercase tracking-wider sm:hidden">
          <a
            href="https://github.com/zainulwahaj/termview"
            target="_blank"
            rel="noopener"
            className="block py-2 hover:text-lime"
          >
            CLI VERSION ↗
          </a>
          <a
            href="https://github.com/zainulwahaj/termview-web"
            target="_blank"
            rel="noopener"
            className="block py-2 hover:text-lime"
          >
            SOURCE ON GITHUB ↗
          </a>
          <a href="#how" className="block py-2 hover:text-lime">
            HOW IT WORKS
          </a>
        </nav>
      )}
    </header>
  );
}
