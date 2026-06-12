import type { ActionResult } from './types';

/** Hashes: MD5 + CRC32 implemented locally, SHA family via WebCrypto. */

/* MD5 (RFC 1321) — compact implementation operating on UTF-8 bytes. */
function md5(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32);
  const S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];

  const bitLen = bytes.length * 8;
  const padded = new Uint8Array(Math.ceil((bytes.length + 9) / 64) * 64);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padded.length - 8, bitLen >>> 0, true);
  dv.setUint32(padded.length - 4, Math.floor(bitLen / 2 ** 32), true);

  let [a0, b0, c0, d0] = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
  const rotl = (x: number, c: number) => (x << c) | (x >>> (32 - c));

  for (let off = 0; off < padded.length; off += 64) {
    const M = new Uint32Array(16);
    for (let i = 0; i < 16; i++) M[i] = dv.getUint32(off + i * 4, true);
    let [A, B, C, D] = [a0, b0, c0, d0];
    for (let i = 0; i < 64; i++) {
      let F: number, g: number;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }
      F = (F + A + K[i] + M[g]) >>> 0;
      A = D;
      D = C;
      C = B;
      B = (B + rotl(F, S[i])) >>> 0;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const out = new Uint8Array(16);
  const ov = new DataView(out.buffer);
  ov.setUint32(0, a0, true);
  ov.setUint32(4, b0, true);
  ov.setUint32(8, c0, true);
  ov.setUint32(12, d0, true);
  return [...out].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* CRC-32 (IEEE) */
let crcTable: Uint32Array | null = null;
function crc32(input: string): string {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  const bytes = new TextEncoder().encode(input);
  let crc = 0xffffffff;
  for (const b of bytes) crc = crcTable[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

async function sha(algo: string, input: string): Promise<string> {
  const digest = await crypto.subtle.digest(algo, new TextEncoder().encode(input));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function hashResult(id: string, label: string, hex: string, score: number): ActionResult {
  return {
    id: `hash:${id}`,
    kind: 'text',
    icon: 'hash',
    title: hex,
    subtitle: label,
    copyText: hex,
    score,
    hero: { type: 'text', label, output: hex },
  };
}

export async function searchHashes(raw: string): Promise<ActionResult[]> {
  const m = raw.trim().match(/^(md5|sha-?1|sha-?256|sha-?384|sha-?512|crc-?32|hash)\s+(.+)$/i);
  if (!m) return [];
  const algo = m[1].toLowerCase().replace('-', '');
  const text = m[2];

  if (algo === 'hash') {
    // show the whole family
    const [s1, s256, s512] = await Promise.all([sha('SHA-1', text), sha('SHA-256', text), sha('SHA-512', text)]);
    return [
      hashResult('sha256', 'SHA-256', s256, 1),
      hashResult('md5', 'MD5', md5(text), 0.98),
      hashResult('sha1', 'SHA-1', s1, 0.97),
      hashResult('sha512', 'SHA-512', s512, 0.96),
      hashResult('crc32', 'CRC-32', crc32(text), 0.95),
    ];
  }
  if (algo === 'md5') return [hashResult('md5', 'MD5', md5(text), 1)];
  if (algo === 'crc32') return [hashResult('crc32', 'CRC-32', crc32(text), 1)];
  const name = algo === 'sha1' ? 'SHA-1' : algo === 'sha384' ? 'SHA-384' : algo === 'sha512' ? 'SHA-512' : 'SHA-256';
  return [hashResult(algo, name, await sha(name, text), 1)];
}
