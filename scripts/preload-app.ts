import type { Plugin } from 'vite';

/**
 * 本体（App）は、入口のスクリプトが動いてから読み込まれる。その往復を待たずに済むよう、
 * 本体と、それが使うファイルを、HTML の時点で読み込み始める。
 */
export function preloadApp(): Plugin {
  return {
    name: 'preload-app',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle = {} }) {
        const chunks = Object.values(bundle).filter(file => file.type === 'chunk');
        const app = chunks.find(chunk => chunk.facadeModuleId?.replaceAll('\\', '/').endsWith('/src/App.tsx'));
        const entry = chunks.find(chunk => chunk.isEntry);
        if (!app || !entry) throw Error('App chunk missing');
        // 分割された共通部品の先にある記事や履歴も、次の往復を待たずに取りに行く。
        // dynamicImports はたどらない（表版・宇宙・ほかの世界を読み込まない）。
        const byName = new Map(chunks.map(chunk => [chunk.fileName, chunk]));
        const needed = new Set([app.fileName]);
        for (const name of needed) {
          for (const dep of byName.get(name)?.imports ?? []) if (dep !== entry.fileName) needed.add(dep);
        }
        const files = [...needed].filter(name => !html.includes(`href="./${name}"`));
        return html.replace('</head>', `${files.map(name => `  <link rel="modulepreload" crossorigin href="./${name}">\n`).join('')}  </head>`);
      },
    },
  };
}
