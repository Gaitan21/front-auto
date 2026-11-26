export function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-primary-foreground" fill="currentColor" aria-hidden="true">
          <path d="M4 13h1.5l1-2h11l1 2H20v3a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H7v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3zm2-3l1-2h10l1 2H6zm1.5-3A1.5 1.5 0 0 1 9 6.5V7h6v-.5A1.5 1.5 0 0 1 16.5 5h1A1.5 1.5 0 0 1 19 6.5V7h.5a.5.5 0 0 1 .5.5V9H4v-.5a.5.5 0 0 1 .5-.5H5v-.5A1.5 1.5 0 0 1 6.5 5h1z" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className="hidden text-lg font-bold tracking-tight sm:block">Autori-Cambi</span>
        <span className="hidden text-[11px] uppercase tracking-[0.18em] text-muted-foreground sm:block">Auto & Accessori</span>
      </div>
    </div>
  );
}
