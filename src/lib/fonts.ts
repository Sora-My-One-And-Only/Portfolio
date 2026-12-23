import type { Locale } from '../content/interface-copy';

/**
 * Google Fonts の一覧。日本語と中国語の一覧は大きいので、分けて読み込む。
 * 太さを「400..500;700」のようにまとめて頼むと、一覧が小さくなる（字の形のファイルは、もともと全部の太さで共通）。
 * 間を空けた所（ゴシックの 600、明朝の 500）は、これまでどおり、近い太さで表示される。
 */
const LATIN = 'Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Sora:wght@300;400;600;700';
const cjk = (region: 'JP' | 'SC') => `Noto+Sans+${region}:wght@400..500;700&family=Noto+Serif+${region}:wght@400;600..700`;

/** スクリプトから足した一覧は、読み終わるのを待たずに画面が出る。届くまでは、端末の書体で読める */
function addSheet(families: string) {
  const href = `https://fonts.googleapis.com/css2?family=${families}&display=swap`;
  document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href }));
}

/** 書体を読み込む。使っている言語の分を先に、もう片方（足りない字を補う分）は、ページが開き終わってから */
export function loadFonts(locale: Locale) {
  // オフライン版は、外部のファイルを読まない。
  if (import.meta.env.MODE === 'offline') return;
  const [first, second] = locale === 'zh' ? [cjk('SC'), cjk('JP')] : [cjk('JP'), cjk('SC')];
  addSheet(LATIN);
  addSheet(first);
  const later = () => window.setTimeout(() => addSheet(second), 1500);
  if (document.readyState === 'complete') later();
  else window.addEventListener('load', later, { once: true });
}
