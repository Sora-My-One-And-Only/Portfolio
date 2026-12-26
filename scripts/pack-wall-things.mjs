/**
 * God of War の世界の壁に置く、本物の物（鉄の斧・古い傷・大蛇の目）の絵を、1 枚ずつにまとめる。
 * もとは、scripts/scenes/kratos_axe.py と kratos_eye.py が書き出した <名前>-form.png（面の向き・高さ・濃さ）、<名前>-coat.png（色・金属の割合）、<名前>.txt。
 *   node scripts/pack-wall-things.mjs <もとのフォルダ>
 */
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const [from] = process.argv.slice(2), OUT = 'src/assets/textures/kratos';
/** 名前と、置く場所（画素） */
const ORDER = [['eye', 0, 0], ['fly', 1, 0], ['stuck', 2, 0], ['scar', 3, 0]];
const GAP = 8;

const items = await Promise.all(ORDER.map(async ([name]) => {
  const [form, coat] = await Promise.all(['form', 'coat'].map(kind => sharp(`${from}/${name}-${kind}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true })));
  const [x, y, unit, tall] = (await readFile(`${from}/${name}.txt`, 'utf8')).split(' ').map(Number);
  return { name, form: form.data, coat: coat.data, w: form.info.width, h: form.info.height, x, y, unit, tall };
}));
let left = 0;
for (const it of items) { it.left = left; left += it.w + GAP; }
const wide = Math.ceil((left - GAP) / 4) * 4, high = Math.ceil(Math.max(...items.map(it => it.h)) / 4) * 4;
for (const kind of ['form', 'coat']) {
  const sheet = Buffer.alloc(wide * high * 4);
  for (const it of items) for (let y = 0; y < it.h; y++) it[kind].copy(sheet, (y * wide + it.left) * 4, y * it.w * 4, (y + 1) * it.w * 4);
  const { size } = await sharp(sheet, { raw: { width: wide, height: high, channels: 4 } }).avif({ quality: kind === 'form' ? 72 : 64, chromaSubsampling: '4:4:4', effort: 6 }).toFile(`${OUT}/things-${kind}.avif`);
  console.log(kind, wide, high, Math.round(size / 1024), 'KB');
}
const lines = items.map(it => `    "${it.name}": [${[it.left, 0, it.w, it.h, it.x, it.y, it.unit, it.tall].join(', ')}]`);
await writeFile(`${OUT}/things.json`, `{\n  "size": [${wide}, ${high}],\n  "cells": {\n${lines.join(',\n')}\n  }\n}\n`);
