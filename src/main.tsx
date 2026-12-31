import {createRoot} from 'react-dom/client';
import './index.css';
import { connected, localPreview } from './lib/reader-config';
import { enableAnalytics } from './lib/engagement';
import { loadFonts } from './lib/fonts';
import { hideLostCanvases } from './lib/lost-canvas';
import { localeOf } from './lib/navigation';
import { prepaint } from './lib/prepaint';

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
  enableAnalytics();
  hideLostCanvases();
  void import('./App').then(({ default: App }) => {
    root.render(<App />);
    void prepaint(query.has('work') || query.has('analysis'), () => import('./lib/sound').then(({ soundFX }) => soundFX.open()));
  });
}
