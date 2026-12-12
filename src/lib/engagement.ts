import type { Locale } from '../content/interface-copy';

export type Item = `${'analysis' | 'work' | 'idea' | 'photo' | 'deck'}:${string}`;
export type Reaction = 'like';
export type Stats = { item: Item; views: number; finished: number } & Record<Reaction, number>;

const prefix = 'sora-reader-v1:';
const memory = new Map<string, string>();
export const localPreview = import.meta.env.MODE === 'offline' ||
  (import.meta.env.DEV && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname));

// ストレージが制限された環境では、タブを閉じるまでメモリだけで動かす。
export function read(key: string, session = false) {
  const name = prefix + key;
  if (memory.has(name)) return memory.get(name)!;
  try {
    return (session ? sessionStorage : localStorage).getItem(name) ?? '';
  } catch { return ''; }
}

export function write(key: string, value: string, session = false) {
  const name = prefix + key;
  try {
    (session ? sessionStorage : localStorage).setItem(name, value);
    memory.delete(name);
    return true;
  } catch {
    memory.set(name, value);
    return false;
  }
}

export function itemLink(item: Item, locale: Locale) {
  const url = location.protocol === 'file:'
    ? new URL('https://sora-my-one-and-only.github.io/Portfolio/')
    : new URL(location.pathname, location.origin);
  const [kind, id] = item.split(':');
  url.searchParams.set(kind, id);
  url.searchParams.set('lang', locale);
  return url.href;
}

export const url = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '');
export const apiKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const connected = import.meta.env.MODE !== 'development' && Boolean(/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) && apiKey?.startsWith('sb_publishable_'));
const scope = connected ? url + ':' : 'local:';

export function reactionKey(action: Reaction, item: Item) {
  return scope + action + ':' + item;
}

export function visitSource(referrer: string, query: string) {
  if (new URLSearchParams(query).get('utm_source') === 'qr') return 'qr';
  if (!referrer) return 'direct';
  try {
    const host = new URL(referrer).hostname;
    if (host === location.hostname) return 'direct';
    if (/(^|\.)github\.com$/.test(host)) return 'github';
    if (/(^|\.)(google|bing|yahoo|duckduckgo|baidu)\.(com|co\.jp|jp|cn|net)$/.test(host)) return 'search';
    if (/(^|\.)(x\.com|t\.co|twitter\.com|instagram\.com|linkedin\.com|facebook\.com|line\.me)$/.test(host)) return 'social';
  } catch { return 'direct'; }
  return 'other';
}

async function recordVisit() {
  const seen = scope + 'entry';
  if (read(seen, true)) return;
  const response = await fetch(url + '/rest/v1/rpc/portfolio_visit', {
    method: 'POST', headers: { apikey: apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_token: identifier(scope + 'tab', true), p_source: visitSource(document.referrer, location.search) }),
    referrerPolicy: 'no-referrer', keepalive: true, signal: AbortSignal.timeout(5500),
  });
  if (response.ok) write(seen, '1', true);
}

export function enableAnalytics() {
  if (!import.meta.env.PROD || navigator.doNotTrack === '1') return;
  if (connected) void recordVisit().catch(() => {});
  const token = import.meta.env.VITE_CF_BEACON_TOKEN;
  if (!/^[0-9a-f]{32}$/i.test(token)) return;
  const script = document.createElement('script');
  script.type = 'module';
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.dataset.cfBeacon = JSON.stringify({ token });
  script.async = true;
  document.head.appendChild(script);
}

// 項目ごとのランダムな識別子。異なる作品・記事をまたいで訪問者を追跡しない。
function identifier(key: string, session: boolean) {
  let id = read(key, session);
  if (!id) {
    id = crypto.randomUUID();
    write(key, id, session);
  }
  return id;
}

async function record(item: Item, action: Reaction | 'view' | 'finish', active: boolean) {
  const visit = action === 'view' || action === 'finish';
  try {
    const token = identifier((visit ? 'visit:' : 'vote:') + item, visit);
    const response = await fetch(url + '/rest/v1/rpc/portfolio_record', {
      method: 'POST',
      headers: { apikey: apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_item: item, p_action: action, p_token: token, p_active: active }),
      signal: AbortSignal.timeout(5500),
      keepalive: true,
      referrerPolicy: 'no-referrer',
    });
    return response.ok;
  } catch { return false; }
}

export async function reactTo(item: Item, reaction: Reaction, active: boolean) {
  if (connected && !await record(item, reaction, active)) return 'failed';
  const stored = write(reactionKey(reaction, item), active ? '1' : '');
  return connected ? 'sent' : stored ? 'local' : 'temporary';
}

// 同一タブの再訪や再読み込みを重複集計しない。
export function visit(item: Item, finished = false) {
  const action = finished ? 'finish' : 'view';
  const key = action + ':' + item;
  if (!finished) write('recent:' + item, String(Date.now()));
  const seen = scope + 'seen:' + key;
  if (read(seen, true)) return;
  write(seen, '1', true);
  if (connected && navigator.doNotTrack !== '1') {
    void record(item, action, true).then(ok => {
      if (!ok) write(seen, '', true);
    });
  } else if (!connected && localPreview) {
    write(key, String(Number(read(key)) + 1));
  }
}

export function localStats(items: Item[]): Stats[] {
  return items.map(item => ({
    item, views: Number(read('view:' + item)), finished: Number(read('finish:' + item)),
    like: Number(read(reactionKey('like', item))),
  })).filter(r => r.views || r.like);
}
