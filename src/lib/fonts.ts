import type { Locale } from '../content/interface-copy';
import type { WorldId } from './worlds';

/**
 * Google Fonts の一覧。日本語と中国語の一覧は大きいので、分けて読み込む。
 * 太さを「400..500;700」のようにまとめて頼むと、一覧が小さくなる（字の形のファイルは、もともと全部の太さで共通）。
 * 間を空けた所（ゴシックの 600、明朝の 500）は、これまでどおり、近い太さで表示される。
 */
const LATIN = 'Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Sora:wght@300;400;600;700';
const cjk = (region: 'JP' | 'SC') => `Noto+Sans+${region}:wght@400..500;700&family=Noto+Serif+${region}:wght@400;600..700`;

/** スクリプトから足した一覧は、読み終わるのを待たずに画面が出る。届くまでは、端末の書体で読める */
const added = new Set<string>();
function addSheet(families: string) {
  if (added.has(families)) return;
  added.add(families);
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

/** ゲームの世界ごとの書体。その世界に入るときだけ読み込む */
const WORLD_FONTS: Record<WorldId, (locale: Locale) => string> = {
  // 標志の細い SORA に合わせた、細い幾何学の書体
  strand: (locale) => `Jost:wght@300;400;500&family=Barlow+Condensed:wght@400;500;600&family=Noto+Sans+${locale === 'zh' ? 'SC' : 'JP'}:wght@300`,
  // 角ばった書体。漢字は、日本語と中国語で、それぞれ太く角ばったものにする
  cyber: (locale) => `Chakra+Petch:wght@500;600;700&family=${locale === 'zh' ? 'ZCOOL+QingKe+HuangYou' : 'Dela+Gothic+One'}`,
  // 試験室の札の、細くて縦長の大きな数字
  portal: (locale) => `Archivo:wdth,wght@62..100,100..700&family=IBM+Plex+Mono:wght@400;500${locale === 'zh' ? '' : '&family=Zen+Kaku+Gothic+New:wght@400;500;700'}`,
  // 手作りの看板のような、丸みのある書体
  outer: (locale) => `Federo&family=Space+Mono&family=${locale === 'zh' ? 'ZCOOL+XiaoWei' : 'Kaisei+Tokumin&family=Zen+Maru+Gothic:wght@400;700'}`,
  // ドットの書体。中国語のドットの書体はないので、見出しは PixelText が作る
  well: () => 'Jersey+10&family=DotGothic16',
  ring: (locale) => `Cormorant+Garamond:wght@400;500;600${locale === 'zh' ? '&family=Noto+Serif+SC:wght@400;500' : '&family=Shippori+Mincho:wght@400;500'}`,
  sky: (locale) => `Playfair+Display:ital,wght@0,500;0,700;1,700${locale === 'zh' ? '&family=Noto+Serif+SC:wght@500;700' : '&family=Zen+Old+Mincho:wght@500;700'}`,
  kratos: (locale) => `Metamorphous&family=Noto+Sans+Runic${locale === 'zh' ? '&family=Noto+Serif+SC:wght@900' : '&family=Zen+Antique&family=Zen+Kaku+Gothic+New:wght@400;700'}`,
  // 手で切り抜いたフェルトのような、丸くて太い書体
  pair: (locale) => `Baloo+2:wght@700;800&family=${locale === 'zh' ? 'ZCOOL+KuaiLe' : 'Mochiy+Pop+One&family=M+PLUS+Rounded+1c:wght@400;500;700'}`,
  // 石に刻んだような、幅の広い大文字
  rift: (locale) => `Cinzel:wght@700;800${locale === 'zh' ? '' : '&family=Shippori+Mincho+B1:wght@700;800'}`,
  // リメイクの画面の文字のような、細くてすっきりしたゴシック
  rebirth: (locale) => `Encode+Sans+Semi+Condensed:wght@300;400;600&family=Noto+Sans+${locale === 'zh' ? 'SC' : 'JP'}:wght@300`,
  // 画面の文字は細長いゴシック、書類はタイプライター。漢字は明朝
  rescue: (locale) => `Roboto+Condensed:wght@300;400;600&family=Special+Elite&family=${locale === 'zh' ? 'Noto+Serif+SC:wght@500' : 'Shippori+Mincho:wght@500'}`,
  // 画面の文字は、間を広く取った細いゴシック。手帳は、鉛筆の手書き
  last: (locale) => `Jost:wght@300;400;500&family=Noto+Sans+${locale === 'zh' ? 'SC' : 'JP'}:wght@300`,
};

export function loadWorldFonts(world: WorldId, locale: Locale) {
  if (import.meta.env.MODE !== 'offline') addSheet(WORLD_FONTS[world](locale));
}
