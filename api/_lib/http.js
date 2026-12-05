// REZZQRIS — HTTP helpers: CORS, JSON body, API-key auth, HMAC signatures
import crypto from "node:crypto";

export function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-API-Key, Authorization, X-Callback-Secret");
}

export function send(res, status, data) {
  res.status(status).setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(data));
}

export function preflight(req, res) {
  cors(res);
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return true;
  }
  return false;
}

export async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return {};
}

/** Keys come from env REZZQRIS_API_KEYS="rzq_live_xxx:MerchantA,rzq_live_yyy:MerchantB" */
export function loadKeys() {
  const raw = process.env.REZZQRIS_API_KEYS || "";
  const map = new Map();
  raw.split(",").map((s) => s.trim()).filter(Boolean).forEach((pair) => {
    const [key, name] = pair.split(":");
    map.set(key.trim(), (name || "merchant").trim());
  });
  return map;
}

function safeEqual(a, b) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

/** Returns merchant object or sends 401 and returns null */
export function requireApiKey(req, res) {
  const header = req.headers["x-api-key"] || (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const key = String(header || "").trim();
  if (!key) {
    send(res, 401, { status: false, code: "MISSING_API_KEY", message: "Header X-API-Key wajib diisi" });
    return null;
  }
  for (const [k, name] of loadKeys()) {
    if (safeEqual(k, key)) return { apiKey: k, merchant: name, keyId: crypto.createHash("sha256").update(k).digest("hex").slice(0, 16) };
  }
  send(res, 401, { status: false, code: "INVALID_API_KEY", message: "API key tidak valid" });
  return null;
}

export function sign(payload, secret) {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function newId(prefix = "RZQ") {
  const t = Date.now().toString(36).toUpperCase();
  const r = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `${prefix}-${t}${r}`;
}

export function baseUrl(req) {
  const proto = req.headers["x-forwarded-proto"] || "https";
  return `${proto}://${req.headers.host}`;
}
