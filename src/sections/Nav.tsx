import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { scrollToSection } from '@/lib/nav';

const links = [
  { label: 'Fitur', id: 'fitur' },
  { label: 'Cara Kerja', id: 'cara-kerja' },
  { label: 'Harga', id: 'harga' },
  { label: 'FAQ', id: 'faq' },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const linkCls =
    'rounded-md px-3 py-2 text-[15px] font-medium text-[var(--color-text-secondary)] transition-colors duration-150 hover:text-[var(--color-primary)] active:opacity-80';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-200 ${
        scrolled ? 'border-b border-[var(--color-border)] bg-[oklch(13.5%_0.03_272/0.78)] backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-5 md:px-8" aria-label="Navigasi utama">
        <Logo />
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <button key={l.id} type="button" className={linkCls} onClick={() => scrollToSection(l.id)}>
              {l.label}
            </button>
          ))}
          <a href="#/docs" className={linkCls}>Dokumentasi</a>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <a href="#/login" className="rounded-md px-3 py-2 text-[15px] font-medium text-[var(--color-text-primary)] hover:text-[var(--color-primary)]">Masuk</a>
          <a href="#/dashboard" className="btn btn-primary">Dashboard</a>
        </div>
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-primary)] md:hidden"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>
      {open && (
        <div className="border-t border-[var(--color-border)] bg-[var(--color-bg)] px-5 pb-6 pt-3 md:hidden">
          <div className="flex flex-col">
            {links.map((l) => (
              <button key={l.id} type="button" className={`${linkCls} text-left`} onClick={() => { setOpen(false); scrollToSection(l.id); }}>
                {l.label}
              </button>
            ))}
            <a href="#/docs" className={linkCls} onClick={() => setOpen(false)}>Dokumentasi</a>
            <a href="#/login" className={linkCls} onClick={() => setOpen(false)}>Masuk</a>
            <a href="#/dashboard" className="btn btn-primary mt-3" onClick={() => setOpen(false)}>Dashboard</a>
          </div>
        </div>
      )}
    </header>
  );
}
