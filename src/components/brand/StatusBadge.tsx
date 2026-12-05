import { CheckCircle2, Clock3, XCircle, TimerOff } from 'lucide-react';
import type { TrxStatus } from '@/lib/api';

const map: Record<TrxStatus, { label: string; color: string; Icon: typeof Clock3 }> = {
  PENDING: { label: 'Menunggu', color: 'var(--color-warning)', Icon: Clock3 },
  PAID: { label: 'Dibayar', color: 'var(--color-success)', Icon: CheckCircle2 },
  EXPIRED: { label: 'Kedaluwarsa', color: 'var(--color-text-muted)', Icon: TimerOff },
  CANCELLED: { label: 'Dibatalkan', color: 'var(--color-error)', Icon: XCircle },
};

export function StatusBadge({ status }: { status: TrxStatus }) {
  const { label, color, Icon } = map[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold"
      style={{ color, borderColor: `color-mix(in oklch, ${color} 45%, transparent)`, background: `color-mix(in oklch, ${color} 12%, transparent)` }}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
