// GET /api/health
import { preflight, send } from "./_lib/http.js";
import { storeMode } from "./_lib/store.js";
import { merchantQris } from "./_lib/trx.js";

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  return send(res, 200, { status: true, service: "REZZQRIS", version: "1.0.0", store: storeMode, qris_configured: !merchantQris().demo, time: new Date().toISOString() });
}
