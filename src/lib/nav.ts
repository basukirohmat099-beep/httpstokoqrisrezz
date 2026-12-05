import { go } from './router';

/** Scroll to a landing-page section; navigates home first if needed. */
export function scrollToSection(id: string) {
  const run = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const path = window.location.hash.replace(/^#/, '') || '/';
  if (path !== '/') {
    go('/');
    setTimeout(run, 120);
  } else run();
}
