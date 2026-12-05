// GET /api/v1/pay?id=RZQ-xxx — data publik untuk halaman checkout (tanpa API key)
import { preflight, send } from "../_lib/http.js";
import { loadTrx, qrImage } from "../_lib/trx.js";

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  const id = String(req.query.id || "");
  const t = id ? await loadTrx(id) : null;
  if (!t) return send(res, 404, { status: false, message: "Transaksi tidak ditemukan" });
  const data = {
    id: t.id, merchant_name: t.merchant_name, amount: t.amount, unique_code: t.unique_code, total: t.total,
    status: t.status, qr_string: t.qr_string, expired_at: t.expired_at, paid_at: t.paid_at, demo: t.demo,
  };
  if (t.status === "PENDING") data.qr_image = await qrImage(t.qr_string);
  return send(res, 200, { status: true, data });
}
