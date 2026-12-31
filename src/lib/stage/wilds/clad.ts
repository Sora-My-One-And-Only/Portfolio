import type { Dress } from '../skins';

/** 絵を着せる種類。parts の bit に渡す metal に足す。木は、目の向き（上下・左右・奥行き）ごとに分けてある */
export const GRAIN = { up: 16, across: 18, deep: 20, bark: 22, stone: 24 } as const;
/** 木・樹皮・岩の絵。own と head と on を、荒野の材料（look の stuff）に渡す */
export interface Clad { own: Record<string, { value: unknown }>; head: string; on: string }

/** 明るさ 1 にそろえた絵で、部品の色を染める。板ごとに照り（gloss）を少しずつ変えておくと、絵の場所がずれて、同じ木目が並ばない */
export function clad(wood: Dress, bark: Dress, stone: Dress): Clad {
  const one = (name: string, { gain }: Dress, want: number, size: number, keep: number, bend: number) => `dressed(${name}Art, ${name}Nor, q / ${size.toFixed(2)}, w, ${(gain / want).toFixed(3)}, ${keep.toFixed(2)}, ${bend.toFixed(2)}, base, gloss, bend);`;
  return {
    own: Object.fromEntries(Object.entries({ wood, bark, stone }).flatMap(([name, { art, nor }]) => [[`${name}Art`, { value: art }], [`${name}Nor`, { value: nor }]])),
    head: `flat varying vec3 vPlank; uniform sampler2D woodArt, woodNor, barkArt, barkNor, stoneArt, stoneNor;
vec3 three(sampler2D t, vec3 q, vec3 dx, vec3 dy, vec3 w) { return textureGrad(t, q.zy, dx.zy, dy.zy).rgb * w.x + textureGrad(t, q.xz, dx.xz, dy.xz).rgb * w.y + textureGrad(t, q.xy, dx.xy, dy.xy).rgb * w.z; }
void dressed(sampler2D art, sampler2D nor, vec3 q, vec3 w, float gain, float keep, float much, inout vec3 base, inout float gloss, inout vec3 bend) {
  vec3 dx = dFdx(q), dy = dFdy(q); q += vPlank; vec3 a = three(art, q, dx, dy, w) * gain; float l = dot(a, vec3(0.30, 0.55, 0.15)); base *= mix(vec3(l), a, keep); gloss *= clamp(0.35 + 0.8 * l, 0.3, 1.6);
  vec2 x = textureGrad(nor, q.zy, dx.zy, dy.zy).xy - 0.5, y = textureGrad(nor, q.xz, dx.xz, dy.xz).xy - 0.5, z = textureGrad(nor, q.xy, dx.xy, dy.xy).xy - 0.5; bend = (vec3(0.0, x.y, x.x) * w.x + vec3(y.x, 0.0, y.y) * w.y + vec3(z.x, z.y, 0.0) * w.z) * 2.0 * much;
}`,
    // 木目は絵の縦に走るので、横や奥へ走る木は、軸を入れ替えてから貼り、向きも、同じ入れ替えで戻す
    on: `if (kind > 7) { vec3 q = kind == 9 ? vSpot.yxz : kind == 10 ? vSpot.xzy : vSpot, f = abs(kind == 9 ? rest.yxz : kind == 10 ? rest.xzy : rest), w = pow(f, vec3(6.0)), bend = vec3(0.0); w /= w.x + w.y + w.z;
  if (kind == 11) { ${one('bark', bark, 0.13, 0.42, 0.75, 1.1)} } else if (kind == 12) { ${one('stone', stone, 0.17, 1.7, 0.18, 0.8)} } else { ${one('wood', wood, 0.14, 0.62, 0.6, 1.0)} }
  n = normalize(n + mat3(modelMatrix) * (kind == 9 ? bend.yxz : kind == 10 ? bend.xzy : bend)); }`,
  };
}
