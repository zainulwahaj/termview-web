export function TopBar() {
  return (
    <header className="border-b-[3px] border-ink bg-ink text-paper">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-bold tracking-tight">TERMVIEW</span>
          <span className="border-2 border-paper bg-lime px-2 py-0.5 text-xs font-bold text-ink">
            v0.1.0
          </span>
        </div>
        <nav className="flex items-center gap-4 text-sm font-bold tracking-wider">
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
      </div>
    </header>
  );
}
