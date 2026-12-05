import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export function QrImage({ value, size = 220, className = '', alt = 'Kode QRIS' }: { value: string; size?: number; className?: string; alt?: string }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(value, {
      margin: 1,
      width: size * 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#0b0d1fff', light: '#f4f8ffff' },
    }).then((d) => alive && setSrc(d));
    return () => { alive = false; };
  }, [value, size]);
  if (!src) return <div className={`animate-pulse rounded-lg bg-[var(--color-surface-2)] ${className}`} style={{ width: size, height: size }} aria-label="Memuat QR" />;
  return <img src={src} width={size} height={size} alt={alt} className={`rounded-lg ${className}`} />;
}
