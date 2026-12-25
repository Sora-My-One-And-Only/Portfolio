/** 専用のページができているゲームの世界。名前は標志の版（lib/ident/catalog.js の key）と同じにする */
export const WORLD_IDS = ['strand', 'cyber', 'portal', 'outer', 'well', 'ring', 'sky', 'kratos', 'pair', 'rift', 'rebirth', 'rescue', 'last'] as const;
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
};

export const isWorld = (key: string | null | undefined): key is WorldId => WORLD_IDS.includes(key as WorldId);

/** 標志の版が、どこへつながるか。まだページのない標志は null（原版は、流れの中では return という版で出る） */
export const placeOf = (key: string | null | undefined): Place | null => (key === 'sora' || key === 'return' ? 'sora' : isWorld(key) ? key : null);

/** アドレスの ?world= に書かれた所 */
export const worldOf = (href: string) => placeOf(new URL(href).searchParams.get('world'));

export function worldAddress(href: string, world: Place | null) {
  const url = new URL(href);
  if (world) url.searchParams.set('world', world);
  else url.searchParams.delete('world');
  // 世界を移ったら、いつもトップページから始まる
  url.searchParams.delete('work');
  url.searchParams.delete('analysis');
  return url;
}
