// 標志を順に描いて、「ブラウザーがはじめて出会う描き方」（グラデーション・重ね方・切り抜きの組み合わせ）が出てくる瞬間を探し、src/lib/ident/firsts/ に書き出す。
// はじめての描き方は、GPU の側の用意が済むまで、画面が 0.1〜0.3 秒止まる。見つけた瞬間を、入口が開くときに、見えない所で 1 度だけ描いておく（studio.js の playCover）。
// 標志を足したり、描き方を変えたりしたら、もう一度動かす。ほかの重い仕事と同時に動かすと、ただ遅かっただけの瞬間も拾う。
// 標志は 2 組ある（src/lib/ident/editions.js）。組ごとに 1 つ書き出す。
// 使い方: node scripts/find-logo-firsts.mjs <Chrome の場所> [drawn] [flat]
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openChrome } from './lib/chrome.mjs';
import { bundleLogos } from './lib/logos.mjs';

const [bin, ...only] = process.argv.slice(2);
if (!bin) throw Error('Chrome の場所を渡してください');
/** ふつうの 1 枚は 5 ミリ秒ほど。これより長くかかった瞬間を、はじめての描き方とみなす */
const SLOW_MS = 14;
/** 標志の組と、その画布の、いちばん大きい 1 辺（src/lib/ident/device.js の finest） */
const SETS = { drawn: 960, flat: 640 };

const codeOf = (set, side) => bundleLogos(`
  import { use } from './src/lib/ident/editions.js';
  import * as set from './src/lib/ident/${set}.js';
  import { makePlates } from './src/lib/ident/plates.js';
  import { lineup, restOf } from './src/lib/ident/studio.js';
  import { worlds } from './src/lib/ident/catalog.js';
  import { picturesOf } from './src/lib/ident/pictures.js';
  use(set);
  const side = ${side};
  const mask = Object.assign(document.createElement('canvas'), { width: side, height: side }), draw = makePlates(mask);
  const gl = Object.assign(document.createElement('canvas'), { width: 4, height: 4 }).getContext('webgl2'), pixel = new Uint8Array(4);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, side, side);
  // 描いて、GPU が描き終わるまで待つ
  function timed(paint) {
    const from = performance.now();
    paint();
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, mask);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    return performance.now() - from;
  }
  for (let n = 0; n < 4; n++) timed(() => draw(0, 1, false, false, 1));
  export const keys = lineup().map(i => worlds[i].key);
  export async function firsts(key) {
    const i = lineup().find(one => worlds[one].key === key), rest = restOf(i), steps = [], found = [];
    const pictures = picturesOf(key);
    await pictures.all;
    // 絵を GPU へ送るのにかかる時間は、描き方とは関係がないので、先に送っておく
    timed(() => Object.values(pictures.images).forEach(image => mask.getContext('2d').drawImage(image, 0, 0)));
    for (let t = 0.004; t < rest; t += 0.0125) steps.push([t, t]);
    for (let idle = 0; idle < 3; idle += 0.12) steps.push([rest, rest + idle]);
    for (let t = rest + 0.006; t < 1; t += 0.0125) steps.push([t, t + 2.2]);
    for (const [t, now] of steps) {
      const took = timed(() => draw(i, t, false, false, now));
      if (took > ${SLOW_MS}) found.push([key, +t.toFixed(4), +now.toFixed(3), Math.round(took)]);
    }
    return found;
  }`);

for (const [set, side] of Object.entries(SETS)) {
  if (only.length && !only.includes(set)) continue;
  const code = await codeOf(set, side), { run, close } = await openChrome(bin);
  const all = [];
  try {
    for (const key of await run(`${code}\nlogos.keys`)) {
      const found = await run(`logos.firsts('${key}')`);
      all.push(...found.map(([name, t, now]) => [name, t, now]));
      if (found.length) console.log(set, key.padEnd(8), found.map(([, t, now, ms]) => `${t}${now > t ? `+${(now - t).toFixed(2)}` : ''} ${ms}ms`).join('  '));
    }
  } finally {
    await close();
  }
  writeFileSync(fileURLToPath(new URL(`../src/lib/ident/firsts/${set}.js`, import.meta.url)), `// Made by scripts/find-logo-firsts.mjs: the moments [logo, pose, living clock] at which something is
// drawn in a way that no logo before it has used. Do not edit by hand.
export const firsts = [
${all.map(one => `  ${JSON.stringify(one).replaceAll('"', "'").replaceAll(',', ', ')},`).join('\n')}
]
`);
  console.log(set, `${all.length} 個`);
}
