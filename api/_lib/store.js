// REZZQRIS — storage adapter
// Production: Upstash Redis / Vercel KV via REST (set UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN,
// or KV_REST_API_URL + KV_REST_API_TOKEN when using Vercel Marketplace integration).
// Fallback: in-memory Map (only for local dev — serverless instances do NOT share memory).

const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const mem = globalThis.__rezzMem || (globalThis.__rezzMem = new Map());

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error(`KV error ${r.status}`);
  const j = await r.json();
  return j.result;
}

export const storeMode = URL_ && TOKEN ? "redis" : "memory";

export async function setJSON(key, value, ttlSec) {
  if (storeMode === "redis") {
    const cmd = ["SET", key, JSON.stringify(value)];
    if (ttlSec) cmd.push("EX", String(ttlSec));
    return redis(cmd);
  }
  mem.set(key, { v: value, exp: ttlSec ? Date.now() + ttlSec * 1000 : 0 });
  return "OK";
}

export async function getJSON(key) {
  if (storeMode === "redis") {
    const raw = await redis(["GET", key]);
    return raw ? JSON.parse(raw) : null;
  }
  const e = mem.get(key);
  if (!e) return null;
  if (e.exp && e.exp < Date.now()) {
    mem.delete(key);
    return null;
  }
  return e.v;
}

export async function del(key) {
  if (storeMode === "redis") return redis(["DEL", key]);
  mem.delete(key);
  return 1;
}

/** Reserve a unique amount (amount+uniqueCode) so concurrent payments can be matched by nominal. */
export async function reserveAmount(total, trxId, ttlSec) {
  const key = `rezz:amount:${total}`;
  if (storeMode === "redis") {
    const res = await redis(["SET", key, trxId, "NX", "EX", String(ttlSec)]);
    return res === "OK";
  }
  if (await getJSON(key)) return false;
  await setJSON(key, trxId, ttlSec);
  return true;
}
