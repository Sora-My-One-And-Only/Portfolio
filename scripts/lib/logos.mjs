// 標志を描くコードを、ページの中でそのまま動かせる 1 本にまとめる（shoot-emblems と find-logo-firsts が使う）。
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

/** 絵で描く標志の、絵の場所（new URL(…, import.meta.url)）を、絵そのものに替える。まとめた 1 本のコードには、もとの場所がないため */
const inline = {
  name: 'inline-pictures',
  setup({ onLoad }) {
    onLoad({ filter: /ident[\\/]editions[\\/].*\.js$/ }, ({ path }) => ({
      contents: readFileSync(path, 'utf8').replace(/new URL\('([^']+\.webp)',\s*import\.meta\.url\)\.href/g, (_, file) => `'data:image/webp;base64,${readFileSync(join(dirname(path), file)).toString('base64')}'`),
    }));
  },
};

/** contents は、まとめる入口のコード（場所は、サイトの一番上から）。書き出したものは、logos という名前で呼べる */
export async function bundleLogos(contents) {
  const { outputFiles: [{ text }] } = await build({
    stdin: { contents, resolveDir: fileURLToPath(new URL('../../', import.meta.url)) },
    bundle: true, write: false, format: 'iife', globalName: 'logos', plugins: [inline],
  });
  return text;
}
