// POST /api/v1/callback/payment — dipanggil oleh pengecek mutasi / provider kamu saat dana masuk.
// Header: X-Callback-Secret: <CALLBACK_SECRET>
// Body  : { "id": "RZQ-..." }  ATAU  { "amount": 15123 }  (cocokkan berdasarkan nominal unik)
import { preflight, send, readBody, sign } from "../../_lib/http.js";
import { loadTrx, saveTrx, publicTrx } from "../../_lib/trx.js";
import { getJSON, del } from "../../_lib/store.js";
import { loadKeys } from "../../_lib/http.js";
import crypto from "node:crypto";

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  if (req.method !== "POST") return send(res, 405, { status: false, message: "Method not allowed" });
  const secret = process.env.CALLBACK_SECRET;
  if (!secret || req.headers["x-callback-secret"] !== secret) return send(res, 401, { status: false, message: "Unauthorized" });

  const body = await readBody(req);
  let id = body.id ? String(body.id) : null;
  if (!id && body.amount) id = await getJSON(`rezz:amount:${Math.round(Number(body.amount))}`);
  const trx = id ? await loadTrx(id) : null;
  if (!trx) return send(res, 404, { status: false, message: "Transaksi tidak ditemukan" });
  if (trx.status === "PAID") return send(res, 200, { status: true, message: "Sudah dibayar", data: publicTrx(trx) });
  if (trx.status !== "PENDING") return send(res, 409, { status: false, message: `Status transaksi ${trx.status}` });

  trx.status = "PAID";
  trx.paid_at = new Date().toISOString();
  await saveTrx(trx);
  if (trx.unique_code) await del(`rezz:amount:${trx.total}`);

  // forward webhook ke merchant (signed with merchant API key)
  let webhook = null;
  if (trx.callback_url) {
    const merchantKey = [...loadKeys().keys()].find(
      (k) => crypto.createHash("sha256").update(k).digest("hex").slice(0, 16) === trx.keyId
    );
    const payload = JSON.stringify({ event: "payment.paid", data: publicTrx(trx) });
    try {
      const r = await fetch(trx.callback_url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Rezz-Signature": sign(payload, merchantKey || "") },
        body: payload,
      });
      webhook = { delivered: r.ok, status: r.status };
    } catch (e) {
      webhook = { delivered: false, error: String(e.message || e) };
    }
  }
  return send(res, 200, { status: true, message: "Pembayaran dikonfirmasi", data: publicTrx(trx), webhook });
}
