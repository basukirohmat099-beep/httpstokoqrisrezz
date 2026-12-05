// POST /api/v1/qris/create  — buat transaksi QRIS dinamis
import { preflight, send, readBody, requireApiKey, newId, baseUrl } from "../../_lib/http.js";
import { toDynamicQris, readMerchant } from "../../_lib/qris.js";
import { reserveAmount } from "../../_lib/store.js";
import { merchantQris, saveTrx, qrImage, publicTrx, FEE_PERCENT, MIN_AMOUNT, MAX_AMOUNT } from "../../_lib/trx.js";

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  if (req.method !== "POST") return send(res, 405, { status: false, message: "Method not allowed" });
  const auth = requireApiKey(req, res);
  if (!auth) return;

  const body = await readBody(req);
  const amount = Math.round(Number(body.amount));
  if (!Number.isFinite(amount) || amount < MIN_AMOUNT || amount > MAX_AMOUNT) {
    return send(res, 422, { status: false, code: "INVALID_AMOUNT", message: `amount harus antara ${MIN_AMOUNT} - ${MAX_AMOUNT}` });
  }
  const expMin = Math.min(Math.max(parseInt(body.expired_minutes ?? 15, 10) || 15, 1), 60);
  const useUnique = body.unique_code !== false;
  const id = newId("RZQ");
  const ttl = expMin * 60;

  // pick a unique code so each pending payment has a distinct nominal
  let unique = 0;
  let total = amount;
  if (useUnique) {
    let ok = false;
    for (let i = 0; i < 25 && !ok; i++) {
      unique = 1 + Math.floor(Math.random() * 999);
      total = amount + unique;
      ok = await reserveAmount(total, id, ttl);
    }
    if (!ok) return send(res, 503, { status: false, code: "BUSY", message: "Terlalu banyak transaksi pending, coba lagi" });
  }

  const { qris, demo } = merchantQris();
  const qr_string = toDynamicQris(qris, total);
  const fee = Math.ceil((total * FEE_PERCENT) / 100);
  const now = new Date();
  const trx = {
    id,
    ref_id: body.ref_id ? String(body.ref_id).slice(0, 64) : null,
    merchant: auth.merchant,
    merchant_name: readMerchant(qris).name,
    keyId: auth.keyId,
    amount,
    unique_code: unique,
    total,
    fee,
    net: total - fee,
    status: "PENDING",
    qr_string,
    callback_url: body.callback_url ? String(body.callback_url) : null,
    checkout_url: `${baseUrl(req)}/#/pay/${id}`,
    demo,
    created_at: now.toISOString(),
    expired_at: new Date(now.getTime() + ttl * 1000).toISOString(),
    paid_at: null,
  };
  await saveTrx(trx);
  const qr_image = await qrImage(qr_string);
  return send(res, 201, { status: true, message: "QRIS berhasil dibuat", data: { ...publicTrx(trx), qr_image } });
}
