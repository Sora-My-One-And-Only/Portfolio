/** 専用のページができているゲームの世界。名前は標志の版（lib/ident/catalog.js の key）と同じにする */
export const WORLD_IDS = [
  'strand', 'cyber', 'portal', 'outer', 'well', 'ring', 'sky', 'kratos', 'pair', 'rift', 'rebirth', 'rescue', 'last',
  'ghost', 'astro', 'persona', 'nier', 'zelda', 'xvi', 'dive', 'arc', 'scarlet', 'ryza',
  'walk', 'gta6', 'rdr2', 'wilds', 'siege', 'sifu', 'ori', 'doctor', 'dmc', 'arcane',
  'control', 'fallout', 'miside', 'mgs', 'splat', 'hifi', 'mario', 'kirby', 'forest', 'pt',
] as const;
export type WorldId = typeof WORLD_IDS[number];
/** 標志から行ける所。原版の標志（sora）は、いつものサイトの表紙へつながる */
export type Place = WorldId | 'sora';

/** 地が暗い世界か。昼夜の切り替えは置かず、世界ごとに決める */
export const WORLD_DARK: Record<WorldId, boolean> = {
  strand: false,
  cyber: true,
  portal: false,
  outer: true,
  well: true,
  ring: true,
  sky: false,
  kratos: true,
  pair: false,
  rift: true,
  rebirth: false,
  rescue: true,
  last: true,
  ghost: false,
  astro: true,
  persona: true,
  nier: false,
  zelda: true,
  xvi: true,
  dive: true,
  arc: true,
  scarlet: false,
  ryza: false,
  walk: false,
  gta6: false,
  rdr2: false,
  wilds: true,
  siege: true,
  sifu: true,
  ori: true,
  doctor: true,
  dmc: true,
  arcane: false,
  control: true,
  fallout: false,
  miside: false,
  mgs: true,
  splat: false,
  hifi: false,
  mario: false,
  kirby: false,
  forest: false,
  pt: true,
};

/** 音（効果音・曲・彩蛋の音）が、まだできていない世界。ほかの世界の音で代わりにせず、静かなままにする。できたら、ここから外す（いまは、1 つもない） */
const SILENT: ReadonlySet<Place> = new Set<Place>();
export const hasSound = (place: Place) => !SILENT.has(place);

export const isWorld = (key: string | null | undefined): key is WorldId => WORLD_IDS.includes(key as WorldId);

/** 標志の版が、どこへつながるか。まだページのない標志は null（原版は、流れの中では return という版で出る） */
export const placeOf = (key: string | null | undefined): Place | null => (key === 'sora' || key === 'return' ? 'sora' : isWorld(key) ? key : null);

/** アドレスの ?world= に書かれた所 */
export function worldOf(href: string) {
  const url = new URL(href);
  if (url.protocol === 'file:' && url.hash) return placeOf(new URLSearchParams(url.hash.slice(1)).get('world'));
  return placeOf(url.searchParams.get('world'));
}

export function worldAddress(href: string, world: Place | null) {
  const url = new URL(href);
  const file = url.protocol === 'file:';
  const params = file ? new URLSearchParams(url.hash.slice(1)) : url.searchParams;
  if (world) params.set('world', world);
  else params.delete('world');
  // 世界を移ったら、いつもトップページから始まる
  params.delete('work');
  params.delete('analysis');
  if (file) url.hash = params.toString();
  return url;
}
