// POST /api/v1/qris/cancel {id} — batalkan transaksi pending
import { preflight, send, readBody, requireApiKey } from "../../_lib/http.js";
import { loadTrx, saveTrx, publicTrx } from "../../_lib/trx.js";
import { del } from "../../_lib/store.js";

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  if (req.method !== "POST") return send(res, 405, { status: false, message: "Method not allowed" });
  const auth = requireApiKey(req, res);
  if (!auth) return;
  const { id } = await readBody(req);
  const trx = id ? await loadTrx(String(id)) : null;
  if (!trx || trx.keyId !== auth.keyId) return send(res, 404, { status: false, code: "NOT_FOUND", message: "Transaksi tidak ditemukan" });
  if (trx.status !== "PENDING") return send(res, 409, { status: false, code: "NOT_PENDING", message: `Status transaksi ${trx.status}` });
  trx.status = "CANCELLED";
  await saveTrx(trx);
  if (trx.unique_code) await del(`rezz:amount:${trx.total}`);
  return send(res, 200, { status: true, message: "Transaksi dibatalkan", data: publicTrx(trx) });
}
