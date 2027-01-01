/** 試遊用の入口。公開先では普通のリンクと同じ扱いにする。 */
function entryOf(url: URL) {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  const file = import.meta.env.MODE === 'offline' && url.protocol === 'file:';
  if (!import.meta.env.DEV && !local && !file) return null;
  const params = url.protocol === 'file:' ? new URLSearchParams(url.hash.slice(1)) : url.searchParams;
  const entry = params.get('entry');
  return entry === 'omote' || entry === 'ura' ? entry : null;
}

// 最初の先読みと React の初期表示で同じ判定を使う。ワーカーでは入口を選ばない。
export const currentEntry = () => typeof window === 'undefined' || !window.location?.href ? null
  : entryOf(new URL(window.location.href));
export const previewEntry = currentEntry();

/** 謎解きを終えたとき・表に戻ったときも、そのまま再読み込みできるようにする。 */
export function entryAddress(href: string, open: boolean) {
  const url = new URL(href);
  const file = url.protocol === 'file:';
  const params = file ? new URLSearchParams(url.hash.slice(1)) : url.searchParams;
  params.set('entry', open ? 'ura' : 'omote');
  for (const key of ['work', 'analysis', 'world']) params.delete(key);
  if (file) url.hash = params.toString();
  return url;
}
