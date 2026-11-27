// main.ts — news-image-20261127 entry.
// Copies the repository's front-page image (entry.png, an original
// illustration of Friday 27 November 2026's world news) byte-for-byte
// to /output/entry.png. No network, no regeneration at run time:
// the output is exactly the image the repository holds.
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const SRC = new URL("./entry.png", import.meta.url).pathname;
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUT = join(OUT_DIR, "entry.png");
const MAX_BYTES = 1048576; // 1 MiB

function sha256(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

// Read width/height out of the PNG IHDR chunk.
function pngSize(buf: Buffer): { width: number; height: number } {
  if (buf.length < 33) throw new Error("entry.png is too short to be a PNG");
  if (buf.readUInt32BE(0) !== 0x89504e47 || buf.readUInt32BE(4) !== 0x0d0a1a0a) {
    throw new Error("entry.png is not a PNG (bad signature)");
  }
  if (buf.toString("ascii", 12, 16) !== "IHDR") {
    throw new Error("entry.png has no IHDR chunk");
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

// CRC-32 (IEEE 802.3, the checksum PNG chunks carry).
const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// Walk every PNG chunk and check its checksum, so the file is a whole
// image (not truncated or corrupted) and ends with a proper IEND chunk.
function verifyChunks(buf: Buffer): void {
  let offset = 8; // past the PNG signature
  let sawIEND = false;
  while (offset + 12 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.toString("ascii", offset + 4, offset + 8);
    if (offset + 12 + length > buf.length) {
      throw new Error(`PNG chunk ${type} at ${offset} is truncated`);
    }
    const stored = buf.readUInt32BE(offset + 8 + length);
    const actual = crc32(buf.subarray(offset + 4, offset + 8 + length));
    if (stored !== actual) {
      throw new Error(`PNG chunk ${type} at ${offset} has a bad CRC`);
    }
    offset += 12 + length;
    if (type === "IEND") {
      sawIEND = true;
      break;
    }
  }
  if (!sawIEND) throw new Error("PNG has no IEND chunk");
  if (offset !== buf.length) throw new Error("PNG has trailing bytes after IEND");
}

const src = readFileSync(SRC);
const { width, height } = pngSize(src);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);
}
if (src.length > MAX_BYTES) {
  throw new Error(`entry.png is ${src.length} bytes, over the 1 MiB limit`);
}
verifyChunks(src);

mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(SRC, OUT);

// Read-back verification: the output must be byte-identical to the
// repository image and still pass every gate check.
const out = readFileSync(OUT);
if (sha256(out) !== sha256(src)) {
  throw new Error("output bytes differ from entry.png");
}
const outSize = pngSize(out);
if (outSize.width !== 1024 || outSize.height !== 1024) {
  throw new Error(`output is ${outSize.width}x${outSize.height}, expected 1024x1024`);
}
if (out.length > MAX_BYTES) {
  throw new Error(`output is ${out.length} bytes, over the 1 MiB limit`);
}
verifyChunks(out);

console.log(`wrote ${OUT} (${out.length} bytes, 1024x1024, sha256 ${sha256(out)})`);
