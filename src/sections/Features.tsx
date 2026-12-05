import { motion } from 'framer-motion';
import { Hash, Webhook, KeyRound, MonitorSmartphone, Rocket, ArrowRight } from 'lucide-react';
import { cardReveal, staggerContainer } from '@/lib/motion';
import { QrImage } from '@/components/brand/QrImage';
import { demoStaticQris, toDynamicQris } from '@/lib/qris';

const staticQ = demoStaticQris();
const dynQ = toDynamicQris(staticQ, 150123);

const small = [
  { Icon: Hash, title: 'Kode unik anti-bentrok', body: 'Setiap transaksi pending mendapat nominal unik (+1 s/d 999) sehingga mutasi masuk bisa dicocokkan otomatis tanpa salah order.' },
  { Icon: Webhook, title: 'Webhook real-time', body: 'Begitu dana masuk, sistemmu menerima POST berisi detail transaksi, ditandatangani HMAC-SHA256 dengan API key kamu.' },
  { Icon: KeyRound, title: 'REST API + API Key', body: 'Header X-API-Key, respons JSON konsisten. Integrasi ke bot WhatsApp, Telegram, toko topup, atau web apa pun.' },
  { Icon: MonitorSmartphone, title: 'Halaman checkout siap pakai', body: 'Bagikan checkout_url ke pembeli: QR, hitung mundur, dan status terbayar diperbarui otomatis.' },
  { Icon: Rocket, title: 'Deploy ke Vercel', body: 'Frontend statis + fungsi serverless /api. Push ke GitHub, import di Vercel, isi env — langsung jalan.' },
];

export default function Features() {
  return (
    <section id="fitur" className="relative scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="grid gap-6 md:grid-cols-[1fr_1.2fr] md:items-end">
          <div>
            <p className="eyebrow">Fitur inti</p>
            <h2 className="mt-3 font-display text-[clamp(1.75rem,3.4vw,2.6rem)] font-bold leading-[1.15]">
              Semua yang dibutuhkan untuk terima QRIS secara otomatis.
            </h2>
          </div>
          <p className="max-w-[60ch] text-[var(--color-text-secondary)] md:justify-self-end">
            Kamu tetap memakai QRIS merchant milikmu sendiri — REZZQRIS mengurus nominal, status, dan notifikasi. Dana masuk
            langsung ke rekening/e-wallet merchant kamu.
          </p>
        </div>

        <motion.div
          className="mt-12 grid gap-4 md:grid-cols-6"
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
        >
          {/* Hero feature — identity card with large radius */}
          <motion.article
            variants={cardReveal}
            className="relative overflow-hidden rounded-[2rem] border border-[var(--color-border)] p-7 md:col-span-6 md:p-10 lg:col-span-4 lg:row-span-2"
            style={{ background: 'radial-gradient(120% 90% at 100% 0%, oklch(30% 0.12 355 / 0.55), transparent 55%), radial-gradient(90% 80% at 0% 100%, oklch(32% 0.1 205 / 0.6), transparent 60%), var(--color-surface)' }}
          >
            <div className="grid-bg pointer-events-none absolute inset-0 opacity-50" />
            <div className="relative">
              <p className="font-display text-sm font-semibold tracking-[0.18em] text-[var(--color-primary)]">01 · QRIS DINAMIS</p>
              <h3 className="mt-3 max-w-[22ch] font-display text-[clamp(1.5rem,2.6vw,2rem)] font-bold leading-[1.2]">
                QRIS statis masuk, QRIS bernominal keluar.
              </h3>
              <p className="mt-3 max-w-[52ch] text-[var(--color-text-secondary)]">
                Engine kami menyisipkan tag nominal (54), mengubah tipe ke dinamis (010212), lalu menghitung ulang CRC16 — pembeli
                tinggal scan tanpa mengetik jumlah.
              </p>
              <div className="mt-8 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
                <figure className="flex flex-col items-center gap-2">
                  <div className="rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-deep)] p-3 opacity-80">
                    <QrImage value={staticQ} size={132} alt="Contoh QRIS statis" />
                  </div>
                  <figcaption className="text-xs text-[var(--color-text-muted)]">QRIS statis · tanpa nominal</figcaption>
                </figure>
                <ArrowRight className="h-7 w-7 rotate-90 text-[var(--color-accent)] sm:rotate-0" aria-hidden="true" />
                <figure className="flex flex-col items-center gap-2">
                  <div className="rounded-xl border border-[var(--color-primary)] bg-[var(--color-bg-deep)] p-3" style={{ boxShadow: 'var(--glow-cyan)' }}>
                    <QrImage value={dynQ} size={168} alt="Contoh QRIS dinamis bernominal Rp150.123" />
                  </div>
                  <figcaption className="text-xs text-[var(--color-text-secondary)]">
                    QRIS dinamis · <span className="font-semibold text-[var(--color-volt)]">Rp150.123</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </motion.article>

          {small.map(({ Icon, title, body }, i) => (
            <motion.article
              key={title}
              variants={cardReveal}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.18 }}
              className={`group panel flex flex-col gap-3 p-6 transition-[border-color,box-shadow] duration-200 hover:border-[var(--color-primary)] ${
                i < 2 ? 'md:col-span-3 lg:col-span-2' : 'md:col-span-2'
              }`}
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border-strong)] text-[var(--color-primary)] transition-colors group-hover:border-[var(--color-primary)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-xl font-semibold leading-[1.3]">{title}</h3>
              <p className="text-[15px] leading-[1.6] text-[var(--color-text-secondary)]">{body}</p>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
