// GET /api/v1/merchant/info — info merchant & konfigurasi gateway
import { preflight, send, requireApiKey } from "../../_lib/http.js";
import { readMerchant } from "../../_lib/qris.js";
import { merchantQris, FEE_PERCENT, MIN_AMOUNT, MAX_AMOUNT } from "../../_lib/trx.js";
import { storeMode } from "../../_lib/store.js";

export default async function handler(req, res) {
  if (preflight(req, res)) return;
  const auth = requireApiKey(req, res);
  if (!auth) return;
  const { qris, demo } = merchantQris();
  return send(res, 200, {
    status: true,
    data: { merchant: auth.merchant, qris: readMerchant(qris), demo_qris: demo, fee_percent: FEE_PERCENT, min_amount: MIN_AMOUNT, max_amount: MAX_AMOUNT, store: storeMode },
  });
}
