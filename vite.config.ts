import { preloadApp } from './scripts/preload-app.ts';
import { offlineMedia } from './scripts/offline-media.ts';
import { previewEntries } from './scripts/preview-entries.ts';
import { WORLD_IDS } from './src/lib/worlds.ts';
import { readerIndex } from './scripts/reader-index.ts';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { defineConfig, loadEnv, type Plugin } from 'vite';

function securityPolicy(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const backend = env.VITE_SUPABASE_URL?.replace(/\/$/, '') ?? '';
  if (backend && !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(backend)) throw Error('Invalid Supabase endpoint');
  if (env.VITE_SUPABASE_PUBLISHABLE_KEY && !env.VITE_SUPABASE_PUBLISHABLE_KEY.startsWith('sb_publishable_')) {
    throw Error('Only publishable keys can be bundled');
  }
  if (env.VITE_TURNSTILE_SITE_KEY && !/^0x[\w-]{20,26}$/.test(env.VITE_TURNSTILE_SITE_KEY)) {
    throw Error('Expected a Turnstile public site key');
  }
  return {
    name: 'portfolio-production-policy',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        // GitHub Pages ではレスポンスヘッダーを指定できないため、先頭に CSP を挿入する。
        const theme = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
        if (!theme) throw Error('Missing theme bootstrap');
        const hash = createHash('sha256').update(theme.replace(/\r\n/g, '\n')).digest('base64');
        const rules = [
          "default-src 'self'", "base-uri 'none'", "object-src 'none'", "form-action 'self'",
          `script-src 'self' 'sha256-${hash}' https://static.cloudflareinsights.com https://challenges.cloudflare.com`,
          "script-src-attr 'none'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data: blob:",
          "frame-src 'self' https://challenges.cloudflare.com",
          `connect-src 'self' https://cloudflareinsights.com https://challenges.cloudflare.com https://get.geojs.io https://api.open-meteo.com ${backend}`,
          "upgrade-insecure-requests",
        ];
        return html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${rules.join('; ')}" />`);
      },
    },
  };
}

function offlinePreview(): Plugin {
  return {
    name: 'offline-preview',
    // file:// でも読み込めるように JS をインライン化する。画像の基準パスは元の JS の位置に保つ。
    // preload の置換が終わった最終成果物を使う。
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const html = bundle['index.html'];
        if (html?.type !== 'asset' || typeof html.source !== 'string') throw new Error('Preview HTML missing');
        const entry = Object.values(bundle).find(chunk => chunk.type === 'chunk' && chunk.isEntry);
        if (!entry || entry.type !== 'chunk') throw new Error('Preview script missing');
        const media = offlineMedia(bundle, (fileName, source) => this.emitFile({ type: 'asset', fileName, source }));
        const code = media + entry.code.replaceAll('import.meta.url', `new URL('./${entry.fileName}', document.baseURI).href`)
          .replace(/<\/script/gi, '<\\/script');
        html.source = html.source.replace(/<script type="module"[^>]*src="[^"]+"><\/script>/, () => `<script type="module">${code}</script>`)
          .replace('<link rel="stylesheet" crossorigin href=', '<link rel="stylesheet" href=')
          .replace(/<link [^>]*href="https:\/\/fonts\.[^>]*>/g, '');
        if (!html.source.includes('<script type="module">') || html.source.includes('__VITE_PRELOAD__')) {
          throw new Error('Incomplete offline bundle');
        }
        // インライン化した JS は別ファイルとして配布しない。
        delete bundle[entry.fileName];
      },
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: './',
  // Generated preview copies can contain the whole site. Rebuilding one
  // must not reload an open gate or restart its WebGL contexts.
  server: { watch: { ignored: ['**/.aistudio/**', '**/build/**'] } },
  worker: { format: 'es' },
  plugins: [
    react(),
    tailwindcss(),
    previewEntries(mode),
    mode === 'production' && readerIndex(),
    mode === 'production' && preloadApp(),
    mode === 'production' && securityPolicy(mode),
    mode === 'offline' && offlinePreview(),
  ],
  build: mode === 'offline' ? {
    outDir: 'build/reader',
    rolldownOptions: { output: { codeSplitting: false } },
  } : {
    // 小さな絵とモデルも、data: の URL にしない。fetch で読むと、上の CSP（connect-src）に止められて、世界の場面がまるごと出なくなる
    assetsInlineLimit: file => (/\.(pack|webp)$/.test(file) || /[/\\]street[/\\]\d+\.png$/.test(file) ? false : undefined),
    // 毎日同期する履歴と、変更頻度の低い記事・作品を別々にキャッシュする。
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // 直行なら小さな 1 組だけ。表紙でも 42 ファイルを別々に取らずに済む。
            ...['flat', 'editions'].flatMap(set => Array.from({ length: Math.ceil(WORLD_IDS.length / 6) }, (_, i) => {
              const names = WORLD_IDS.slice(i * 6, i * 6 + 6).filter(key => key !== 'arcane');
              return {
                name: `marks-${set}-${i}`,
                test: new RegExp(`/lib/ident/${set === 'editions' ? '(editions|tables)' : set}/(${names.join('|')})(?:-[a-z]+)?\\.js$`),
                includeDependenciesRecursively: false,
              };
            })),
            { name: 'play-history', test: /\/content\/generated\/play-history\.json$/ },
            { name: 'editorial', test: /\/content\/(analysis|ideas|works|interests)\// },
            // 入口と世界の両方が使う小さな部品を、別々に取りに行かない。
            { name: 'icons', test: /\/node_modules\/lucide-react\/|\/src\/(lib\/mark-shape\.ts|components\/common\/StudioMark\.tsx)$/, includeDependenciesRecursively: false },
            // 管理画面が共有する入口を先に分ける。本体が必ず使う依存先をまとめる。
            { name: 'start', test: /\/src\/main\.tsx$/ },
            { name: 'reader', test: /\/src\/(components\/(layout\/\w+|worlds\/WorldSite|home\/\w+|analysis\/GameAnalysisSection)\.tsx|hooks\/use(Navigation|SectionScroll|SiteSettings|Omote|World)\.ts)$/ },
          ],
        },
      },
    },
  },
  define: mode === 'offline' ? {
    'import.meta.env.VITE_TURNSTILE_SITE_KEY': '""',
    'import.meta.env.VITE_SUPABASE_URL': '""',
    'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': '""',
    'import.meta.env.VITE_CF_BEACON_TOKEN': '""',
    'import.meta.env.VITE_READER_REPORT_URL': '""',
    'import.meta.env.VITE_READER_TRAFFIC_URL': '""',
  } : {},
}));
