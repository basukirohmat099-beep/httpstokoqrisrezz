import { motion } from 'framer-motion';
import { slideIn, staggerContainer, sectionReveal } from '@/lib/motion';
import { CodeTabs } from '@/components/brand/CodeTabs';
import { snippets } from '@/lib/snippets';

const steps = [
  { n: '01', title: 'Daftar & hubungkan QRIS', body: 'Tempel string QRIS statis merchant-mu (dari DANA Bisnis, GoBiz, OrderKuota, bank, dll) ke env QRIS_STATIC_STRING.' },
  { n: '02', title: 'Ambil API key', body: 'Buat API key di dashboard, simpan di server kamu. Semua request dikirim dengan header X-API-Key.' },
  { n: '03', title: 'Buat transaksi', body: 'POST /api/v1/qris/create dengan nominal. Kamu menerima qr_string, qr_image, total unik, dan checkout_url.' },
  { n: '04', title: 'Terima webhook', body: 'Saat dana masuk, status menjadi PAID dan callback_url kamu menerima notifikasi bertanda tangan.' },
];

export default function HowItWorks() {
  return (
    <section id="cara-kerja" className="scroll-mt-24 border-y border-[var(--color-border)] bg-[var(--color-bg-deep)] py-20 md:py-28">
      <div className="mx-auto grid max-w-[1280px] gap-12 px-5 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <p className="eyebrow">Cara kerja</p>
          <h2 className="mt-3 font-display text-[clamp(1.75rem,3.4vw,2.6rem)] font-bold leading-[1.15]">Integrasi dalam empat langkah.</h2>
          <motion.ol className="mt-10 flex flex-col" variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}>
            {steps.map((s, i) => (
              <motion.li key={s.n} variants={slideIn} className="relative flex gap-5 pb-8 last:pb-0">
                {i < steps.length - 1 && <span className="absolute left-[19px] top-11 h-[calc(100%-2.75rem)] w-px bg-[var(--color-border-strong)]" aria-hidden="true" />}
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[var(--color-primary)] font-display text-sm font-bold text-[var(--color-primary)]">
                  {s.n}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold">{s.title}</h3>
                  <p className="mt-1.5 max-w-[48ch] text-[15px] leading-[1.6] text-[var(--color-text-secondary)]">{s.body}</p>
                </div>
              </motion.li>
            ))}
          </motion.ol>
        </div>
        <motion.div className="lg:pt-14" variants={sectionReveal} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}>
          <CodeTabs
            tabs={[
              { id: 'curl', label: 'cURL', code: snippets.curl },
              { id: 'node', label: 'Node.js', code: snippets.node },
              { id: 'php', label: 'PHP', code: snippets.php },
              { id: 'python', label: 'Python', code: snippets.python },
            ]}
          />
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">
            Respons lengkap & kode error ada di <a href="#/docs" className="font-semibold text-[var(--color-primary)] underline-offset-4 hover:underline">dokumentasi API</a>.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
