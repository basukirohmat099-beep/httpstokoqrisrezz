export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lm-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-primary)" />
          <stop offset="1" stopColor="var(--color-accent)" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="var(--color-bg-deep)" stroke="url(#lm-g)" strokeWidth="2.5" />
      <path d="M14 14h14v14H14zM36 14h14v14H36zM14 36h14v14H14z" fill="none" stroke="var(--color-primary)" strokeWidth="4" />
      <rect x="19" y="19" width="4" height="4" fill="var(--color-primary)" />
      <rect x="41" y="19" width="4" height="4" fill="var(--color-primary)" />
      <rect x="19" y="41" width="4" height="4" fill="var(--color-primary)" />
      <path d="M37 37h5v5h-5zM45 37h5v5h-5zM37 45h5v5h-5zM45 45h5v5h-5z" fill="var(--color-accent)" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <a href="#/" className="group inline-flex items-center gap-2.5 rounded-md focus-visible:outline-2" aria-label="REZZQRIS beranda">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold tracking-[0.08em] text-[var(--color-text-primary)]">
          REZZ<span className="neon-text-cyan">QRIS</span>
        </span>
        {!compact && (
          <span className="mt-1 font-display text-[10px] font-semibold tracking-[0.26em] text-[var(--color-text-muted)]">
            REZA QRISS OFFICIAL
          </span>
        )}
      </span>
    </a>
  );
}
