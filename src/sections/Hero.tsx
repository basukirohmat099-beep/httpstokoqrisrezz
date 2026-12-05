import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, BookOpen, ShieldCheck } from 'lucide-react';
import heroImg from '@/assets/heroImage';
import { heroWord, staggerContainer, fadeUp } from '@/lib/motion';

const line1 = ['Satu', 'QRIS.'];
const line2 = ['Semua', 'pembayaran.'];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, 1.12]);

  return (
    <section ref={ref} className="relative isolate flex min-h-[92vh] items-end overflow-hidden pb-20 pt-32 md:items-center md:pb-24">
      <motion.img
        src={heroImg}
        alt="Pembeli membayar dengan QRIS di warung kaki lima bercahaya neon saat malam hujan"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[70%_center]"
        style={{ y, scale }}
      />
      {/* scrim: strong on the left for text contrast */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            'linear-gradient(90deg, oklch(10% 0.03 272 / 0.96) 0%, oklch(10% 0.03 272 / 0.82) 38%, oklch(10% 0.03 272 / 0.25) 70%, oklch(10% 0.03 272 / 0.1) 100%), linear-gradient(0deg, var(--color-bg) 0%, transparent 30%)',
        }}
      />
      <div className="absolute inset-0 -z-10 bg-[oklch(10%_0.03_272/0.62)] md:hidden" aria-hidden="true" />
      <div className="grid-bg pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(90deg,black,transparent_60%)]" />

      <div className="mx-auto w-full max-w-[1280px] px-5 md:px-8">
        <motion.div className="max-w-[640px]" variants={staggerContainer} initial="hidden" animate="show">
          <motion.p variants={fadeUp} className="eyebrow flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--color-volt)] animate-blink" aria-hidden="true" />
            QRIS Payment Gateway · All Payment
          </motion.p>

          <h1 className="mt-5 font-display text-[clamp(3rem,6.4vw,5.25rem)] font-bold leading-[1.02] tracking-[-0.01em]">
            <span className="block">
              {line1.map((w) => (
                <motion.span key={w} variants={heroWord} className="mr-[0.25em] inline-block">{w}</motion.span>
              ))}
            </span>
            <span className="block">
              {line2.map((w, i) => (
                <motion.span key={w} variants={heroWord} className={`mr-[0.25em] inline-block ${i === 1 ? 'neon-text-cyan' : ''}`}>{w}</motion.span>
              ))}
            </span>
          </h1>

          <motion.p variants={fadeUp} className="mt-6 max-w-[56ch] text-lg leading-[1.6] text-[var(--color-text-secondary)]">
            REZZQRIS mengubah QRIS statis tokomu menjadi QRIS dinamis dengan nominal unik, cek status otomatis, dan webhook
            ke sistemmu — cukup dengan satu <span className="mono text-[var(--color-volt)]">API&nbsp;KEY</span>.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#/login" className="btn btn-primary h-12 px-6 text-base">
              Dapatkan API Key <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="#/docs" className="btn btn-ghost h-12 px-6 text-base">
              <BookOpen className="h-4 w-4" aria-hidden="true" /> Lihat Dokumentasi
            </a>
          </motion.div>

          <motion.p variants={fadeUp} className="mt-8 flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
            <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
            Standar QRIS Bank Indonesia · Webhook bertanda tangan HMAC-SHA256
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
