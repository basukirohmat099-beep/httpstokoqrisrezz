import { motion } from 'framer-motion';
import { sectionReveal } from '@/lib/motion';

const wallets = ['DANA', 'OVO', 'GoPay', 'ShopeePay', 'LinkAja', 'BCA mobile', 'BRImo', "Livin' Mandiri", 'BNI Mobile', 'Jago', 'SeaBank', 'blu', 'OCTO', 'i.saku'];

export default function Wallets() {
  return (
    <motion.section
      className="border-y border-[var(--color-border)] bg-[var(--color-bg-deep)]"
      variants={sectionReveal}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      aria-label="Aplikasi pembayaran yang didukung"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-5 py-8 md:flex-row md:items-center md:gap-10 md:px-8">
        <p className="shrink-0 font-display text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
          Bisa dibayar dengan
        </p>
        <ul className="flex flex-wrap gap-x-2 gap-y-2">
          {wallets.map((w) => (
            <li key={w} className="rounded-md border border-[var(--color-border)] px-3 py-1.5 font-display text-sm font-semibold tracking-wide text-[var(--color-text-secondary)]">
              {w}
            </li>
          ))}
          <li className="px-2 py-1.5 text-sm text-[var(--color-text-muted)]">+ semua aplikasi berlogo QRIS</li>
        </ul>
      </div>
    </motion.section>
  );
}
