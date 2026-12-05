// REZZQRIS client — talks to the Vercel serverless API (/api/*) when available,
// otherwise falls back to a local DEMO engine (localStorage) so the UI works offline / on file://.
import QRCode from 'qrcode';
import { demoStaticQris, readMerchant, toDynamicQris } from './qris';

export type TrxStatus = 'PENDING' | 'PAID' | 'EXPIRED' | 'CANCELLED';
export interface Trx {
  id: string;
  ref_id: string | null;
  merchant_name: string;
  amount: number;
  unique_code: number;
  total: number;
  fee: number;
  net: number;
  status: TrxStatus;
  qr_string: string;
  qr_image?: string;
  checkout_url: string;
  callback_url?: string | null;
  demo: boolean;
  created_at: string;
  expired_at: string;
  paid_at: string | null;
}

export const FEE_PERCENT = 0.7;
const LS_TRX = 'rezz:trx';
const LS_KEY = 'rezz:apikey';
const LS_USER = 'rezz:user';

export const rupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

/* ---------------- live API detection ---------------- */
let liveCache: Promise<boolean> | null = null;
export function isLive(): Promise<boolean> {
  if (liveCache) return liveCache;
  liveCache = (async () => {
    if (!location.protocol.startsWith('http')) return false;
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 2500);
      const r = await fetch('/api/health', { signal: ctl.signal });
      clearTimeout(t);
      if (!r.ok) return false;
      const j = await r.json();
      return j?.service === 'REZZQRIS';
    } catch {
      return false;
    }
  })();
  return liveCache;
}

/* ---------------- local persistence ---------------- */
export function listTrx(): Trx[] {
  try {
    const all = JSON.parse(localStorage.getItem(LS_TRX) || '[]') as Trx[];
    return all.map(expireIfNeeded);
  } catch {
    return [];
  }
}
function saveAll(list: Trx[]) {
  localStorage.setItem(LS_TRX, JSON.stringify(list.slice(0, 100)));
}
function upsert(t: Trx) {
  const list = listTrx().filter((x) => x.id !== t.id);
  const { qr_image, ...rest } = t; // don't persist base64 images
  void qr_image;
  saveAll([rest as Trx, ...list]);
}
function expireIfNeeded(t: Trx): Trx {
  if (t.status === 'PENDING' && Date.parse(t.expired_at) < Date.now()) return { ...t, status: 'EXPIRED' };
  return t;
}
export function clearTrx() { localStorage.removeItem(LS_TRX); }

export const getApiKey = () => localStorage.getItem(LS_KEY) || '';
export const setApiKey = (k: string) => localStorage.setItem(LS_KEY, k);
export function generateApiKey() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return 'rzq_live_' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export interface User { name: string; email: string; store: string }
export const getUser = (): User | null => {
  try { return JSON.parse(localStorage.getItem(LS_USER) || 'null'); } catch { return null; }
};
export const setUser = (u: User | null) => (u ? localStorage.setItem(LS_USER, JSON.stringify(u)) : localStorage.removeItem(LS_USER));

export const qrDataUrl = (s: string) => QRCode.toDataURL(s, { margin: 2, width: 512, errorCorrectionLevel: 'M' });

const checkoutUrl = (id: string) => `${location.href.split('#')[0]}#/pay/${id}`;

/* ---------------- operations ---------------- */
export async function createQris(input: { amount: number; ref_id?: string; callback_url?: string; expired_minutes?: number }): Promise<Trx> {
  if (await isLive()) {
    const r = await fetch('/api/v1/qris/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': getApiKey() },
      body: JSON.stringify(input),
    });
    const j = await r.json();
    if (!r.ok || !j.status) throw new Error(j.message || `HTTP ${r.status}`);
    const t = j.data as Trx;
    upsert(t);
    return t;
  }
  // DEMO engine
  if (!input.amount || input.amount < 1000) throw new Error('Nominal minimal Rp1.000');
  if (input.amount > 10_000_000) throw new Error('Nominal maksimal Rp10.000.000');
  const used = new Set(listTrx().filter((t) => t.status === 'PENDING').map((t) => t.total));
  let unique = 0;
  let total = input.amount;
  do { unique = 1 + Math.floor(Math.random() * 999); total = input.amount + unique; } while (used.has(total));
  const stat = demoStaticQris();
  const qr_string = toDynamicQris(stat, total);
  const fee = Math.ceil((total * FEE_PERCENT) / 100);
  const id = 'RZQ-' + Date.now().toString(36).toUpperCase() + Math.random().toString(16).slice(2, 10).toUpperCase();
  const now = Date.now();
  const t: Trx = {
    id, ref_id: input.ref_id || null, merchant_name: readMerchant(stat).name, amount: input.amount, unique_code: unique,
    total, fee, net: total - fee, status: 'PENDING', qr_string, checkout_url: checkoutUrl(id), callback_url: input.callback_url || null,
    demo: true, created_at: new Date(now).toISOString(), expired_at: new Date(now + (input.expired_minutes || 15) * 60000).toISOString(), paid_at: null,
  };
  upsert(t);
  return { ...t, qr_image: await qrDataUrl(qr_string) };
}

/** Public checkout lookup (no API key) */
export async function getCheckout(id: string): Promise<Trx | null> {
  if (await isLive()) {
    try {
      const r = await fetch(`/api/v1/pay?id=${encodeURIComponent(id)}`);
      if (r.ok) {
        const j = await r.json();
        return j.data as Trx;
      }
    } catch { /* fall through to local */ }
  }
  const t = listTrx().find((x) => x.id === id);
  if (!t) return null;
  return t.status === 'PENDING' ? { ...t, qr_image: await qrDataUrl(t.qr_string) } : t;
}

/** Refresh one transaction status with the merchant API key */
export async function refreshStatus(id: string): Promise<Trx | null> {
  if (await isLive()) {
    const r = await fetch(`/api/v1/qris/status?id=${encodeURIComponent(id)}`, { headers: { 'X-API-Key': getApiKey() } });
    if (!r.ok) return null;
    const t = (await r.json()).data as Trx;
    upsert(t);
    return t;
  }
  return listTrx().find((x) => x.id === id) || null;
}

export async function cancelTrx(id: string): Promise<void> {
  if (await isLive()) {
    const r = await fetch('/api/v1/qris/cancel', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-API-Key': getApiKey() }, body: JSON.stringify({ id }),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.message);
    upsert(j.data);
    return;
  }
  const t = listTrx().find((x) => x.id === id);
  if (t && t.status === 'PENDING') upsert({ ...t, status: 'CANCELLED' });
}

/** DEMO only — mark as paid (in production the webhook /api/v1/callback/payment does this) */
export function simulatePaid(id: string) {
  const t = listTrx().find((x) => x.id === id);
  if (t && t.status === 'PENDING') upsert({ ...t, status: 'PAID', paid_at: new Date().toISOString() });
}
