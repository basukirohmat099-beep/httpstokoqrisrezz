# REZZQRIS — Reza QRISS Official

Base website **QRIS Payment Gateway (all payment)** dengan integrasi **API key**, tema cyberpunk, siap deploy di **Vercel**.

- Frontend: React + Vite + Tailwind (hash routing: `/#/`, `/#/docs`, `/#/login`, `/#/dashboard`, `/#/pay/:id`)
- Backend: Vercel Serverless Functions di folder `api/` (Node.js, tanpa framework)
- Engine QRIS: konversi QRIS **statis → dinamis** (tag 54 nominal, 010212, CRC16-CCITT) + kode unik 1–999
- Penyimpanan: Upstash Redis / Vercel KV (REST). Tanpa env → memori (khusus uji lokal)

## Struktur
```
api/
  _lib/qris.js            engine QRIS (crc16, parse TLV, toDynamicQris)
  _lib/http.js            CORS, auth X-API-Key (timing-safe), HMAC
  _lib/store.js           Upstash/KV REST + fallback memori
  _lib/trx.js             helper transaksi & QR image
  health.js               GET  /api/health
  v1/qris/create.js       POST /api/v1/qris/create
  v1/qris/status.js       GET  /api/v1/qris/status?id=
  v1/qris/cancel.js       POST /api/v1/qris/cancel
  v1/pay.js               GET  /api/v1/pay?id=          (publik, untuk halaman checkout)
  v1/callback/payment.js  POST /api/v1/callback/payment (konfirmasi dana masuk, X-Callback-Secret)
  v1/merchant/info.js     GET  /api/v1/merchant/info
src/
  pages/      Landing, Docs, Login, Dashboard, Checkout
  sections/   Nav, Hero, Wallets, Stats, Features, HowItWorks, Pricing, FAQ, CTA, Footer
  lib/        api.ts (klien live/demo), qris.ts, motion.ts, router.ts
```

## Deploy ke Vercel
1. Upload/push folder ini ke GitHub.
2. vercel.com → **Add New Project** → import repo (Framework: Vite, otomatis dari `vercel.json`).
3. Isi **Environment Variables** (lihat `.env.example`):
   - `QRIS_STATIC_STRING` — string QRIS statis merchant (scan QRIS kamu dengan QR reader, salin teks `000201...`)
   - `REZZQRIS_API_KEYS` — `rzq_live_xxx:NamaToko` (pisahkan koma untuk banyak key). Key bisa dibuat di halaman Dashboard.
   - `CALLBACK_SECRET` — string acak untuk endpoint konfirmasi
   - `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` — **wajib untuk produksi** (Vercel → Storage/Marketplace → Upstash Redis, gratis)
4. Deploy. Buka `https://domainmu.vercel.app/api/health` → harus `qris_configured: true`, `store: "redis"`.

## Jalankan lokal
```bash
npm install
npm run dev          # frontend saja (dashboard otomatis mode DEMO)
npx vercel dev       # frontend + API serverless
```

## Alur pembayaran
1. Server-mu → `POST /api/v1/qris/create` (header `X-API-Key`) → dapat `qr_string`, `qr_image`, `total` (nominal + kode unik), `checkout_url`.
2. Pembeli scan & bayar **tepat** sebesar `total`.
3. Pengecek mutasi milikmu (cron/bot/provider mutasi e-wallet/bank) memanggil
   `POST /api/v1/callback/payment` dengan header `X-Callback-Secret` dan body `{"amount": total}` atau `{"id": "..."}`.
4. REZZQRIS menandai `PAID` dan mengirim webhook ke `callback_url` dengan header
   `X-Rezz-Signature = HMAC-SHA256(body, API key)`.

> Catatan: autentikasi di halaman Login/Dashboard masih lokal (localStorage) sebagai base template.
> Sambungkan ke Supabase/Firebase/DB kamu sebelum dipakai publik. Harga di section Pricing adalah contoh.
