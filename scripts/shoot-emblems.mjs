// 標志の、整った姿を 1 枚ずつ絵にする（src/assets/emblems/）。large は、幕切れで次々とめくれる標志（lib/finale/reel.ts）、small は、入口の、宇宙を外から見る画面（components/cover/starmap/）で使う。
// 何枚もその場で組み立てると、何秒も画面がつかえるので、先に絵にしておく。標志を足したり、形を変えたりしたら、もう一度動かす。
// 標志は 2 組ある（src/lib/ident/editions.js）。見せている組と、ここの絵が食い違わないよう、組ごとに写す。2D の組は flat/ に置く。
// 使い方: node scripts/shoot-emblems.mjs <Chrome の場所> [drawn] [flat] [版の名前...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openChrome } from './lib/chrome.mjs';
import { bundleLogos } from './lib/logos.mjs';

const [bin, ...wanted] = process.argv.slice(2);
if (!bin) throw Error('Chrome の場所を渡してください');
/** 標志の組と、その絵を置く所 */
const SETS = { drawn: '', flat: 'flat' };
const sets = Object.keys(SETS).filter(set => wanted.includes(set));
const only = wanted.filter(name => !(name in SETS));
const out = fileURLToPath(new URL('../src/assets/emblems/', import.meta.url));
/** 絵の 1 辺。縮めて描いても輪郭が荒れないよう、大きく描いてから縮める */
const SIDE = 1024;
const SIZES = { large: 512, small: 192 };
/** 球の中の景色が明るい世界は、球の標志を、昼の絵で写す（夜の絵の白い字は、景色に溶けて見えなくなる） */
const DAY = ['ghost', 'nier', 'arcane'];

const codeOf = set => bundleLogos(`
  import { lineup, projector, restOf } from './src/lib/ident/studio.js';
  import { worlds } from './src/lib/ident/catalog.js';
  import { use } from './src/lib/ident/editions.js';
  import * as set from './src/lib/ident/${set}.js';
  import { placeOf } from './src/lib/worlds';
  use(set);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = ${SIDE};
  const project = projector(canvas);
  // ページのまだない標志は、どこにも置かない
  export const keys = lineup().map(i => worlds[i].key).filter(placeOf);
  export async function shoot(key) {
    const i = lineup().find(one => worlds[one].key === key);
    while (!project.ready(i)) { project.prepare([i]); await new Promise(done => { setTimeout(done, 60); }); }
    return Object.entries(${JSON.stringify(SIZES)}).map(([size, side]) => {
      project(i, restOf(i), i, size === 'small' && ${JSON.stringify(DAY)}.includes(key), 0);
      const small = document.createElement('canvas');
      small.width = small.height = side;
      const pen = small.getContext('2d');
      pen.imageSmoothingQuality = 'high';
      pen.drawImage(canvas, 0, 0, side, side);
      return [size, small.toDataURL('image/webp', 0.8).split(',')[1]];
    });
  }`);

for (const set of sets.length ? sets : Object.keys(SETS)) {
  for (const size of Object.keys(SIZES)) mkdirSync(join(out, SETS[set], size), { recursive: true });
  const { run, close } = await openChrome(bin);
  try {
    const keys = await run(`${await codeOf(set)}\nlogos.keys`);
    for (const key of keys) {
      if (only.length && !only.includes(key)) continue;
      for (const [size, data] of await run(`logos.shoot('${key}')`)) writeFileSync(join(out, SETS[set], size, `${key}.webp`), Buffer.from(data, 'base64'));
      console.log(set, key);
    }
  } finally {
    await close();
  }
}
