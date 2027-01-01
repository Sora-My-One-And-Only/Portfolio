// node scripts/compact-surfaces.mjs
import sharp from 'sharp';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

for (const sub of ['', '/gpt']) {
  const base = 'src/assets/surfaces' + sub, out = 'src/assets/compact/surfaces' + sub;
  mkdirSync(out, { recursive: true });
  let full = 0, compact = 0, count = 0;
  for (const f of readdirSync(base).filter(f => f.endsWith('.webp'))) {
    const original = readFileSync(base + '/' + f);
    const image = await sharp(original).resize(256, 256, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: /-(nor|orm|mask|mat|rough)\./.test(f) ? 84 : 76, alphaQuality: 92 }).toBuffer();
    if (image.length >= original.length) continue;
    full += original.length;
    compact += image.length;
    count++;
    writeFileSync(out + '/' + f, image);
  }
  console.log(base, { count, full, compact });
}

const mural = readFileSync('src/assets/scenes/portal/mural.webp');
mkdirSync('src/assets/compact/portal', { recursive: true });
const smaller = await sharp(mural).resize(640, 640, { fit: 'inside', withoutEnlargement: true })
  .webp({ quality: 81, alphaQuality: 94 }).toBuffer();
writeFileSync('src/assets/compact/portal/mural.webp', smaller);
console.log('mural', mural.length, smaller.length);

const glass = 'src/assets/scenes/rescue', out = 'src/assets/compact/glass';
mkdirSync(out, { recursive: true });
for (const name of readdirSync(glass).filter(f => /^glass-.+\.webp$/.test(f))) {
  const source = readFileSync(glass + '/' + name);
  const image = await sharp(source).resize(384, 512, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80, alphaQuality: 94 }).toBuffer();
  if (image.length < source.length) writeFileSync(out + '/' + name, image);
  console.log(name, source.length, image.length);
}
