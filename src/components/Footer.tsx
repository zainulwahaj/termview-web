export function Footer() {
  return (
    <footer className="mt-16 border-t-[3px] border-ink bg-ink text-paper">
      <div className="mx-auto flex max-w-[1500px] flex-col items-start gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold sm:text-sm">
          <span className="border-2 border-paper bg-lime px-2 py-0.5 text-ink">
            MIT
          </span>
          <span className="text-paper/80">
            NO SIGNUP. NO TRACKING. NO AI.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold tracking-wider sm:text-xs">
          <a
            href="https://github.com/zainulwahaj/termview-web"
            target="_blank"
            rel="noopener"
            className="hover:text-lime"
          >
            ⌘ SOURCE
          </a>
          <span className="text-paper/40">│</span>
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
            href="https://github.com/zainulwahaj"
            target="_blank"
            rel="noopener"
            className="hover:text-lime"
          >
            BUILT BY ZAIN
          </a>
        </div>
      </div>
    </footer>
  );
}
