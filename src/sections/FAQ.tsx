import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { fadeUp } from '@/lib/motion';

const faqs = [
  { q: 'Apakah dana masuk ke rekening REZZQRIS?', a: 'Tidak. QR yang dibuat berasal dari QRIS merchant milikmu sendiri, jadi dana langsung masuk ke akun merchant (e-wallet/bank) kamu. REZZQRIS hanya mengatur nominal, status, dan notifikasi.' },
  { q: 'Aplikasi apa saja yang bisa membayar?', a: 'Semua aplikasi yang mendukung QRIS: DANA, OVO, GoPay, ShopeePay, LinkAja, serta mobile banking seperti BCA, BRI, Mandiri, BNI, Jago, SeaBank, dan lainnya.' },
  { q: 'Bagaimana status pembayaran terdeteksi?', a: 'Tiap transaksi punya nominal unik. Pengecek mutasi milikmu (atau integrasi provider) memanggil endpoint /api/v1/callback/payment dengan nominal atau ID transaksi, lalu REZZQRIS menandai PAID dan meneruskan webhook ke callback_url kamu.' },
  { q: 'Apakah API key saya aman?', a: 'API key hanya disimpan di environment variable server (REZZQRIS_API_KEYS) dan dibandingkan dengan timing-safe compare. Jangan pernah menaruh API key di kode frontend atau aplikasi publik.' },
  { q: 'Berapa lama QRIS berlaku?', a: 'Default 15 menit, bisa diatur 1–60 menit lewat parameter expired_minutes. Setelah lewat, status otomatis menjadi EXPIRED dan nominal unik dilepas kembali.' },
  { q: 'Bisa di-deploy di Vercel gratis?', a: 'Bisa. Frontend dibangun dengan Vite, endpoint API berjalan sebagai Vercel Serverless Functions di folder /api. Tambahkan Upstash Redis (gratis) agar data transaksi tersimpan permanen.' },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="scroll-mt-24 pb-20 md:pb-28">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <p className="eyebrow">FAQ</p>
          <h2 className="mt-3 font-display text-[clamp(1.75rem,3.4vw,2.6rem)] font-bold leading-[1.15]">Pertanyaan yang sering muncul.</h2>
          <p className="mt-3 max-w-[40ch] text-[var(--color-text-secondary)]">Masih bingung? Baca dokumentasi atau hubungi tim REZZQRIS lewat WhatsApp.</p>
        </motion.div>
        <div className="w-full border-t border-[var(--color-border)]">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="border-b border-[var(--color-border)]">
                <h3>
                  <button
                    type="button"
                    id={`faq-q${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex min-h-[60px] w-full items-center justify-between gap-4 py-4 text-left font-display text-lg font-semibold transition-colors hover:text-[var(--color-primary)]"
                  >
                    {f.q}
                    <ChevronDown className={`h-5 w-5 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[var(--color-primary)]' : ''}`} aria-hidden="true" />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-a${i}`}
                      role="region"
                      aria-labelledby={`faq-q${i}`}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <p className="max-w-[62ch] pb-5 text-base leading-[1.6] text-[var(--color-text-secondary)]">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
