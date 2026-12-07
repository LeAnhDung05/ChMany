/**
 * Deterministic RFC-4122 UUIDv5 Generator for ChMany Catalog Entities.
 *
 * Ensures stable, idempotent mapping between human-readable slugs
 * (e.g. "lesson_de_hello", "voc_de_a1_0001", "exam_goethe_a1_mock")
 * and PostgreSQL UUID primary keys across migrations, APIs, and browsers
 * without altering existing URLs or breaking Wave 1 UUIDv4 rows.
 */

const CHMANY_CATALOG_NAMESPACE_HEX = "8f14e45fea9a4b4e8f4d1c3d9c5e7a10";
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type CatalogEntityType =
  | "course"
  | "unit"
  | "lesson"
  | "block"
  | "vocab"
  | "grammar"
  | "exam"
  | "section"
  | "question"
  | "batch";

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.replace(/-/g, "");
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function sha1(bytes: Uint8Array): Uint8Array {
  const msgLen = bytes.length;
  const bitLen = msgLen * 8;
  const paddedLen = Math.ceil((msgLen + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[msgLen] = 0x80;

  // Big-endian 64-bit length at tail
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;
  let h4 = 0xc3d2e1f0;

  const w = new Int32Array(80);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getInt32(offset + i * 4, false);
    }
    for (let i = 16; i < 80; i++) {
      const n = w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16];
      w[i] = (n << 1) | (n >>> 31);
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;

    for (let i = 0; i < 80; i++) {
      let f = 0;
      let k = 0;
      if (i < 20) {
        f = (b & c) | (~b & d);
        k = 0x5a827999;
      } else if (i < 40) {
        f = b ^ c ^ d;
        k = 0x6ed9eba1;
      } else if (i < 60) {
        f = (b & c) | (b & d) | (c & d);
        k = 0x8f1bbcdc;
      } else {
        f = b ^ c ^ d;
        k = 0xca62c1d6;
      }

      const temp = (((a << 5) | (a >>> 27)) + f + e + k + w[i]) | 0;
      e = d;
      d = c;
      c = (b << 30) | (b >>> 2);
      b = a;
      a = temp;
    }

    h0 = (h0 + a) | 0;
    h1 = (h1 + b) | 0;
    h2 = (h2 + c) | 0;
    h3 = (h3 + d) | 0;
    h4 = (h4 + e) | 0;
  }

  const digest = new Uint8Array(20);
  const dView = new DataView(digest.buffer);
  dView.setInt32(0, h0, false);
  dView.setInt32(4, h1, false);
  dView.setInt32(8, h2, false);
  dView.setInt32(12, h3, false);
  dView.setInt32(16, h4, false);
  return digest;
}

/**
 * Generates a deterministic UUIDv5 string for a catalog entity and slug.
 * If the provided value is already a valid UUID (e.g. Wave 1 UUIDv4 rows), returns it lowercased unchanged.
 */
export function toCatalogUuid(entityType: CatalogEntityType, idOrSlug: string): string {
  const trimmed = idOrSlug.trim();
  if (isUuid(trimmed)) {
    return trimmed.toLowerCase();
  }

  const nsBytes = hexToBytes(CHMANY_CATALOG_NAMESPACE_HEX);
  const encoder = new TextEncoder();
  const nameBytes = encoder.encode(`${entityType}:${trimmed}`);

  const input = new Uint8Array(nsBytes.length + nameBytes.length);
  input.set(nsBytes, 0);
  input.set(nameBytes, nsBytes.length);

  const hash = sha1(input);
  const bytes = hash.slice(0, 16);

  // Set RFC-4122 UUID version 5 and variant 1
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}