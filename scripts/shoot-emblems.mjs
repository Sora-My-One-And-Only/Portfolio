// 標志の、整った姿を 1 枚ずつ絵にする（src/assets/emblems/）。large は、幕切れで次々とめくれる標志（lib/finale/reel.ts）、small は、入口の、宇宙を外から見る画面（components/cover/starmap/）で使う。
// 何枚もその場で組み立てると、何秒も画面がつかえるので、先に絵にしておく。標志を足したり、形を変えたりしたら、もう一度動かす。
// 使い方: node scripts/shoot-emblems.mjs <Chrome の場所> [版の名前...]
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildSync } from 'esbuild';

const [chrome, ...only] = process.argv.slice(2);
if (!chrome) throw Error('Chrome の場所を渡してください');
const root = fileURLToPath(new URL('../', import.meta.url));
const out = join(root, 'src/assets/emblems');
/** 絵の 1 辺。縮めて描いても輪郭が荒れないよう、大きく描いてから縮める */
const SIDE = 1024;
const SIZES = { large: 512, small: 192 };

const code = buildSync({
  stdin: {
    contents: `
      import { loop, projector, restOf } from './src/lib/ident/studio.js';
      import { worlds } from './src/lib/ident/catalog.js';
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = ${SIDE};
      const project = projector(canvas);
      const only = ${JSON.stringify(only)};
      for (const i of loop().slice(0, -1)) {
        const key = worlds[i].key;
        if (only.length && !only.includes(key)) continue;
        project(i, restOf(i), 0, false, 0);
        for (const [size, side] of Object.entries(${JSON.stringify(SIZES)})) {
          const small = document.createElement('canvas');
          small.width = small.height = side;
          const pen = small.getContext('2d');
          pen.imageSmoothingQuality = 'high';
          pen.drawImage(canvas, 0, 0, side, side);
          document.body.append(Object.assign(document.createElement('p'), { textContent: size + '/' + key + ' ' + small.toDataURL('image/webp', 0.8) }));
        }
      }`,
    resolveDir: root,
  },
  bundle: true, write: false, format: 'iife',
}).outputFiles[0].text;

const work = mkdtempSync(join(tmpdir(), 'emblems-'));
try {
  const page = join(work, 'page.html');
  writeFileSync(page, `<!doctype html><meta charset="utf-8"><body><script>${code.replaceAll('</script', '<\\/script')}</script>`);
  const dom = execFileSync(chrome, ['--headless=new', '--no-first-run', `--user-data-dir=${join(work, 'profile')}`, '--dump-dom', pathToFileURL(page).href], { encoding: 'utf8', maxBuffer: 1 << 28 });
  for (const size of Object.keys(SIZES)) mkdirSync(join(out, size), { recursive: true });
  let count = 0;
  for (const [, name, data] of dom.matchAll(/<p>([\w/]+) data:image\/webp;base64,([^<]+)<\/p>/g)) {
    writeFileSync(join(out, `${name}.webp`), Buffer.from(data, 'base64'));
    count++;
  }
  console.log(`${count} 枚`);
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
