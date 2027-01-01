import type { Texture } from 'three';
import table from '../../../assets/surfaces/gpt/table.json';
import { skinUrl, tiling } from '../skins';

/** 絵を貼るのは、自然の 3 つだけ：花こう岩・砂・枯れ草の積もった地面。原作では、人と建物は 1 色の塗りつぶしなので、何も貼らない */
const LAID = { rock: 'granite-coast', sand: 'sand-shore', heath: 'heath-floor' } as const;
type Kind = keyof typeof LAID;
/** art は色だけ、mat は R=右への傾き・G=上への傾き・B=高さ */
export interface Soils { pick: (...kinds: Kind[]) => Record<string, { value: Texture }>; drop: () => void }

export async function soils(): Promise<Soils> {
  const maps: Record<string, { value: Texture }> = {};
  await Promise.all((Object.keys(LAID) as Kind[]).flatMap(kind => (['base', 'mat'] as const).map(async map => { maps[`${kind}${map === 'base' ? 'Art' : 'Mat'}`] = { value: await tiling(skinUrl(LAID[kind], map), map === 'base', 4) }; })));
  return {
    pick: (...kinds) => Object.fromEntries(kinds.flatMap(kind => [`${kind}Art`, `${kind}Mat`].map(name => [name, maps[name]]))),
    drop() { Object.values(maps).forEach(one => one.value.dispose()); },
  };
}
/** くり返しの大きさ（m）で割る数 */
export const per = (kind: Kind) => (1 / table[LAID[kind]].size[0]).toFixed(4);
/** 上の GLSL で使う、絵の名前 */
export const named = (...kinds: Kind[]) => `uniform sampler2D ${kinds.flatMap(kind => [`${kind}Art`, `${kind}Mat`]).join(', ')};`;
