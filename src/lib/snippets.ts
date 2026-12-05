export const BASE = 'https://your-app.vercel.app';

export const snippets = {
  curl: `curl -X POST ${BASE}/api/v1/qris/create \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: rzq_live_xxxxxxxxxxxx" \\
  -d '{
    "amount": 25000,
    "ref_id": "INV-1029",
    "callback_url": "https://tokomu.com/webhook/rezzqris"
  }'`,
  node: `const res = await fetch("${BASE}/api/v1/qris/create", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-API-Key": process.env.REZZQRIS_API_KEY,
  },
  body: JSON.stringify({ amount: 25000, ref_id: "INV-1029" }),
});
const { data } = await res.json();
console.log(data.total, data.checkout_url); // 25137 https://...`,
  php: `<?php
$ch = curl_init("${BASE}/api/v1/qris/create");
curl_setopt_array($ch, [
  CURLOPT_POST => true,
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_HTTPHEADER => [
    "Content-Type: application/json",
    "X-API-Key: " . getenv("REZZQRIS_API_KEY"),
  ],
  CURLOPT_POSTFIELDS => json_encode(["amount" => 25000, "ref_id" => "INV-1029"]),
]);
$res = json_decode(curl_exec($ch), true);
echo $res["data"]["qr_string"];`,
  python: `import os, requests

r = requests.post(
    "${BASE}/api/v1/qris/create",
    headers={"X-API-Key": os.environ["REZZQRIS_API_KEY"]},
    json={"amount": 25000, "ref_id": "INV-1029"},
)
data = r.json()["data"]
print(data["id"], data["total"], data["checkout_url"])`,
};

export const createResponse = `{
  "status": true,
  "message": "QRIS berhasil dibuat",
  "data": {
    "id": "RZQ-M3K9QX1A7F2C9B0E",
    "ref_id": "INV-1029",
    "merchant_name": "TOKO REZA",
    "amount": 25000,
    "unique_code": 137,
    "total": 25137,
    "fee": 176,
    "net": 24961,
    "status": "PENDING",
    "qr_string": "00020101021226...6304A1B2",
    "qr_image": "data:image/png;base64,iVBORw0...",
    "checkout_url": "${BASE}/#/pay/RZQ-M3K9QX1A7F2C9B0E",
    "created_at": "2026-12-06T01:30:00.000Z",
    "expired_at": "2026-12-06T01:45:00.000Z",
    "paid_at": null
  }
}`;
