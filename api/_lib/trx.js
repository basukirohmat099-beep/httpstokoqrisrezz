// REZZQRIS — transaction helpers
import QRCode from "qrcode";
import { getJSON, setJSON } from "./store.js";
import { demoStaticQris, isValidQris } from "./qris.js";

export const FEE_PERCENT = Number(process.env.FEE_PERCENT ?? 0.7);
export const MIN_AMOUNT = Number(process.env.MIN_AMOUNT ?? 1000);
export const MAX_AMOUNT = Number(process.env.MAX_AMOUNT ?? 10000000);

export function merchantQris() {
  const s = (process.env.QRIS_STATIC_STRING || "").trim();
  if (s && isValidQris(s)) return { qris: s, demo: false };
  return { qris: demoStaticQris(), demo: true };
}

export const trxKey = (id) => `rezz:trx:${id}`;

export async function loadTrx(id) {
  const t = await getJSON(trxKey(id));
  if (!t) return null;
  if (t.status === "PENDING" && Date.parse(t.expired_at) < Date.now()) {
    t.status = "EXPIRED";
    await saveTrx(t);
  }
  return t;
}

export async function saveTrx(t) {
  // keep records 7 days
  return setJSON(trxKey(t.id), t, 60 * 60 * 24 * 7);
}

export async function qrImage(qrString) {
  return QRCode.toDataURL(qrString, { errorCorrectionLevel: "M", margin: 2, width: 512 });
}

/** Public shape returned to merchants */
export function publicTrx(t) {
  const { keyId, merchant_key, ...rest } = t;
  return rest;
}
