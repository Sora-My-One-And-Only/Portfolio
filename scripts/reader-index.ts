import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import type { Plugin } from 'vite';

// 本番の管理画面には ID と見出しだけを渡す。開発中は通常のモジュールで HMR を維持する。
export function readerIndex(): Plugin {
  return {
    name: 'reader-title-index',
    enforce: 'pre',
    apply: 'build',
    async load(id) {
      if (!id.endsWith('/src/content/reader-titles.ts')) return null;
      const result = await build({
        entryPoints: [id],
        bundle: true,
        write: false,
        format: 'esm',
        metafile: true,
        define: {
          'import.meta.url': JSON.stringify(pathToFileURL(id).href),
          'import.meta.env.DEV': 'false',
        },
      });
      for (const input of Object.keys(result.metafile.inputs)) this.addWatchFile(input);
      const source = Buffer.from(result.outputFiles[0].contents).toString('base64');
      const { titles } = await import('data:text/javascript;base64,' + source);
      return 'export const titles = new Map(' + JSON.stringify([...titles]) + ');';
    },
  };
}
