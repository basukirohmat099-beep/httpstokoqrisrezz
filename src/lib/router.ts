import { useEffect, useState } from 'react';

/** Tiny hash router — works on Vercel, static hosting and file:// previews. */
export function useHashRoute() {
  const get = () => (window.location.hash.replace(/^#/, '') || '/').split('?')[0];
  const [path, setPath] = useState(get);
  useEffect(() => {
    const on = () => { setPath(get()); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return path;
}

export const go = (to: string) => { window.location.hash = to; };
