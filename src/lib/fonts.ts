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
const added = new Map<string, Promise<void>>();
function addSheet(families: string) {
  const previous = added.get(families);
  if (previous) return previous;
  const href = `https://fonts.googleapis.com/css2?family=${families}&display=swap`;
  const ready = new Promise<void>(resolve => {
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
    link.onload = link.onerror = () => resolve();
    document.head.append(link);
  });
  added.set(families, ready);
  return ready;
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

/** 設定資料集（トップページ）に載せる作品の題名。企画書の表紙と同じ書体を、使う字の分だけ読み込む（1 書体 数 KB） */
export function loadTitleFonts() {
  if (import.meta.env.MODE !== 'offline') addSheet('Cinzel+Decorative:wght@700&family=Cinzel:wght@700&family=Rye&text=ARCHNEILOSUDPTYBK');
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
  ghost: (locale) => ({ ja: 'Yuji+Boku&family=Shippori+Antique+B1&family=Marcellus', zh: 'Ma+Shan+Zheng&family=Marcellus&family=Noto+Serif+SC:wght@500;700', en: 'Marcellus&family=Alegreya+Sans:wght@400;500;700' })[locale],
  astro: (locale) => ({ ja: 'LINE+Seed+JP:wght@400;700;800&family=Righteous', zh: 'Noto+Sans+SC:wght@400;500;700;900&family=LINE+Seed+JP:wght@700;800&family=Righteous', en: 'LINE+Seed+JP:wght@400;700;800&family=Righteous' })[locale],
  persona: (locale) => ({ ja: 'Reggae+One&family=Dela+Gothic+One&family=Noto+Sans+JP:wght@900&family=Noto+Serif+JP:wght@900&family=Anton&family=Bowlby+One&family=Alfa+Slab+One', zh: 'Noto+Sans+SC:wght@500;700;900&family=Noto+Serif+SC:wght@900&family=ZCOOL+QingKe+HuangYou&family=Anton&family=Bowlby+One&family=Alfa+Slab+One', en: 'Schibsted+Grotesk:wght@500;700;900&family=Anton&family=Bowlby+One&family=Alfa+Slab+One&family=Abril+Fatface' })[locale],
  nier: (locale) => ({ ja: 'Murecho:wght@300;400;600&family=Figtree:wght@300;400;600', zh: 'Noto+Sans+SC:wght@300;400;500;700&family=Figtree:wght@300;400;600', en: 'Figtree:wght@300;400;600' })[locale],
  zelda: (locale) => ({ ja: 'Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700', zh: 'Noto+Serif+SC:wght@600;900&family=Noto+Sans+SC:wght@400;500;700', en: 'Inknut+Antiqua:wght@600;700&family=Alegreya+Sans:wght@400;500;700' })[locale],
  xvi: (locale) => ({ ja: 'Zen+Old+Mincho:wght@400;500;700', zh: 'Noto+Serif+SC:wght@300;500;700', en: 'Imbue:opsz,wght@10..100,300..600&family=Spectral:wght@400;500;600' })[locale],
  dive: (locale) => ({ ja: 'M+PLUS+1p:wght@500;700;900&family=Goldman:wght@700', zh: 'Noto+Sans+SC:wght@500;700;900&family=Goldman:wght@700', en: 'Goldman:wght@400;700&family=Barlow:wght@500;600;700' })[locale],
  arc: (locale) => ({ ja: 'Zen+Kaku+Gothic+New:wght@500;700;900&family=League+Spartan:wght@600;700;800', zh: 'Noto+Sans+SC:wght@500;700;900&family=League+Spartan:wght@600;700;800', en: 'League+Spartan:wght@500;600;700;800&family=Hanken+Grotesk:wght@500;600;700' })[locale],
  scarlet: (locale) => ({ ja: 'IBM+Plex+Sans+JP:wght@300;400;500;600&family=Saira:wdth,wght@75..125,300..600', zh: 'Noto+Sans+SC:wght@300;400;500;600&family=Saira:wdth,wght@75..125,300..600', en: 'Saira:wdth,wght@75..125,300..600' })[locale],
  ryza: (locale) => ({ ja: 'Kaisei+Decol:wght@400;500;700&family=Kiwi+Maru:wght@300;400;500', zh: 'Noto+Sans+SC:wght@300;400;500;700&family=Noto+Serif+SC:wght@500;700;900', en: 'Almendra:wght@400;700&family=Vollkorn:ital,wght@0,400..700;1,400..700' })[locale],
  walk: (locale) => ({ ja: 'Potta+One&family=Zen+Kaku+Gothic+Antique:wght@400;500;700', zh: 'LXGW+Marker+Gothic&family=Noto+Sans+SC:wght@400;500;700', en: 'Besley:wght@500..900&family=Bricolage+Grotesque:opsz,wght@12..96,300..700' })[locale],
  gta6: (locale) => ({ ja: 'RocknRoll+One&family=BIZ+UDPGothic:wght@400;700&family=Bungee', zh: 'Noto+Sans+SC:wght@400;500;700;900&family=Bungee', en: 'Bungee&family=Lexend:wght@300..700' })[locale],
  rdr2: (locale) => ({ ja: 'WDXL+Lubrifont+JP+N&family=BIZ+UDPMincho:wght@400;700&family=Zen+Kurenaido', zh: 'WDXL+Lubrifont+SC&family=Noto+Serif+SC:wght@500;700&family=Long+Cang', en: 'Londrina+Solid:wght@900&family=Zilla+Slab:wght@400;600;700&family=Reenie+Beanie' })[locale],
  wilds: (locale) => ({ ja: 'New+Tegomin&family=Kaisei+Opti:wght@400;700', zh: 'Noto+Serif+SC:wght@600;900&family=Noto+Sans+SC:wght@400;700', en: 'Della+Respira&family=Ysabeau+Office:wght@400;600;700' })[locale],
  siege: (locale) => ({ ja: 'Noto+Sans+JP:wght@500;700;900', zh: 'Noto+Sans+SC:wght@500;700;900', en: 'Sofia+Sans+Extra+Condensed:ital,wght@1,900&family=Sofia+Sans+Semi+Condensed:wght@500;700' })[locale],
  sifu: (locale) => ({ ja: 'Dela+Gothic+One&family=M+PLUS+2:wght@500;700', zh: 'Noto+Sans+SC:wght@500;700;900', en: 'Protest+Strike&family=Work+Sans:wght@500;700' })[locale],
  ori: (locale) => ({ ja: 'Yuji+Mai&family=Kosugi+Maru', zh: 'Zhi+Mang+Xing&family=Noto+Sans+SC:wght@400;500;700', en: 'Merienda:wght@700;800&family=Overlock:wght@400;700;900' })[locale],
  doctor: (locale) => ({ ja: 'Yusei+Magic&family=DotGothic16&family=Kosugi&family=VT323', zh: 'Ma+Shan+Zheng&family=Noto+Sans+SC:wght@400;500;700;900&family=VT323', en: 'Knewave&family=VT323&family=Atkinson+Hyperlegible:wght@400;700' })[locale],
  dmc: (locale) => ({ ja: 'New+Rocker&family=Noto+Serif+JP:wght@900&family=Noto+Sans+JP:wght@500;700', zh: 'New+Rocker&family=Noto+Serif+SC:wght@900&family=Noto+Sans+SC:wght@500;700', en: 'New+Rocker&family=Grenze:wght@500;700' })[locale],
  arcane: (locale) => ({ ja: 'Kaisei+Decol:wght@700&family=Klee+One:wght@400;600&family=Crimson+Text:wght@400;600', zh: 'LXGW+WenKai+TC:wght@400;700&family=Crimson+Text:wght@400;600', en: 'Fondamento&family=Crimson+Text:ital,wght@0,400;0,600;1,400' })[locale],
  control: (locale) => ({ ja: 'Outfit:wght@700;900&family=Noto+Sans+JP:wght@500;700;900&family=BIZ+UDMincho:wght@400;700&family=Courier+Prime:wght@400;700', zh: 'Outfit:wght@700;900&family=Noto+Sans+SC:wght@500;700;900&family=Noto+Serif+SC:wght@500;700&family=Courier+Prime:wght@400;700', en: 'Outfit:wght@500;700;900&family=Courier+Prime:wght@400;700' })[locale],
  fallout: (locale) => ({ ja: 'League+Gothic&family=Noto+Sans+JP:wght@500;700;900&family=DotGothic16', zh: 'League+Gothic&family=Noto+Sans+SC:wght@500;700;900&family=DotGothic16', en: 'League+Gothic&family=Libre+Franklin:wght@500;700;900&family=DotGothic16' })[locale],
  miside: (locale) => ({ ja: 'Zen+Maru+Gothic:wght@500;700;900&family=Chango', zh: 'Noto+Sans+SC:wght@500;700;900&family=Chango', en: 'Chango&family=Nunito:wght@600;700;900' })[locale],
  mgs: (locale) => ({ ja: 'Josefin+Sans:wght@200;300;400;600&family=Albert+Sans:wght@300;400;600&family=Noto+Sans+JP:wght@200;300;400;700&family=Big+Shoulders+Stencil:wght@800', zh: 'Josefin+Sans:wght@200;300;400;600&family=Albert+Sans:wght@300;400;600&family=Noto+Sans+SC:wght@200;300;400;700&family=Big+Shoulders+Stencil:wght@800', en: 'Josefin+Sans:wght@200;300;400;600&family=Albert+Sans:wght@300;400;600&family=Big+Shoulders+Stencil:wght@800' })[locale],
  splat: (locale) => ({ ja: 'Dela+Gothic+One&family=M+PLUS+1:wght@500;800', zh: 'Noto+Sans+SC:wght@500;700;900', en: 'Bagel+Fat+One&family=Rubik:wght@500;700;800' })[locale],
  hifi: (locale) => ({ ja: 'Monomaniac+One&family=Noto+Sans+JP:wght@500;800;900', zh: 'Noto+Sans+SC:wght@500;700;900', en: 'Kanit:ital,wght@0,400;0,500;0,600;1,800;1,900' })[locale],
  mario: (locale) => ({ ja: 'Noto+Sans+JP:wght@500;700;900', zh: 'Noto+Sans+SC:wght@500;700;900', en: 'Titan+One&family=DM+Sans:opsz,wght@9..40,500..800' })[locale],
  kirby: (locale) => ({ ja: 'Cherry+Bomb+One&family=M+PLUS+Rounded+1c:wght@500;700;800;900', zh: 'Chiron+GoRound+TC:wght@500;700;900|M+PLUS+Rounded+1c:wght@500;700;900&text=%EF%BC%8C%E3%80%82%E3%80%81%EF%BC%9A%EF%BC%9B%EF%BC%81%EF%BC%9F', en: 'DynaPuff:wght@700&family=Fredoka:wght@500;600' })[locale],
  forest: (locale) => ({ ja: 'Zen+Maru+Gothic:wght@500;700;900', zh: 'Chiron+GoRound+TC:wght@500;700;900|M+PLUS+Rounded+1c:wght@500;700;900&text=%EF%BC%8C%E3%80%82%E3%80%81%EF%BC%9A%EF%BC%9B%EF%BC%81%EF%BC%9F', en: 'Caprasimo&family=Quicksand:wght@500;600;700' })[locale],
  pt: (locale) => ({ ja: 'Noto+Serif+JP:wght@400;600', zh: 'Noto+Serif+SC:wght@400;600', en: 'EB+Garamond:wght@400;500;600' })[locale],
};

export function loadWorldFonts(world: WorldId, locale: Locale) {
  // 記号だけを別の書体から借りる世界は、一覧を「|」で 2 つに分けてある（借りる字を絞る text= は、その一覧の書体ぜんぶに効くため）
  if (import.meta.env.MODE !== 'offline') return Promise.all(WORLD_FONTS[world](locale).split('|').map(addSheet));
}
