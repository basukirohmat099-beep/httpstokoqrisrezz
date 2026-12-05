import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Eye, EyeOff, RefreshCw, LogOut, QrCode, ExternalLink, Loader2, Wallet, Receipt, Clock3, CheckCircle2, Zap, KeyRound, Trash2, Info,
} from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { StatusBadge } from '@/components/brand/StatusBadge';
import { CopyButton } from '@/components/brand/CodeTabs';
import {
  type Trx, createQris, listTrx, isLive, getApiKey, setApiKey, generateApiKey, getUser, setUser, rupiah, simulatePaid, cancelTrx, refreshStatus, clearTrx,
} from '@/lib/api';
import { go } from '@/lib/router';
import { cardReveal, staggerContainer, fadeUp } from '@/lib/motion';

const quick = [10000, 25000, 50000, 100000];

export default function Dashboard() {
  const user = getUser();
  const [live, setLive] = useState<boolean | null>(null);
  const [key, setKey] = useState(getApiKey());
  const [showKey, setShowKey] = useState(false);
  const [list, setList] = useState<Trx[]>(listTrx());
  const [amount, setAmount] = useState('25000');
  const [refId, setRefId] = useState('');
  const [cb, setCb] = useState('');
  const [exp, setExp] = useState('15');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [result, setResult] = useState<Trx | null>(null);

  useEffect(() => { if (!user) go('/login'); }, [user]);
  useEffect(() => { isLive().then(setLive); }, []);

  const reload = useCallback(async () => {
    if (live) {
      const pend = listTrx().filter((t) => t.status === 'PENDING').slice(0, 10);
      await Promise.all(pend.map((t) => refreshStatus(t.id).catch(() => null)));
    }
    setList(listTrx());
  }, [live]);

  useEffect(() => {
    const t = setInterval(reload, 5000);
    return () => clearInterval(t);
  }, [reload]);

  const stats = useMemo(() => {
    const paid = list.filter((t) => t.status === 'PAID');
    return {
      total: list.length,
      paid: paid.length,
      pending: list.filter((t) => t.status === 'PENDING').length,
      volume: paid.reduce((a, t) => a + t.total, 0),
      net: paid.reduce((a, t) => a + t.net, 0),
    };
  }, [list]);

  if (!user) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const amt = Number(amount.replace(/\D/g, ''));
    if (!amt || amt < 1000) return setErr('Nominal minimal Rp1.000.');
    if (amt > 10_000_000) return setErr('Nominal maksimal Rp10.000.000 per transaksi.');
    if (cb && !/^https?:\/\//.test(cb)) return setErr('Callback URL harus diawali http:// atau https://');
    setBusy(true);
    try {
      const t = await createQris({ amount: amt, ref_id: refId || undefined, callback_url: cb || undefined, expired_minutes: Number(exp) });
      setResult(t);
      setList(listTrx());
    } catch (ex) {
      setErr((ex as Error).message || 'Gagal membuat QRIS');
    } finally {
      setBusy(false);
    }
  };

  const regen = () => {
    if (!confirm('Buat API key baru? Key lama tidak akan dipakai lagi oleh dashboard ini.')) return;
    const k = generateApiKey();
    setKey(k); setApiKey(k);
  };

  const masked = key ? key.slice(0, 13) + '•'.repeat(18) + key.slice(-4) : '—';
  const envLine = `REZZQRIS_API_KEYS=${key}:${(user.store || 'merchant').replace(/[,:]/g, '')}`;

  const kpis = [
    { label: 'Total transaksi', value: stats.total.toLocaleString('id-ID'), Icon: Receipt, tone: 'var(--color-primary)' },
    { label: 'Menunggu bayar', value: stats.pending.toLocaleString('id-ID'), Icon: Clock3, tone: 'var(--color-warning)' },
    { label: 'Berhasil dibayar', value: stats.paid.toLocaleString('id-ID'), Icon: CheckCircle2, tone: 'var(--color-success)' },
    { label: 'Volume dibayar', value: rupiah(stats.volume), sub: `Bersih ${rupiah(stats.net)}`, Icon: Wallet, tone: 'var(--color-accent)' },
  ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[oklch(13.5%_0.03_272/0.85)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-5 md:px-8">
          <Logo compact />
          <div className="flex items-center gap-2 md:gap-4">
            <span
              className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-bold tracking-[0.12em]"
              style={{ color: live ? 'var(--color-success)' : 'var(--color-volt)', borderColor: 'currentColor' }}
              title={live ? 'Terhubung ke API serverless' : 'API tidak terdeteksi — memakai mesin demo lokal'}
            >
              <Zap className="h-3.5 w-3.5" /> {live === null ? 'CEK…' : live ? 'LIVE API' : 'DEMO'}
            </span>
            <span className="hidden text-sm text-[var(--color-text-muted)] md:inline">{user.email}</span>
            <a href="#/docs" className="hidden rounded-md px-2 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] sm:inline">Docs</a>
            <button type="button" className="btn btn-ghost min-h-[40px] px-3 text-sm" onClick={() => { setUser(null); go('/login'); }}>
              <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-10 md:px-8">
        <motion.div variants={fadeUp} initial="hidden" animate="show">
          <p className="eyebrow">{user.store}</p>
          <h1 className="mt-2 font-display text-[clamp(1.75rem,3.5vw,2.4rem)] font-bold">Halo, {user.name} 👾</h1>
        </motion.div>

        {live === false && (
          <p className="mt-5 flex max-w-[860px] gap-2 rounded-lg border border-[color-mix(in_oklch,var(--color-volt)_40%,transparent)] bg-[color-mix(in_oklch,var(--color-volt)_8%,transparent)] p-3 text-sm text-[var(--color-text-secondary)]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-volt)]" />
            Mode demo: endpoint /api belum terdeteksi (misalnya saat dibuka sebagai file). QR dibuat di browser dari QRIS contoh dan tidak bisa dibayar.
            Setelah deploy ke Vercel dengan env yang benar, dashboard otomatis beralih ke LIVE API.
          </p>
        )}

        <motion.section className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4" variants={staggerContainer} initial="hidden" animate="show" aria-label="Ringkasan">
          {kpis.map(({ label, value, sub, Icon, tone }) => (
            <motion.div key={label} variants={cardReveal} className="panel flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[var(--color-text-secondary)]">{label}</span>
                <Icon className="h-4 w-4" style={{ color: tone }} aria-hidden="true" />
              </div>
              <span className="font-display text-[clamp(1.35rem,2.6vw,1.9rem)] font-bold leading-none">{value}</span>
              {sub && <span className="text-xs text-[var(--color-text-muted)]">{sub}</span>}
            </motion.div>
          ))}
        </motion.section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="flex flex-col gap-6">
            {/* API key */}
            <section className="panel p-6" aria-labelledby="apikey-h">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="apikey-h" className="flex items-center gap-2 font-display text-xl font-semibold"><KeyRound className="h-5 w-5 text-[var(--color-primary)]" /> API Key</h2>
                <div className="flex gap-2">
                  <button type="button" className="btn btn-ghost min-h-[36px] px-3 text-xs" onClick={() => setShowKey((v) => !v)} aria-label={showKey ? 'Sembunyikan API key' : 'Tampilkan API key'}>
                    {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} {showKey ? 'Sembunyikan' : 'Tampilkan'}
                  </button>
                  <CopyButton text={key} label="Salin key" />
                  <button type="button" className="btn btn-ghost min-h-[36px] px-3 text-xs" onClick={regen}><RefreshCw className="h-3.5 w-3.5" /> Buat baru</button>
                </div>
              </div>
              <label htmlFor="apikey" className="sr-only">API key</label>
              <input id="apikey" className="field mono mt-4 text-sm" value={showKey ? key : masked} readOnly={!showKey}
                onChange={(e) => { setKey(e.target.value.trim()); setApiKey(e.target.value.trim()); }} spellCheck={false} />
              <p className="mt-3 text-sm text-[var(--color-text-muted)]">
                Daftarkan key ini di Vercel → Settings → Environment Variables (pisahkan beberapa key dengan koma):
              </p>
              <div className="mt-2 flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-deep)] p-2 pl-3">
                <code className="mono flex-1 truncate text-xs text-[var(--color-volt)]">{showKey ? envLine : envLine.replace(key, masked)}</code>
                <CopyButton text={envLine} label="Salin env" />
              </div>
            </section>

            {/* Create QRIS */}
            <section className="panel p-6" aria-labelledby="create-h">
              <h2 id="create-h" className="flex items-center gap-2 font-display text-xl font-semibold"><QrCode className="h-5 w-5 text-[var(--color-accent)]" /> Buat QRIS</h2>
              <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2" noValidate>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label htmlFor="amount" className="text-sm font-medium text-[var(--color-text-secondary)]">Nominal (Rp)</label>
                  <input id="amount" inputMode="numeric" className="field font-display text-xl font-semibold" value={Number(amount.replace(/\D/g, '') || 0).toLocaleString('id-ID')}
                    onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} disabled={busy} />
                  <div className="mt-1 flex flex-wrap gap-2">
                    {quick.map((q) => (
                      <button key={q} type="button" onClick={() => setAmount(String(q))} disabled={busy}
                        className={`min-h-[36px] rounded-md border px-3 text-sm font-medium transition-colors disabled:opacity-50 ${Number(amount) === q ? 'border-[var(--color-primary)] text-[var(--color-primary)]' : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)]'}`}>
                        {rupiah(q)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ref" className="text-sm font-medium text-[var(--color-text-secondary)]">Ref ID / No. invoice <span className="text-[var(--color-text-muted)]">(opsional)</span></label>
                  <input id="ref" className="field" placeholder="INV-1029" value={refId} onChange={(e) => setRefId(e.target.value)} disabled={busy} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="exp" className="text-sm font-medium text-[var(--color-text-secondary)]">Masa berlaku</label>
                  <select id="exp" className="field" value={exp} onChange={(e) => setExp(e.target.value)} disabled={busy}>
                    {['5', '15', '30', '60'].map((m) => <option key={m} value={m}>{m} menit</option>)}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label htmlFor="cb" className="text-sm font-medium text-[var(--color-text-secondary)]">Callback URL <span className="text-[var(--color-text-muted)]">(opsional)</span></label>
                  <input id="cb" className="field" placeholder="https://tokomu.com/webhook/rezzqris" value={cb} onChange={(e) => setCb(e.target.value)} disabled={busy} />
                </div>
                {err && <p role="alert" className="text-sm font-medium text-[var(--color-error)] sm:col-span-2">⚠ {err}</p>}
                <button type="submit" className="btn btn-accent h-12 text-base sm:col-span-2" disabled={busy || !key}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />} Generate QRIS
                </button>
              </form>
            </section>
          </div>

          {/* Result */}
          <section className="panel flex flex-col p-6 lg:sticky lg:top-24 lg:self-start" aria-live="polite" aria-labelledby="res-h">
            <h2 id="res-h" className="font-display text-xl font-semibold">Hasil</h2>
            {!result ? (
              <div className="mt-5 flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--color-border-strong)] px-6 py-16 text-center">
                <QrCode className="h-10 w-10 text-[var(--color-text-muted)]" />
                <p className="max-w-[30ch] text-[var(--color-text-secondary)]">Isi nominal lalu tekan <b>Generate QRIS</b>. QR, total unik, dan link checkout akan muncul di sini.</p>
              </div>
            ) : (
              <motion.div key={result.id} variants={cardReveal} initial="hidden" animate="show" className="mt-5 flex flex-col gap-4">
                <div className="mx-auto rounded-xl bg-[oklch(97%_0.01_230)] p-3" style={{ boxShadow: 'var(--glow-cyan)' }}>
                  {result.qr_image && <img src={result.qr_image} alt={`QRIS ${rupiah(result.total)}`} className="h-56 w-56" />}
                </div>
                <div className="text-center">
                  <p className="text-sm text-[var(--color-text-muted)]">Total bayar</p>
                  <p className="font-display text-3xl font-bold">{rupiah(result.total)}</p>
                  <p className="text-sm text-[var(--color-text-secondary)]">{rupiah(result.amount)} + kode unik <span className="font-semibold text-[var(--color-volt)]">{result.unique_code}</span></p>
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                  <dt className="text-[var(--color-text-muted)]">ID</dt><dd className="mono truncate">{result.id}</dd>
                  <dt className="text-[var(--color-text-muted)]">Merchant</dt><dd>{result.merchant_name}</dd>
                  <dt className="text-[var(--color-text-muted)]">Biaya</dt><dd>{rupiah(result.fee)} · bersih {rupiah(result.net)}</dd>
                </dl>
                <div className="flex flex-wrap gap-2">
                  <a href={`#/pay/${result.id}`} className="btn btn-primary flex-1"><ExternalLink className="h-4 w-4" /> Buka checkout</a>
                  <CopyButton text={result.qr_string} label="Salin QR string" />
                </div>
              </motion.div>
            )}
          </section>
        </div>

        {/* Transactions */}
        <section className="panel mt-6 overflow-hidden" aria-labelledby="trx-h">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] p-5">
            <h2 id="trx-h" className="font-display text-xl font-semibold">Transaksi terbaru</h2>
            <div className="flex gap-2">
              <button type="button" className="btn btn-ghost min-h-[36px] px-3 text-xs" onClick={reload}><RefreshCw className="h-3.5 w-3.5" /> Muat ulang</button>
              <button type="button" className="btn btn-ghost min-h-[36px] px-3 text-xs" disabled={!list.length}
                onClick={() => { if (confirm('Hapus riwayat transaksi di browser ini?')) { clearTrx(); setList([]); setResult(null); } }}>
                <Trash2 className="h-3.5 w-3.5" /> Bersihkan
              </button>
            </div>
          </div>
          {list.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
              <Receipt className="h-8 w-8 text-[var(--color-text-muted)]" />
              <p className="text-[var(--color-text-secondary)]">Belum ada transaksi. Buat QRIS pertamamu di atas.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="text-xs uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                  <tr className="border-b border-[var(--color-border)]">
                    <th className="px-5 py-3 font-semibold">ID / Ref</th>
                    <th className="px-5 py-3 font-semibold">Total</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Dibuat</th>
                    <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((t) => (
                    <tr key={t.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-2)]">
                      <td className="px-5 py-3">
                        <p className="mono text-[13px]">{t.id}</p>
                        <p className="text-xs text-[var(--color-text-muted)]">{t.ref_id || '—'}{t.demo ? ' · demo' : ''}</p>
                      </td>
                      <td className="px-5 py-3 font-semibold">{rupiah(t.total)}</td>
                      <td className="px-5 py-3"><StatusBadge status={t.status} /></td>
                      <td className="px-5 py-3 text-[var(--color-text-secondary)]">{new Date(t.created_at).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}</td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1.5">
                          <a href={`#/pay/${t.id}`} className="btn btn-ghost min-h-[34px] px-2.5 text-xs">Checkout</a>
                          {t.status === 'PENDING' && t.demo && live === false && (
                            <button type="button" className="btn btn-primary min-h-[34px] px-2.5 text-xs" onClick={() => { simulatePaid(t.id); setList(listTrx()); }}>Simulasi bayar</button>
                          )}
                          {t.status === 'PENDING' && (
                            <button type="button" className="btn btn-ghost min-h-[34px] px-2.5 text-xs hover:!border-[var(--color-error)] hover:!text-[var(--color-error)]"
                              onClick={async () => { try { await cancelTrx(t.id); } catch (e) { alert((e as Error).message); } setList(listTrx()); }}>Batalkan</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
