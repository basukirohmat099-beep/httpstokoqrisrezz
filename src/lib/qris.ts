// Client-side port of api/_lib/qris.js (used for demo mode & validation in the dashboard)
export function crc16(str: string): string {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export const tlv = (tag: string, value: string | number) => {
  const v = String(value);
  return tag + String(v.length).padStart(2, '0') + v;
};

export function parseTLV(payload: string): Record<string, string> {
  const out: Record<string, string> = {};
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

export function isValidQris(q: string) {
  if (!q || q.length < 30) return false;
  const body = q.slice(0, -4);
  return body.endsWith('6304') && crc16(body) === q.slice(-4).toUpperCase();
}

export function readMerchant(q: string) {
  const f = parseTLV(q);
  return { name: f['59'] || '-', city: f['60'] || '-', isDynamic: f['01'] === '12' };
}

export function toDynamicQris(staticQris: string, amount: number) {
  let body = staticQris.trim().slice(0, -4);
  if (!body.endsWith('6304')) throw new Error('QRIS tidak valid');
  body = body.replace('010211', '010212');
  const idx = body.indexOf('5802ID');
  if (idx === -1) throw new Error('QRIS tidak valid');
  const s = body.slice(0, idx) + tlv('54', Math.round(amount)) + body.slice(idx);
  return s + crc16(s);
}

export function demoStaticQris() {
  const acct = tlv('00', 'ID.CO.QRIS.WWW') + tlv('01', '936009150000000001') + tlv('02', 'ID1026000000001') + tlv('03', 'UMI');
  const body = tlv('00', '01') + tlv('01', '11') + tlv('26', acct) + tlv('52', '5812') + tlv('53', '360') + tlv('58', 'ID') +
    tlv('59', 'REZZQRIS DEMO') + tlv('60', 'KAB. BEKASI') + tlv('61', '17510') + '6304';
  return body + crc16(body);
}
