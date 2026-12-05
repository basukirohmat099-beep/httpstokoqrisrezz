import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Loader2, ShieldCheck, TimerOff, XCircle, Download } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { StatusBadge } from '@/components/brand/StatusBadge';
import { CopyButton } from '@/components/brand/CodeTabs';
import { type Trx, getCheckout, rupiah, simulatePaid, isLive } from '@/lib/api';
import { cardReveal, easeSpring } from '@/lib/motion';

function useCountdown(to?: string) {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (!to) return;
    const tick = () => setLeft(Math.max(0, Date.parse(to) - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [to]);
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return { left, label: `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` };
}

export default function Checkout({ id }: { id: string }) {
  const [trx, setTrx] = useState<Trx | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'notfound'>('loading');
  const { left, label } = useCountdown(trx?.expired_at);
  const [live, setLive] = useState<boolean | null>(null);
  useEffect(() => { isLive().then(setLive); }, []);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const t = await getCheckout(id);
      if (!alive) return;
      if (!t) { setState('notfound'); return; }
      setTrx((prev) => (prev && prev.qr_image && !t.qr_image ? { ...t, qr_image: prev.qr_image } : t));
      setState('ok');
    };
    load();
    const iv = setInterval(load, 3000);
    return () => { alive = false; clearInterval(iv); };
  }, [id]);

  const status = trx ? (trx.status === 'PENDING' && left === 0 && trx.expired_at && Date.parse(trx.expired_at) < Date.now() ? 'EXPIRED' : trx.status) : 'PENDING';

  return (
    <div className="grid-bg relative flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-[1100px] items-center justify-between px-5 py-6 md:px-8">
        <Logo />
        <span className="hidden items-center gap-1.5 text-sm text-[var(--color-text-muted)] sm:flex"><ShieldCheck className="h-4 w-4 text-[var(--color-success)]" /> Pembayaran aman via QRIS</span>
      </header>

      <main className="mx-auto flex w-full max-w-[1100px] flex-1 items-start justify-center px-5 pb-16 pt-4 md:px-8">
        {state === 'loading' && (
          <div className="mt-24 flex items-center gap-3 text-[var(--color-text-secondary)]"><Loader2 className="h-5 w-5 animate-spin" /> Memuat transaksi…</div>
        )}
        {state === 'notfound' && (
          <div className="panel mt-16 max-w-[460px] p-8 text-center">
            <XCircle className="mx-auto h-10 w-10 text-[var(--color-error)]" />
            <h1 className="mt-4 font-display text-2xl font-bold">Transaksi tidak ditemukan</h1>
            <p className="mt-2 text-[var(--color-text-secondary)]">Link pembayaran salah atau sudah dihapus. Minta link baru ke penjual.</p>
            <a href="#/" className="btn btn-ghost mt-6">Kembali ke beranda</a>
          </div>
        )}
        {state === 'ok' && trx && (
          <motion.div variants={cardReveal} initial="hidden" animate="show" className="grid w-full gap-6 md:grid-cols-[1fr_0.9fr]">
            <section className="panel clip-corner relative p-6 md:p-8" aria-live="polite">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-[var(--color-text-muted)]">Bayar ke</p>
                  <h1 className="font-display text-xl font-bold">{trx.merchant_name}</h1>
                </div>
                <StatusBadge status={status} />
              </div>

              <AnimatePresence mode="wait">
                {status === 'PENDING' && (
                  <motion.div key="qr" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6 flex flex-col items-center">
                    <div className="rounded-2xl bg-[oklch(97%_0.01_230)] p-4" style={{ boxShadow: 'var(--glow-cyan)' }}>
                      {trx.qr_image ? <img src={trx.qr_image} alt={`QRIS pembayaran ${rupiah(trx.total)}`} className="h-64 w-64" /> : <div className="h-64 w-64 animate-pulse rounded-lg bg-[oklch(90%_0.01_230)]" />}
                    </div>
                    <p className="mt-4 font-display text-sm font-semibold tracking-[0.2em] text-[var(--color-text-muted)]">QRIS · ALL PAYMENT</p>
                    <p className="mt-3 flex items-center gap-2 text-[var(--color-text-secondary)]">
                      Berlaku <span className="mono rounded-md border border-[var(--color-accent)] px-2 py-0.5 font-bold text-[var(--color-accent)]">{label}</span>
                    </p>
                    {trx.qr_image && (
                      <a href={trx.qr_image} download={`${trx.id}.png`} className="btn btn-ghost mt-4 min-h-[40px] text-sm"><Download className="h-4 w-4" /> Unduh QR</a>
                    )}
                  </motion.div>
                )}
                {status === 'PAID' && (
                  <motion.div key="paid" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ ease: easeSpring, duration: 0.5 }} className="mt-10 flex flex-col items-center py-8 text-center">
                    <CheckCircle2 className="h-20 w-20 text-[var(--color-success)]" />
                    <h2 className="mt-4 font-display text-3xl font-bold">Pembayaran berhasil</h2>
                    <p className="mt-2 text-[var(--color-text-secondary)]">{trx.paid_at && new Date(trx.paid_at).toLocaleString('id-ID')}</p>
                  </motion.div>
                )}
                {(status === 'EXPIRED' || status === 'CANCELLED') && (
                  <motion.div key="exp" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-10 flex flex-col items-center py-8 text-center">
                    <TimerOff className="h-16 w-16 text-[var(--color-text-muted)]" />
                    <h2 className="mt-4 font-display text-2xl font-bold">{status === 'EXPIRED' ? 'QRIS kedaluwarsa' : 'Transaksi dibatalkan'}</h2>
                    <p className="mt-2 max-w-[34ch] text-[var(--color-text-secondary)]">Jangan bayar QR ini. Minta penjual membuat transaksi baru.</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>

            <aside className="flex flex-col gap-4">
              <div className="panel p-6">
                <p className="text-sm text-[var(--color-text-muted)]">Total pembayaran</p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <p className="font-display text-[2.25rem] font-bold leading-none">{rupiah(trx.total)}</p>
                  <CopyButton text={String(trx.total)} label="Salin" />
                </div>
                {trx.unique_code > 0 && (
                  <p className="mt-3 rounded-lg border border-[color-mix(in_oklch,var(--color-volt)_40%,transparent)] bg-[color-mix(in_oklch,var(--color-volt)_8%,transparent)] p-3 text-sm text-[var(--color-text-secondary)]">
                    Bayar <b className="text-[var(--color-volt)]">tepat</b> sesuai nominal (termasuk kode unik <b className="text-[var(--color-volt)]">{trx.unique_code}</b>) agar terverifikasi otomatis.
                  </p>
                )}
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                  <dt className="text-[var(--color-text-muted)]">Harga</dt><dd className="text-right">{rupiah(trx.amount)}</dd>
                  <dt className="text-[var(--color-text-muted)]">Kode unik</dt><dd className="text-right">{rupiah(trx.unique_code)}</dd>
                  <dt className="text-[var(--color-text-muted)]">ID transaksi</dt><dd className="mono truncate text-right text-xs leading-5">{trx.id}</dd>
                </dl>
              </div>
              <div className="panel p-6">
                <h2 className="font-display text-lg font-semibold">Cara bayar</h2>
                <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-[15px] text-[var(--color-text-secondary)]">
                  <li>Buka DANA, OVO, GoPay, ShopeePay, atau m-banking.</li>
                  <li>Pilih menu <b>Scan / Bayar QRIS</b>, lalu scan kode di samping.</li>
                  <li>Pastikan nominal & nama merchant sesuai, lalu konfirmasi.</li>
                  <li>Halaman ini otomatis berubah saat pembayaran diterima.</li>
                </ol>
              </div>
              {trx.demo && live === false && status === 'PENDING' && (
                <button type="button" className="btn btn-primary" onClick={() => { simulatePaid(trx.id); setTrx({ ...trx, status: 'PAID', paid_at: new Date().toISOString() }); }}>
                  Simulasi pembayaran (mode demo)
                </button>
              )}
            </aside>
          </motion.div>
        )}
      </main>
    </div>
  );
}
