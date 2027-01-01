// node scripts/compact-skies.mjs — 空の写真と、光を集める環境マップは別々の解像度にする。
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { FloatType } from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

const from = 'src/assets/skies/', to = 'src/assets/compact/skies/';
mkdirSync(to, { recursive: true });
const load = bytes => new HDRLoader().setDataType(FloatType).parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));

function reduced(image) {
  const { data, width, height } = image;
  const w = 128, h = 64, side = width / w;
  assert.ok(Number.isInteger(side) && side === height / h && side >= 1);
  const rows = [Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${h} +X ${w}\n`)];
  for (let y = 0; y < h; y++) {
    const row = Array.from({ length: 4 }, () => Buffer.alloc(w));
    for (let x = 0; x < w; x++) {
      // RGBE のままでは太陽が消える。線形の強度で平均してから指数と色に戻す。
      const rgb = [0, 0, 0];
      for (let i = y * side; i < (y + 1) * side; i++) for (let j = x * side; j < (x + 1) * side; j++) {
        for (let c = 0; c < 3; c++) rgb[c] += data[4 * (i * width + j) + c] / (side * side);
      }
      const max = Math.max(...rgb);
      if (max < 1e-32) continue;
      const exponent = Math.ceil(Math.log2(max));
      row[3][x] = exponent + 128;
      for (let c = 0; c < 3; c++) row[c][x] = Math.round(255 * rgb[c] / (2 ** exponent));
    }
    rows.push(Buffer.from([2, 2, w >> 8, w & 255]));
    for (const channel of row) rows.push(Buffer.from([w]), channel);
  }
  return Buffer.concat(rows);
}

const power = image => image.data.reduce((s, v, i) => i % 4 === 3 ? s : s + v, 0) / (image.width * image.height);
for (const file of readdirSync(from).filter(f => f.endsWith('.hdr'))) {
  const source = load(readFileSync(from + file));
  const result = reduced(source);
  const check = load(result);
  assert.ok(Math.abs(power(check) / power(source) - 1) < 0.01, file);
  writeFileSync(to + file, result);
  const sky = file.replace('.hdr', '.webp');
  const pixels = readFileSync(from + sky);
  const small = await sharp(pixels).resize({ width: 768, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
  if (small.length < pixels.length) writeFileSync(to + sky, small);
  console.log(file, result.length, Math.min(small.length, pixels.length));
}
