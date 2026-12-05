import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function CopyButton({ text, label = 'Salin' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try { await navigator.clipboard.writeText(text); } catch { /* ignore */ }
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[var(--color-border)] px-2.5 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] active:opacity-80"
      aria-label={done ? 'Tersalin' : label}
    >
      {done ? <Check className="h-3.5 w-3.5 text-[var(--color-success)]" /> : <Copy className="h-3.5 w-3.5" />}
      {done ? 'Tersalin' : label}
    </button>
  );
}

export function CodeTabs({ tabs }: { tabs: { id: string; label: string; code: string }[] }) {
  const [active, setActive] = useState(tabs[0].id);
  const cur = tabs.find((t) => t.id === active)!;
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-deep)]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] px-2 py-1.5">
        <div role="tablist" aria-label="Bahasa contoh kode" className="flex flex-wrap gap-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={t.id === active}
              onClick={() => setActive(t.id)}
              className={`min-h-[36px] rounded-md px-3 text-xs font-semibold tracking-wide transition-colors ${
                t.id === active ? 'bg-[var(--color-surface-2)] text-[var(--color-primary)]' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <CopyButton text={cur.code} />
      </div>
      <pre className="mono max-h-[380px] overflow-auto p-4 text-[13px] leading-relaxed text-[var(--color-text-secondary)]"><code>{cur.code}</code></pre>
    </div>
  );
}
