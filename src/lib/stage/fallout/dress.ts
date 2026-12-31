import { type Texture } from 'three';
import { type Dress, dress, per, skinUrl, tiling, undress, worn } from '../skins';
import { stuff } from '../stuff';
import { TRIPLANAR } from '../triplanar';
import { SEAM, weaves } from '../weave';

/** ほんとうの景色に着せる材料。映りこむ部屋 env は、場所ごとに、あとから替えられる */
export async function dresses(small: boolean) {
  const sharp = small ? 4 : 8, [rust, road, earth, wood, wall, wear, chips] = await Promise.all([dress('rust-heavy', 0.085, sharp), dress('asphalt-old', 0.30, sharp), dress('earth-dry', 0.32, sharp), dress('wood-timber', 0.26, sharp), dress('plaster-worn', 0.62, sharp), weaves(['leather', 'canvas', 'wool', 'steel', 'fur'], sharp), tiling(skinUrl('paint-worn', 'mask'), false, sharp)]);
  const sets: Record<string, Dress> = { rust, road, earth, wood, wall }, own = (...names: string[]) => Object.assign({}, ...names.map(name => worn(name, sets[name]))) as Record<string, { value: unknown }>;
  const look = (name: string, q = 'q', d = 'dx, dy, w') => `around(${name}Art, ${q}, ${d}, ${per(sets[name])}) * ${sets[name].gain.toFixed(3)}`, grey = (c: string, keep: number) => `${c} = mix(vec3(dot(${c}, vec3(0.30, 0.55, 0.15))), ${c}, ${keep.toFixed(2)});`;
  const begin = 'vec3 q = vSpot, f = normalize(vFace), dx = dFdx(q), dy = dFdy(q), w = weigh(f, 5.0);';
  /** 塗りのはげた金物：ほうろう・車・冷蔵庫。部品の metal が、はげた量（0〜1） */
  const enamel = stuff({ own: { ...own('rust'), chips: { value: chips as Texture } }, head: `${TRIPLANAR}\nfloat gBare = 0.0; vec3 gBend = vec3(0.0);`, paint: `${begin} float age = metal; metal = 0.0; float patchy = n3(q * 2.1 + 1.7) * 0.62 + n3(q * 6.3) * 0.38, chip = 1.0 - around(chips, q, dx, dy, w, vec2(1.6)).r, wide = 1.0 - around(chips, q.yzx + 0.37, dx.yzx, dy.yzx, w.yzx, vec2(0.62)).r;
    float level = max(chip * smoothstep(0.66, 0.40, patchy - age * 0.42 + 0.20), wide * smoothstep(0.62, 0.46, patchy - age * 0.40 + 0.16)); gBare = smoothstep(0.35, 0.62, level) * step(0.01, age); vec3 r = ${look('rust')}; ${grey('r', 0.74)}
    vec3 c = diffuseColor.rgb; c *= 0.84 + 0.30 * n3(q * 1.7 + 9.0); c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))), 0.16 * age); float weep = smoothstep(0.52, 0.86, n3(vec3(q.x * 13.0, q.y * 1.1, q.z * 13.0)) * 0.6 + patchy * 0.5) * age * (1.0 - abs(f.y)); c = mix(c, c * vec3(0.62, 0.42, 0.30), weep * 0.62); c = mix(c, vec3(0.42, 0.36, 0.28), smoothstep(0.10, 0.34, level) * (1.0 - gBare) * 0.75 * age); diffuseColor.rgb = mix(c, r, gBare); gloss = mix(gloss, 0.10, max(gBare, weep * 0.5)); gBend = aroundBend(rustNor, q, dx, dy, w, ${per(rust)}) * gBare;`, lean: 'mat3(1.0) * gBend * 0.8', bump: '-gBare * 0.0011' });
  /** 板：木目は、部品の metal の番号で向きを替える（0 縦・1 横・2 奥）。塗りの色が残る */
  const planks = stuff({ own: own('wood'), head: `${TRIPLANAR}\nvec3 gBend = vec3(0.0);`, paint: `${begin} int lay = int(metal + 0.5); metal = 0.0; vec3 p = (lay == 1 ? q.yxz : lay == 2 ? q.xzy : q) + floor(gloss * 97.0) * vec3(0.37, 0.61, 0.23), px = lay == 1 ? dx.yxz : lay == 2 ? dx.xzy : dx, py = lay == 1 ? dy.yxz : lay == 2 ? dy.xzy : dy, pw = lay == 1 ? w.yxz : lay == 2 ? w.xzy : w; vec3 a = ${look('wood', 'p', 'px, py, pw')}; float l = dot(a, vec3(0.3, 0.55, 0.15)); diffuseColor.rgb *= mix(vec3(l), a, 0.75) * 2.6; vec3 b = aroundBend(woodNor, p, px, py, pw, ${per(wood)}); gBend = lay == 1 ? b.yxz : lay == 2 ? b.xzy : b; gloss = 0.12;`, lean: 'gBend' });
  /** 壁・石・しっくい */
  const stone = stuff({ own: own('wall'), head: `${TRIPLANAR}\nvec3 gBend = vec3(0.0);`, paint: `${begin} metal = 0.0; vec3 a = ${look('wall')}; diffuseColor.rgb *= a * 1.5 * (0.80 + 0.34 * n3(q * 0.9 + 4.0)); gBend = aroundBend(wallNor, q, dx, dy, w, ${per(wall)});`, lean: 'gBend * 0.8' });
  const plain = stuff({ wear, crumple: '0.35' }), shine = stuff({ wear, paint: 'if (kind == 5) much = 0.75;' });
  return { sets, wear, chips, own, look, grey, enamel, planks, stone, plain, shine, seam: SEAM, drop() { undress(sets); chips.dispose(); wear.drop(); [enamel, planks, stone, plain, shine].forEach(one => one.dispose()); } };
}
export type Dresses = Awaited<ReturnType<typeof dresses>>;
