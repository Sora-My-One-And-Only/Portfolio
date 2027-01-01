import {createRoot} from 'react-dom/client';
import './index.css';
import './styles/compact.css';
import { compactGraphics } from './lib/graphics';
import { connected, localPreview } from './lib/reader-config';
import { enableAnalytics } from './lib/engagement';
import { loadFonts } from './lib/fonts';
import { hideLostCanvases } from './lib/lost-canvas';
import { localeOf } from './lib/navigation';
import { prepaint } from './lib/prepaint';
import { readUnsealed } from './lib/omote';
import { entryAddress, previewEntry } from './lib/preview-entry';
import { isWorld, worldOf } from './lib/worlds';
import { loadGate, loadOmote } from './components/entrances';
import { WORLD_SITES } from './components/worlds/sites';

const root = createRoot(document.getElementById('root')!);
const query = new URLSearchParams(location.search);
const hash = new URLSearchParams(location.hash.slice(1));
const code = query.get('code');
const failed = query.has('error') || hash.has('error') || hash.has('access_token');
const offline = localPreview && !connected;
const admin = (localPreview && query.has('insights')) || (connected && (query.has('admin') || Boolean(code) || failed));
loadFonts(admin ? 'zh' : localeOf(new URL(location.href)));
if (admin) {
  if (connected) history.replaceState(null, '', location.pathname + '?admin');
  document.title = '访问统计 · Sora';
  document.documentElement.lang = 'zh-CN';
  document.head.append(Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex,nofollow' }));
  if (window.top !== window.self) {
    root.render(<p>请在独立窗口打开管理后台。</p>);
  } else void import('./components/admin/Insights').then(({ default: Insights }) =>
    root.render(<Insights code={code} failed={failed} offline={offline} />));
} else {
  document.documentElement.toggleAttribute('data-compact', compactGraphics());
  if (!previewEntry) enableAnalytics();
  hideLostCanvases();
  const params = location.protocol === 'file:' ? hash : query;
  // 表の試遊リンクに以前の世界や記事の指定が残っていても表から始める。
  if (previewEntry === 'omote' && ['world', 'work', 'analysis'].some(key => params.has(key))) {
    history.replaceState(history.state, '', entryAddress(location.href, false));
  }
  const reading = previewEntry !== 'omote' && (params.has('work') || params.has('analysis'));
  const app = import('./App');
  // 本体を待たずに、いま開く画面だけを並行して読みこむ。未開封の ?world= は表版のまま。
  if (!reading) {
    const place = worldOf(location.href);
    if (!readUnsealed()) void loadOmote().catch(() => {});
    else if (isWorld(place)) void WORLD_SITES[place]().catch(() => {});
    else if (!place && !(import.meta.env.DEV && location.hash.includes('open'))) void loadGate().catch(() => {});
  }
  void app.then(({ default: App }) => {
    root.render(<App />);
    void prepaint(reading, () => import('./lib/sound').then(({ soundFX }) => soundFX.open()));
  });
}
