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
        const files = [app.fileName, ...app.imports].filter(name => name !== entry.fileName);
        return html.replace('</head>', `${files.map(name => `  <link rel="modulepreload" crossorigin href="./${name}">\n`).join('')}  </head>`);
      },
    },
  };
}
