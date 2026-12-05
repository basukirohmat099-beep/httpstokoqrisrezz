import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cardReveal, staggerContainer } from '@/lib/motion';

const tiers = [
  {
    name: 'Starter', price: 'Gratis', unit: '', fee: '0,7% / transaksi', desc: 'Untuk toko kecil & bot yang baru mulai.',
    items: ['1 API key', 'QRIS dinamis + kode unik', 'Halaman checkout', 'Webhook dasar'], cta: 'Mulai gratis', featured: false,
  },
  {
    name: 'Pro', price: 'Rp49rb', unit: '/bulan', fee: '0,5% / transaksi', desc: 'Untuk toko topup, PPOB, dan SaaS yang ramai.',
    items: ['5 API key', 'Webhook dengan retry', 'Riwayat transaksi 90 hari', 'Custom domain checkout', 'Prioritas dukungan WhatsApp'], cta: 'Pilih Pro', featured: true,
  },
  {
    name: 'Business', price: 'Custom', unit: '', fee: 'Nego volume', desc: 'Untuk volume tinggi & multi-merchant.',
    items: ['API key tanpa batas', 'Multi QRIS / multi toko', 'SLA & onboarding', 'Laporan rekonsiliasi'], cta: 'Hubungi kami', featured: false,
  },
];

export default function Pricing() {
  return (
    <section id="harga" className="scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="max-w-[640px]">
          <p className="eyebrow">Harga</p>
          <h2 className="mt-3 font-display text-[clamp(1.75rem,3.4vw,2.6rem)] font-bold leading-[1.15]">Bayar sesuai transaksi. Tanpa biaya setup.</h2>
          <p className="mt-3 text-[var(--color-text-secondary)]">Harga di bawah adalah contoh dan bisa kamu ubah di <span className="mono text-[var(--color-text-primary)]">src/sections/Pricing.tsx</span>.</p>
        </div>
        <motion.div className="mt-12 grid gap-4 lg:grid-cols-3" variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}>
          {tiers.map((t) => (
            <motion.article
              key={t.name}
              variants={cardReveal}
              className={`relative flex flex-col gap-6 rounded-2xl border p-7 ${
                t.featured ? 'border-[var(--color-accent)] bg-[var(--color-surface-2)]' : 'border-[var(--color-border)] bg-[var(--color-surface)]'
              }`}
              style={t.featured ? { boxShadow: 'var(--glow-magenta)' } : undefined}
            >
              {t.featured && (
                <span className="absolute -top-3 left-7 rounded-md bg-[var(--color-accent)] px-2.5 py-1 font-display text-xs font-bold tracking-[0.14em] text-[var(--color-text-primary)]">
                  PALING POPULER
                </span>
              )}
              <div>
                <h3 className="font-display text-xl font-semibold">{t.name}</h3>
                <p className="mt-1 text-[15px] text-[var(--color-text-secondary)]">{t.desc}</p>
              </div>
              <div>
                <p className="font-display text-[2.5rem] font-bold leading-none">
                  {t.price}<span className="text-base font-medium text-[var(--color-text-muted)]">{t.unit}</span>
                </p>
                <p className="mt-2 font-semibold text-[var(--color-volt)]">{t.fee}</p>
              </div>
              <ul className="flex flex-1 flex-col gap-2.5">
                {t.items.map((it) => (
                  <li key={it} className="flex items-start gap-2.5 text-[15px] text-[var(--color-text-secondary)]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" /> {it}
                  </li>
                ))}
              </ul>
              <a href="#/login" className={`btn ${t.featured ? 'btn-accent' : 'btn-ghost'} w-full`}>{t.cta}</a>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
