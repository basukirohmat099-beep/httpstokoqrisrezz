// GET /api/v1/qris/status?id=RZQ-xxx — cek status transaksi
import { preflight, send, requireApiKey } from "../../_lib/http.js";
import { loadTrx, publicTrx } from "../../_lib/trx.js";

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  if (req.method !== "GET") return send(res, 405, { status: false, message: "Method not allowed" });
  const auth = requireApiKey(req, res);
  if (!auth) return;
  const id = String(req.query.id || req.query.trx_id || "");
  const trx = id ? await loadTrx(id) : null;
  if (!trx || trx.keyId !== auth.keyId) return send(res, 404, { status: false, code: "NOT_FOUND", message: "Transaksi tidak ditemukan" });
  return send(res, 200, { status: true, data: publicTrx(trx) });
}
