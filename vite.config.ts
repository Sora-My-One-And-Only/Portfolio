import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwindcss(), mode === 'offline' && {
    name: 'offline-preview',
    // file:// でも読み込めるように JS をインライン化する。画像の基準パスは元の JS の位置に保つ。
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const entry = Object.values(ctx.bundle ?? {}).find(chunk => chunk.type === 'chunk' && chunk.isEntry);
        if (!entry || entry.type !== 'chunk') throw new Error('Preview script missing');
        const code = entry.code.replaceAll('import.meta.url', `new URL('./${entry.fileName}', document.baseURI).href`)
          .replace(/<\/script/gi, '<\\/script');
        return html.replace(/<script type="module"[^>]*src="[^"]+"><\/script>/, () => `<script type="module">${code}</script>`)
          .replace('<link rel="stylesheet" crossorigin href=', '<link rel="stylesheet" href=')
          .replace(/<link [^>]*href="https:\/\/fonts\.[^>]*>/g, '');
      },
    },
  }],
  build: mode === 'offline' ? {
    outDir: 'build/reader',
    rolldownOptions: { output: { codeSplitting: false } },
  } : {},
  define: mode === 'offline' ? {
    'import.meta.env.VITE_SUPABASE_URL': '""',
    'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': '""',
    'import.meta.env.VITE_CF_BEACON_TOKEN': '""',
    'import.meta.env.VITE_READER_REPORT_URL': '""',
    'import.meta.env.VITE_READER_TRAFFIC_URL': '""',
  } : {},
}));
