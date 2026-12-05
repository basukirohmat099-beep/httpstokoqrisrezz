import { Logo } from '@/components/brand/Logo';

const cols = [
  { title: 'Produk', links: [['Dashboard', '#/dashboard'], ['Dokumentasi API', '#/docs'], ['Masuk', '#/login']] },
  { title: 'Developer', links: [['Buat QRIS', '#/docs'], ['Webhook', '#/docs'], ['Deploy Vercel', '#/docs']] },
  { title: 'Kontak', links: [['WhatsApp', 'https://wa.me/6280000000000'], ['Email', 'mailto:support@rezzqris.id']] },
];

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg-deep)]">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)] md:px-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-[36ch] text-sm leading-[1.6] text-[var(--color-text-muted)]">
            Payment gateway QRIS all payment untuk toko online, bot, dan aplikasi — integrasi dengan API key.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-text-secondary)]">{c.title}</h3>
            <ul className="mt-4 flex flex-col gap-1">
              {c.links.map(([l, h]) => (
                <li key={l}>
                  <a href={h} className="inline-block py-1.5 text-[15px] text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]">{l}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--color-border)]">
        <p className="mx-auto max-w-[1280px] px-5 py-5 text-sm text-[var(--color-text-muted)] md:px-8">
          © {new Date().getFullYear()} REZZQRIS — Reza QRISS Official. QRIS adalah standar milik Bank Indonesia & ASPI.
        </p>
      </div>
    </footer>
  );
}
