import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { sectionReveal } from '@/lib/motion';

export default function CTA() {
  return (
    <motion.section className="px-5 pb-20 md:px-8 md:pb-28" variants={sectionReveal} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}>
      <div
        className="clip-corner scanlines relative mx-auto flex max-w-[1280px] flex-col gap-8 overflow-hidden p-8 md:flex-row md:items-center md:justify-between md:p-14"
        style={{ background: 'linear-gradient(115deg, var(--color-accent-container) 0%, var(--color-surface-2) 55%, var(--color-primary-container) 100%)' }}
      >
        <div className="relative max-w-[640px]">
          <h2 className="font-display text-[clamp(1.75rem,3.6vw,2.75rem)] font-bold leading-[1.12]">
            Terima pembayaran QRIS pertamamu <span className="neon-text-magenta">malam ini</span>.
          </h2>
          <p className="mt-3 text-lg text-[var(--color-text-secondary)]">Buat akun, salin API key, dan kirim request pertama dalam lima menit.</p>
        </div>
        <a href="#/login" className="btn btn-primary relative h-12 shrink-0 px-7 text-base">
          Buat akun gratis <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </motion.section>
  );
}
