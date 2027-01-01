import type { Connect, Plugin } from 'vite';
import { worlds } from '../src/lib/ident/catalog.js';
import { WORLD_IDS } from '../src/lib/worlds.ts';

// 入口と各世界を軽いリンク集にまとめる。選ぶまでは本体も世界の素材も読み込まない。
function directory(offline: boolean) {
  const home = offline ? './index.html' : './';
  const base = home + (offline ? '#' : '?') + 'entry=';
  const names = new Map(worlds.map(world => [world.key, world.name]));
  names.set('last', '最后生还者');
  names.set('wilds', '怪物猎人：荒野');
  const others = WORLD_IDS.filter(id => id !== 'last' && id !== 'wilds');
  const ids = ['last', 'wilds', 'sora', ...others.sort((a, b) => names.get(a)!.localeCompare(names.get(b)!, 'en'))];
  const links = ids.map(id => {
    const title = (names.get(id) ?? id).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
    return `<a href="${base}ura&amp;world=${id}"><span>${title}</span><code>${id}</code></a>`;
  });
  return `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>测试入口 · Sora Studio</title>
<style>
*{box-sizing:border-box}
body{margin:0 auto;padding:clamp(22px,5vw,64px) 5vw;max-width:1220px;background:#f6f5ef;color:#193e3b;font:15px/1.5 system-ui,sans-serif}
header,section a,h2{display:flex;justify-content:space-between;align-items:center;gap:12px}
h1,h2{margin:0;font-size:20px}h2{font-size:16px;margin:34px 0 12px}
header a,code{font:13px ui-monospace,monospace;color:#576b66}
nav,section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,292px),1fr));gap:10px}
nav{margin:22px 0 10px}
nav a,section a{border-radius:12px;text-decoration:none;background:#fff;color:inherit;padding:14px 18px;border:1px solid #d8ddd5}
nav a{padding:24px;background:#f6e5c9;border:0}
nav a+a{background:#193e3b;color:#fff}
strong{display:block;font-size:26px;margin-bottom:6px}
strong:after{content:"↗";float:right;font-weight:400}
a:hover,a:focus-visible{outline:3px solid #ce7138;outline-offset:1px}
p{margin:0;color:#576b66;font-size:13px}
</style>
<header><h1>Sora Studio · 测试入口</h1><a href="${home}">普通入口</a></header>
<nav>
  <a href="${base}omote"><strong>表页面</strong>打开谜题，测试解谜流程</a>
  <a href="${base}ura"><strong>里页面</strong>跳过解谜，进入宇宙入口</a>
</nav>
<p>解谜进度与普通入口分开保存。可收藏直达链接，刷新后仍在所选页面。</p>
${offline ? '<p>离线打开时，浏览器可能会拦截 3D 场景和音频。测试完整效果请从项目目录运行「测试入口.cmd」。</p>' : ''}
<h2>页面直达 <code>${ids.length} PAGES</code></h2>
<section>${links.join('\n')}</section>
</html>`;
}

const entries = new Map([['/omote.html', 'omote'], ['/ura.html', 'ura']]);

export function previewEntries(mode: string): Plugin {
  const serve: Connect.NextHandleFunction = (req, res, next) => {
    const path = req.url?.split('?', 1)[0] ?? '';
    const entry = entries.get(path);
    if (!entry && path !== '/test.html') return next();
    res.setHeader('Cache-Control', 'no-store');
    if (entry) {
      const url = new URL(req.url!, 'http://localhost');
      url.searchParams.set('entry', entry);
      res.writeHead(302, { Location: './' + url.search });
      return res.end();
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Portfolio-Preview', 'sora');
    res.end(directory(false));
  };
  return {
    name: 'portfolio-preview-entries',
    configureServer(server) { server.middlewares.use(serve); },
    configurePreviewServer(server) { server.middlewares.use(serve); },
    generateBundle() {
      if (mode !== 'offline') return;
      const base = './index.html#entry=';
      this.emitFile({ type: 'asset', fileName: 'test.html', source: directory(true) });
      for (const [path, entry] of entries) {
        const href = base + entry;
        const source = `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${href}"><a href="${href}">打开测试页</a>`;
        this.emitFile({ type: 'asset', fileName: path.slice(1), source });
      }
    },
  };
}
