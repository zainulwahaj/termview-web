export function Footer() {
  return (
    <footer className="mt-16 border-t-[3px] border-ink bg-ink text-paper">
      <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-4 px-6 py-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4 text-sm font-bold">
          <span className="border-2 border-paper bg-lime px-2 py-0.5 text-ink">
            MIT
          </span>
          <span className="text-paper/80">NO SIGNUP. NO TRACKING. NO AI.</span>
        </div>
        <div className="flex items-center gap-4 text-xs font-bold tracking-wider">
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
