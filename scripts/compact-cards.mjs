// node scripts/compact-cards.mjs
// 一覧用だけ縮小。記事を拡大したときと作品の個別ページでは元の画像を使う。
import sharp from 'sharp';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

for (const [dir, match, target, width] of [
  ['src/assets/illustrations', /\.jpg$/, 'src/assets/compact/cards', 640],
  ['public/analysis', /^hero-.+\.webp$/, 'public/analysis/thumbs', 768],
]) {
  mkdirSync(target, { recursive: true });
  let count = 0, full = 0, compact = 0;
  for (const name of readdirSync(dir).filter(file => match.test(file))) {
    const original = readFileSync(dir + '/' + name);
    const card = await sharp(original).resize({ width, withoutEnlargement: true }).webp({ quality: 81 }).toBuffer();
    writeFileSync(target + '/' + name.replace(/\.jpg$/, '.webp'), card);
    full += original.length;
    compact += card.length;
    count++;
  }
  console.log(target, { count, full, compact });
}
