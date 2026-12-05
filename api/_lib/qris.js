// REZZQRIS — QRIS engine (EMVCo MPM)
// Converts a STATIC merchant QRIS string into a DYNAMIC QRIS with a fixed amount.
// Works with any QRIS issued by Indonesian PJSP (DANA, GoPay, OVO, ShopeePay, bank, OrderKuota, dll).

/** CRC16-CCITT (poly 0x1021, init 0xFFFF) → 4 hex chars uppercase */
export function crc16(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/** Build a single TLV field */
export function tlv(tag, value) {
  const v = String(value);
  return tag + String(v.length).padStart(2, "0") + v;
}

/** Parse top-level TLV fields */
export function parseTLV(payload) {
  const out = {};
  let i = 0;
  while (i + 4 <= payload.length) {
    const tag = payload.slice(i, i + 2);
    const len = parseInt(payload.slice(i + 2, i + 4), 10);
    if (Number.isNaN(len)) break;
    out[tag] = payload.slice(i + 4, i + 4 + len);
    i += 4 + len;
  }
  return out;
}

/** Validate CRC of a QRIS string */
export function isValidQris(qris) {
  if (!qris || qris.length < 30) return false;
  const body = qris.slice(0, -4);
  const crc = qris.slice(-4).toUpperCase();
  return body.endsWith("6304") && crc16(body) === crc;
}

/** Read merchant info from QRIS */
export function readMerchant(qris) {
  const f = parseTLV(qris);
  return {
    name: f["59"] || "-",
    city: f["60"] || "-",
    postalCode: f["61"] || "-",
    country: f["58"] || "ID",
    currency: f["53"] || "360",
    mcc: f["52"] || "-",
    isDynamic: f["01"] === "12",
  };
}

/**
 * Convert static QRIS → dynamic QRIS with amount.
 * @param {string} staticQris  merchant static QRIS string (ends with 6304XXXX)
 * @param {number} amount      integer rupiah
 */
export function toDynamicQris(staticQris, amount) {
  const amt = Math.round(Number(amount));
  if (!Number.isFinite(amt) || amt < 1) throw new Error("Invalid amount");
  let body = staticQris.trim().slice(0, -4); // drop CRC value, keep "6304"
  if (!body.endsWith("6304")) throw new Error("Invalid QRIS string (CRC tag missing)");
  body = body.replace("010211", "010212");
  // remove any existing amount tag (54) is rare for static; we insert before country code
  const marker = "5802ID";
  const idx = body.indexOf(marker);
  if (idx === -1) throw new Error("Invalid QRIS string (country tag 5802ID missing)");
  const withAmount = body.slice(0, idx) + tlv("54", amt) + body.slice(idx);
  return withAmount + crc16(withAmount);
}

/** Demo static QRIS used when QRIS_STATIC_STRING env is not set (NOT payable). */
export function demoStaticQris() {
  const acct = tlv("00", "ID.CO.QRIS.WWW") + tlv("01", "936009150000000001") + tlv("02", "ID1026000000001") + tlv("03", "UMI");
  const body =
    tlv("00", "01") +
    tlv("01", "11") +
    tlv("26", acct) +
    tlv("52", "5812") +
    tlv("53", "360") +
    tlv("58", "ID") +
    tlv("59", "REZZQRIS DEMO") +
    tlv("60", "KAB. BEKASI") +
    tlv("61", "17510") +
    "6304";
  return body + crc16(body);
}
