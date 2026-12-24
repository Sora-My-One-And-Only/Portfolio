/**
 * 目に見える空の絵を、細かい写真から作り直す。HDRI は 2K しかなく、画面いっぱいに伸ばすと雲がぼやけるため。
 * 色と明るさは make-skies.py の絵（-seen.png）に合わせる：同じ場所どうしを比べて、写真の明るさ → 絵の明るさ、の表を作る。
 *
 * 使い方: node scripts/fine-sky.mjs 名前 …   （<素材の置き場所>/hdris/ に 名前.jpg と 名前-seen.png を置いておく）
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HOME = join(process.env.SCENE_ASSETS ?? 'D:/Blender-Studies/Portfolio-assets', 'hdris');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '../src/assets/skies');
const [WIDE, HIGH] = [4096, 1147];

/** 上から 56%（地平線の少し下まで）を、幅 wide で切り出す */
async function top(name, wide) {
  const whole = await sharp(join(HOME, `${name}.jpg`), { limitInputPixels: false }).resize(wide, wide / 2).removeAlpha().png().toBuffer();
  return sharp(whole).extract({ left: 0, top: 0, width: wide, height: Math.round(wide / 2 * 0.56) });
}

/** 色 1 つ分の表。なだらかにし、必ず右上がりにする */
function table(from, to, colour) {
  const sum = new Float64Array(256), count = new Float64Array(256);
  for (let i = colour; i < from.length; i += 3) { sum[from[i]] += to[i]; count[from[i]]++; }
  let points = [...sum.keys()].filter(v => count[v] > 12).map(v => [v, sum[v] / count[v]]);
  for (let k = 0; k < 3; k++) points = points.map(([v, y], i) => [v, ((points[i - 1]?.[1] ?? y) + y + (points[i + 1]?.[1] ?? y)) / 3]);
  points.forEach((one, i) => { if (i) one[1] = Math.max(one[1], points[i - 1][1]); });
  return [...sum.keys()].map(v => {
    const i = points.findIndex(([at]) => at >= v);
    if (i < 0) return points.at(-1)[1];
    if (!i) return points[0][1] * v / Math.max(1, points[0][0]);
    const [[a, low], [b, high]] = [points[i - 1], points[i]];
    return low + (high - low) * (v - a) / (b - a);
  });
}

for (const name of process.argv.slice(2)) {
  const small = [512, 143], raw = picture => sharp(picture).resize(...small, { fit: 'fill' }).removeAlpha().raw().toBuffer();
  const [photo, seen] = await Promise.all([raw(await (await top(name, 2048)).png().toBuffer()), raw(join(HOME, `${name}-seen.png`))]);
  const tables = [0, 1, 2].map(colour => table(photo, seen, colour));
  const pixels = await (await top(name, WIDE)).raw().toBuffer();
  for (let i = 0; i < pixels.length; i++) pixels[i] = Math.min(255, Math.max(0, Math.round(tables[i % 3][pixels[i]] + (Math.random() - 0.5) * 0.8)));
  const made = await sharp(pixels, { raw: { width: WIDE, height: HIGH, channels: 3 } }).webp({ quality: 86, effort: 6 }).toBuffer();
  writeFileSync(join(OUT, `${name}.webp`), made);
  console.log(name, `${Math.round(made.length / 1024)} KB`);
}
