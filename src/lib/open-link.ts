import { saveUnsealed } from './omote';

/** アドレスの終わりに付ける合言葉 */
const WORD = 'open';

/** 合言葉を取ったあとのアドレス。付いていなければ null */
export function withoutOpen(href: string) {
  const url = new URL(href);
  const words = url.hash.slice(1).split('&');
  if (!words.includes(WORD)) return null;
  url.hash = words.filter(word => word !== WORD).join('&');
  return url;
}

/**
 * アドレスの終わりに #open を付けて開くと、謎解きをとばして里版が開く（?world=sora#open なら、いつものサイトの表紙、?world=mgs#open なら、その世界）。
 * 作者が、直したところをすぐ確かめるためのもので、サイトの中には書かない。解き終えたのと同じなので、その端末では、次からも開いたままになる。
 * 済んだら、合言葉をアドレスから消す：残すと、表版へ戻しても、読み込み直すたびに開いてしまう
 */
export function takeOpenLink() {
  const plain = withoutOpen(location.href);
  if (!plain) return;
  saveUnsealed(true);
  history.replaceState(history.state, '', plain);
}

/** 開いているページのアドレスに書き足しても、ブラウザは読み込み直さないので、こちらで読み込み直す */
export function watchOpenLink() {
  const reload = () => { if (withoutOpen(location.href)) location.reload(); };
  window.addEventListener('hashchange', reload);
  return () => window.removeEventListener('hashchange', reload);
}
