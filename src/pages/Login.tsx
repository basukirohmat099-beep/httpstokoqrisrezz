import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Info } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { setUser, getApiKey, setApiKey, generateApiKey } from '@/lib/api';
import { go } from '@/lib/router';
import { fadeUp } from '@/lib/motion';
import heroImg from '@/assets/heroImage';

export default function Login() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', store: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setErr('Format email tidak valid.');
    if (form.password.length < 6) return setErr('Password minimal 6 karakter.');
    if (mode === 'register' && (!form.name || !form.store)) return setErr('Nama dan nama toko wajib diisi.');
    setBusy(true);
    setTimeout(() => {
      setUser({ name: form.name || form.email.split('@')[0], email: form.email, store: form.store || 'Toko Saya' });
      if (!getApiKey()) setApiKey(generateApiKey());
      go('/dashboard');
    }, 600);
  };

  const field = (id: keyof typeof form, label: string, type = 'text', auto = '') => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[var(--color-text-secondary)]">{label}</label>
      <input id={id} type={type} autoComplete={auto} className="field" value={form[id]} disabled={busy}
        onChange={(e) => setForm({ ...form, [id]: e.target.value })} />
    </div>
  );

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-5 py-8 md:px-12">
        <Logo />
        <motion.div className="my-auto w-full max-w-[420px] py-12" variants={fadeUp} initial="hidden" animate="show">
          <h1 className="font-display text-[clamp(2rem,4vw,2.6rem)] font-bold leading-[1.15]">
            {mode === 'login' ? 'Masuk ke dashboard' : 'Buat akun merchant'}
          </h1>
          <p className="mt-2 text-[var(--color-text-secondary)]">
            {mode === 'login' ? 'Kelola API key, buat QRIS, dan pantau transaksi.' : 'Gratis. API key langsung dibuat setelah daftar.'}
          </p>
          <div role="tablist" className="mt-8 grid grid-cols-2 rounded-full border border-[var(--color-border)] p-1">
            {(['login', 'register'] as const).map((m) => (
              <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => { setMode(m); setErr(''); }}
                className={`min-h-[40px] rounded-full text-sm font-semibold transition-colors ${mode === m ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)]' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'}`}>
                {m === 'login' ? 'Masuk' : 'Daftar'}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="mt-6 flex flex-col gap-4" noValidate>
            {mode === 'register' && field('name', 'Nama lengkap', 'text', 'name')}
            {mode === 'register' && field('store', 'Nama toko / brand', 'text', 'organization')}
            {field('email', 'Email', 'email', 'email')}
            {field('password', 'Password', 'password', mode === 'login' ? 'current-password' : 'new-password')}
            {err && <p role="alert" className="text-sm font-medium text-[var(--color-error)]">⚠ {err}</p>}
            <button type="submit" className="btn btn-primary mt-2 h-12 w-full text-base" disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} {mode === 'login' ? 'Masuk' : 'Daftar & buat API key'}
            </button>
          </form>
          <p className="mt-6 flex gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm text-[var(--color-text-muted)]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-info)]" />
            Base template: autentikasi masih lokal (browser). Sambungkan ke Supabase / Firebase / database kamu sebelum produksi.
          </p>
        </motion.div>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        <img src={heroImg} alt="" className="absolute inset-0 h-full w-full object-cover object-[75%_center]" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, var(--color-bg) 0%, oklch(13.5% 0.03 272 / 0.2) 40%, transparent)' }} />
        <div className="absolute bottom-10 left-10 right-10 max-w-[420px] rounded-2xl border border-[var(--color-border)] bg-[oklch(13.5%_0.03_272/0.8)] p-6 backdrop-blur-md">
          <p className="font-display text-sm font-semibold tracking-[0.16em] text-[var(--color-primary)]">STATUS · PAID</p>
          <p className="mt-2 font-display text-3xl font-bold">Rp25.137</p>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">INV-1029 dibayar via DANA · webhook terkirim 200 OK</p>
        </div>
      </div>
    </div>
  );
}
