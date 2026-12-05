import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Nav from '@/sections/Nav';
import Footer from '@/sections/Footer';
import { CodeTabs } from '@/components/brand/CodeTabs';
import { snippets, createResponse, BASE } from '@/lib/snippets';
import { fadeUp } from '@/lib/motion';

const toc = [
  ['intro', 'Pendahuluan'],
  ['auth', 'Autentikasi'],
  ['create', 'Buat QRIS'],
  ['status', 'Cek status'],
  ['cancel', 'Batalkan transaksi'],
  ['webhook', 'Webhook'],
  ['confirm', 'Konfirmasi pembayaran'],
  ['errors', 'Kode error'],
  ['deploy', 'Deploy ke Vercel'],
] as const;

function Method({ m, path }: { m: 'GET' | 'POST'; path: string }) {
  return (
    <p className="mt-3 flex flex-wrap items-center gap-2">
      <span className={`rounded-md px-2 py-0.5 font-display text-xs font-bold tracking-[0.12em] ${m === 'GET' ? 'bg-[var(--color-primary-container)] text-[var(--color-primary)]' : 'bg-[var(--color-accent-container)] text-[var(--color-accent)]'}`}>{m}</span>
      <code className="mono text-[15px] text-[var(--color-text-primary)]">{path}</code>
    </p>
  );
}

function Params({ rows }: { rows: [string, string, string, string][] }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--color-border)]">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="bg-[var(--color-surface-2)] text-xs uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
          <tr><th className="px-4 py-2.5">Field</th><th className="px-4 py-2.5">Tipe</th><th className="px-4 py-2.5">Wajib</th><th className="px-4 py-2.5">Keterangan</th></tr>
        </thead>
        <tbody>
          {rows.map(([f, t, r, d]) => (
            <tr key={f} className="border-t border-[var(--color-border)]">
              <td className="mono px-4 py-2.5 text-[var(--color-primary)]">{f}</td>
              <td className="px-4 py-2.5 text-[var(--color-text-secondary)]">{t}</td>
              <td className="px-4 py-2.5">{r}</td>
              <td className="px-4 py-2.5 text-[var(--color-text-secondary)]">{d}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h2 id={id} className="scroll-mt-28 font-display text-[clamp(1.5rem,3vw,2rem)] font-bold leading-[1.2]">{children}</h2>
);
const P = ({ children }: { children: React.ReactNode }) => <p className="mt-3 max-w-[68ch] leading-[1.7] text-[var(--color-text-secondary)]">{children}</p>;
const Code = ({ children }: { children: string }) => <pre className="code-block mt-4"><code>{children}</code></pre>;

export default function Docs() {
  const [active, setActive] = useState('intro');
  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-30% 0px -60% 0px' }
    );
    toc.forEach(([id]) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <Nav />
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 pb-24 pt-28 md:px-8 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-28 flex flex-col gap-0.5" aria-label="Daftar isi dokumentasi">
            <p className="eyebrow mb-3">API v1</p>
            {toc.map(([id, label]) => (
              <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}
                className={`rounded-md border-l-2 px-3 py-2 text-left text-[15px] transition-colors ${active === id ? 'border-[var(--color-primary)] text-[var(--color-primary)]' : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'}`}>
                {label}
              </button>
            ))}
          </nav>
        </aside>

        <motion.article variants={fadeUp} initial="hidden" animate="show" className="flex min-w-0 flex-col gap-16">
          <section>
            <p className="eyebrow">Dokumentasi</p>
            <h1 id="intro" className="mt-3 scroll-mt-28 font-display text-[clamp(2.25rem,4.5vw,3.25rem)] font-bold leading-[1.1]">REZZQRIS API v1</h1>
            <P>REST API untuk membuat QRIS dinamis dari QRIS merchant kamu, memantau status, dan menerima webhook saat pembayaran masuk. Semua respons berformat JSON dengan field <code className="mono text-[var(--color-text-primary)]">status</code> (boolean), <code className="mono text-[var(--color-text-primary)]">message</code>, dan <code className="mono text-[var(--color-text-primary)]">data</code>.</P>
            <Code>{`Base URL : ${BASE}/api/v1\nFormat   : application/json\nHealth   : GET ${BASE}/api/health`}</Code>
          </section>

          <section>
            <H2 id="auth">Autentikasi</H2>
            <P>Kirim API key di header <code className="mono text-[var(--color-volt)]">X-API-Key</code> (atau <code className="mono">Authorization: Bearer …</code>). Key valid didaftarkan di env <code className="mono">REZZQRIS_API_KEYS</code>. Jangan pernah memanggil API dari browser/aplikasi publik — panggil dari server kamu.</P>
            <Code>{`X-API-Key: rzq_live_9f2c4e...`}</Code>
          </section>

          <section>
            <H2 id="create">Buat QRIS</H2>
            <Method m="POST" path="/api/v1/qris/create" />
            <Params rows={[
              ['amount', 'integer', 'Ya', 'Nominal rupiah, 1.000 – 10.000.000'],
              ['ref_id', 'string', 'Tidak', 'ID order di sistemmu (maks 64 karakter)'],
              ['callback_url', 'string', 'Tidak', 'URL yang menerima webhook saat PAID'],
              ['expired_minutes', 'integer', 'Tidak', 'Masa berlaku 1–60 menit (default 15)'],
              ['unique_code', 'boolean', 'Tidak', 'Tambah kode unik 1–999 (default true)'],
            ]} />
            <div className="mt-6">
              <CodeTabs tabs={[
                { id: 'curl', label: 'cURL', code: snippets.curl },
                { id: 'node', label: 'Node.js', code: snippets.node },
                { id: 'php', label: 'PHP', code: snippets.php },
                { id: 'python', label: 'Python', code: snippets.python },
              ]} />
            </div>
            <p className="mt-6 text-sm font-semibold text-[var(--color-text-secondary)]">Respons 201</p>
            <Code>{createResponse}</Code>
          </section>

          <section>
            <H2 id="status">Cek status</H2>
            <Method m="GET" path="/api/v1/qris/status?id={id}" />
            <P>Status: <b className="text-[var(--color-warning)]">PENDING</b>, <b className="text-[var(--color-success)]">PAID</b>, <b>EXPIRED</b>, <b className="text-[var(--color-error)]">CANCELLED</b>. Transaksi PENDING yang lewat <code className="mono">expired_at</code> otomatis menjadi EXPIRED.</P>
            <Code>{`curl "${BASE}/api/v1/qris/status?id=RZQ-M3K9QX1A7F2C9B0E" \\\n  -H "X-API-Key: rzq_live_xxxxxxxxxxxx"`}</Code>
          </section>

          <section>
            <H2 id="cancel">Batalkan transaksi</H2>
            <Method m="POST" path="/api/v1/qris/cancel" />
            <Code>{`{ "id": "RZQ-M3K9QX1A7F2C9B0E" }`}</Code>
          </section>

          <section>
            <H2 id="webhook">Webhook</H2>
            <P>Saat transaksi menjadi PAID, REZZQRIS mengirim POST ke <code className="mono">callback_url</code>. Verifikasi header <code className="mono text-[var(--color-volt)]">X-Rezz-Signature</code> = HMAC-SHA256(raw body, API key kamu).</P>
            <Code>{`// Express.js
import crypto from "node:crypto";
app.post("/webhook/rezzqris", express.raw({ type: "application/json" }), (req, res) => {
  const sig = crypto.createHmac("sha256", process.env.REZZQRIS_API_KEY)
    .update(req.body).digest("hex");
  if (sig !== req.get("X-Rezz-Signature")) return res.status(401).end();
  const { event, data } = JSON.parse(req.body);
  if (event === "payment.paid") markOrderPaid(data.ref_id, data.total);
  res.json({ ok: true });
});`}</Code>
          </section>

          <section>
            <H2 id="confirm">Konfirmasi pembayaran (internal)</H2>
            <Method m="POST" path="/api/v1/callback/payment" />
            <P>Endpoint ini dipanggil oleh pengecek mutasi milikmu (cron, bot, atau integrasi provider seperti mutasi e-wallet/bank) saat dana masuk. Cocokkan dengan <code className="mono">id</code> atau <code className="mono">amount</code> unik. Lindungi dengan header <code className="mono text-[var(--color-volt)]">X-Callback-Secret</code> = env <code className="mono">CALLBACK_SECRET</code>.</P>
            <Code>{`curl -X POST ${BASE}/api/v1/callback/payment \\\n  -H "X-Callback-Secret: $CALLBACK_SECRET" \\\n  -H "Content-Type: application/json" \\\n  -d '{ "amount": 25137 }'`}</Code>
          </section>

          <section>
            <H2 id="errors">Kode error</H2>
            <Params rows={[
              ['401 MISSING_API_KEY', 'auth', '—', 'Header X-API-Key tidak dikirim'],
              ['401 INVALID_API_KEY', 'auth', '—', 'API key tidak terdaftar di REZZQRIS_API_KEYS'],
              ['422 INVALID_AMOUNT', 'validasi', '—', 'Nominal di luar batas minimum/maksimum'],
              ['404 NOT_FOUND', 'data', '—', 'ID transaksi tidak ada / milik key lain'],
              ['409 NOT_PENDING', 'state', '—', 'Transaksi sudah dibayar/dibatalkan/kedaluwarsa'],
              ['503 BUSY', 'server', '—', 'Semua kode unik untuk nominal itu sedang dipakai'],
            ]} />
          </section>

          <section>
            <H2 id="deploy">Deploy ke Vercel</H2>
            <ol className="mt-4 flex max-w-[68ch] list-decimal flex-col gap-2 pl-5 leading-[1.7] text-[var(--color-text-secondary)]">
              <li>Push folder proyek ke GitHub, lalu <b>Import Project</b> di vercel.com (framework: Vite — terdeteksi otomatis).</li>
              <li>Isi Environment Variables di bawah, lalu klik <b>Deploy</b>.</li>
              <li>(Disarankan) Tambahkan <b>Upstash Redis</b> dari Vercel Marketplace agar transaksi tersimpan permanen.</li>
            </ol>
            <Code>{`QRIS_STATIC_STRING=00020101021126...6304ABCD   # string QRIS statis merchant kamu
REZZQRIS_API_KEYS=rzq_live_xxx:TokoReza,rzq_live_yyy:BotTopup
CALLBACK_SECRET=ganti-dengan-string-acak-panjang
FEE_PERCENT=0.7
UPSTASH_REDIS_REST_URL=https://xxxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=xxxxxxxx`}</Code>
            <P>Cara mendapatkan string QRIS statis: scan QRIS merchant kamu dengan aplikasi pembaca QR biasa, lalu salin teks yang dimulai dengan <code className="mono">000201</code>.</P>
          </section>
        </motion.article>
      </div>
      <Footer />
    </>
  );
}
