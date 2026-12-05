import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

function useCounter(target: number, run: boolean, decimals = 0, duration = 1800) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setV(Number((target * eased).toFixed(decimals)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, target, decimals, duration]);
  return v;
}

const stats = [
  { value: 0.7, decimals: 1, prefix: '', suffix: '%', label: 'Biaya per transaksi', note: 'Tanpa biaya bulanan di paket Starter' },
  { value: 3, decimals: 0, prefix: '< ', suffix: ' dtk', label: 'Waktu generate QRIS', note: 'Dari request API sampai QR siap scan' },
  { value: 10, decimals: 0, prefix: 'Rp', suffix: ' jt', label: 'Maksimal per transaksi', note: 'Sesuai batas QRIS Bank Indonesia' },
  { value: 24, decimals: 0, prefix: '', suffix: '/7', label: 'Gateway aktif', note: 'Serverless di edge Vercel' },
];

function Stat({ s, run }: { s: (typeof stats)[number]; run: boolean }) {
  const v = useCounter(s.value, run, s.decimals);
  return (
    <div className="flex flex-col gap-2 border-l border-[var(--color-border)] pl-5">
      <dt className="text-sm font-medium text-[var(--color-text-secondary)]">{s.label}</dt>
      <dd className="font-display text-[clamp(2rem,4vw,2.75rem)] font-bold leading-none text-[var(--color-text-primary)]">
        {s.prefix}
        {v.toLocaleString('id-ID', { minimumFractionDigits: s.decimals })}
        <span className="text-[var(--color-primary)]">{s.suffix}</span>
      </dd>
      <dd className="text-sm text-[var(--color-text-muted)]">{s.note}</dd>
    </div>
  );
}

export default function Stats() {
  const ref = useRef<HTMLDListElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-20">
      <dl ref={ref} className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => <Stat key={s.label} s={s} run={inView} />)}
      </dl>
    </section>
  );
}
