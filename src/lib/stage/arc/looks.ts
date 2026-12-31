import { Color, type Texture, type WebGLRenderer } from 'three';
import { furs } from '../furs';
import { dress, skinUrl, tiling, undress, worn } from '../skins';
import { studio } from '../studio';
import { stuff } from '../stuff';
import { SEAM, type Wear, weaves } from '../weave';
import { HEM, STEP } from './suit';
import { gel, type Print, printed } from './tone';

/** うさぎごとに替える色：つなぎ・綿入れ・毛 */
export interface Dye { suit: string; vest: string; fur: string }
export const HERO: Dye = { suit: '#d58a1c', vest: '#69753f', fur: '#ffe8c4' };

const HEAD = `${SEAM}
vec3 plankBend = vec3(0.0);
vec3 threeWay(sampler2D t, vec3 q, vec3 dx, vec3 dy, vec3 w) { return textureGrad(t, q.zy, dx.zy, dy.zy).rgb * w.x + textureGrad(t, q.xz, dx.xz, dy.xz).rgb * w.y + textureGrad(t, q.xy, dx.xy, dy.xy).rgb * w.z; }
/** 木目は絵の縦に走るので、横や奥へ走る木は、軸を入れ替えて貼り、向きも、同じ入れ替えで戻す。照りの値で、板ごとに絵の場所をずらす */
void planked(vec3 q, vec3 f, int way, inout vec3 tone, inout float shine) {
  if (way == 1) { q = q.yxz; f = f.yxz; } else if (way == 2) { q = q.xzy; f = f.xzy; } vec3 w = pow(abs(normalize(f)), vec3(6.0)); w /= w.x + w.y + w.z; q /= PLANK; vec3 dx = dFdx(q), dy = dFdy(q); q += shine * vec3(37.3, 53.1, 41.7);
  vec3 a = threeWay(woodArt, q, dx, dy, w) * GAIN; float l = dot(a, vec3(0.30, 0.55, 0.15)); tone *= mix(vec3(l), a, 0.6); vec2 x = textureGrad(woodNor, q.zy, dx.zy, dy.zy).xy - 0.5, y = textureGrad(woodNor, q.xz, dx.xz, dy.xz).xy - 0.5, z = textureGrad(woodNor, q.xy, dx.xy, dy.xy).xy - 0.5;
  vec3 b = (vec3(0.0, x.y, x.x) * w.x + vec3(y.x, 0.0, y.y) * w.y + vec3(z.x, z.y, 0.0) * w.z) * 1.7; plankBend = way == 1 ? b.yxz : way == 2 ? b.xzy : b; shine = clamp(0.10 + 0.16 * l, 0.05, 0.45);
}
/** 塗りのはげた所（1 で、地の鉄）。どこもかしこもではなく、いくつかの場所に集める */
float chipped(vec3 p, vec3 f) { f = abs(f); vec2 q = (f.x > max(f.y, f.z) ? p.zy : f.y > f.z ? p.xz : p.xy) * 1.25 + 0.31; vec2 dx = dFdx(q), dy = dFdy(q); return (1.0 - smoothstep(0.25, 0.75, textureGrad(chips, q, dx, dy).r)) * smoothstep(0.50, 0.60, n3(p * 1.7 + 3.0)); }`;

/** 部品の種類と印から、色と照りを決める。part：0 は道具、1 は綿入れ、2 はそでとズボン、3 は果物の皮 */
const PAINT = `bool dyedSuit = vColor.g + vColor.b < 0.004 && vColor.r > 0.02, dyedVest = vColor.r + vColor.b < 0.004 && vColor.g > 0.02; if (dyedSuit) diffuseColor.rgb = suit * vColor.r; if (dyedVest) diffuseColor.rgb = vest * vColor.g;
if (kind > 7) { planked(vSpot, vFace, kind - 8, diffuseColor.rgb, gloss); }
if (kind == 5 && metal < 0.5) { float gone = chipped(vSpot, vFace); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.085, 0.066, 0.060), gone); metal = mix(metal, 0.75, gone); gloss = mix(gloss, 0.34, gone); much = 0.7; }
if (kind == 0 && metal < 0.05) gloss = min(gloss, 0.70); if (kind == 2 || kind == 0) diffuseColor.rgb *= 0.86 + 0.28 * n3(vSpot * 7.0);
if (part > 2.5) { vec3 q = vSpot * 40.0; float h = n3(q); plankBend = (vec3(n3(q + vec3(0.6, 0.0, 0.0)), n3(q + vec3(0.0, 0.6, 0.0)), n3(q + vec3(0.0, 0.0, 0.6))) - h) * 0.55; diffuseColor.rgb *= 0.80 + 0.30 * h; }
else if (part > 1.5) { if (dyedSuit) { vec2 side = seam(vSpot.z, vSpot.y) * step(0.03, abs(vSpot.x)); sew(diffuseColor.rgb, gloss, side, vec3(0.62, 0.50, 0.32)); } }
else if (part > 0.5) { float v = (vSpot.y - ${HEM.toFixed(3)}) / ${STEP.toFixed(3)}, d = abs(fract(v + 0.5) - 0.5) * ${STEP.toFixed(3)}, s = atan(vSpot.x, -vSpot.z) * 0.17, on = smoothstep(0.42, 0.40, vSpot.y); float groove = smoothstep(0.008, 0.001, d) * on, stitch = smoothstep(0.0026, 0.0014, d) * step(abs(fract(s * 46.0) - 0.5), 0.30) * on; diffuseColor.rgb *= 1.0 - 0.50 * groove; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.42, 0.26), stitch * 0.8); vec2 side = seam(vSpot.z + 0.01, vSpot.y); diffuseColor.rgb *= 1.0 - 0.5 * side.x; }`;

/** この世界の材料。1 度だけ作り、print（章・刷り色）と dye（うさぎの色）ごとに、数値だけを替えて使い回す */
export async function looks(renderer: WebGLRenderer, small: boolean) {
  const [wear, chips, wood] = await Promise.all([weaves(['leather', 'canvas', 'wool', 'knit', 'steel', 'fur']), tiling(skinUrl('paint-worn', 'mask'), false), dress('wood-pine', 0.16)]);
  // 金物・革・ガラスに映りこむ部屋：左上の大きな灯り・右の青・左下の橙
  const room = await studio(renderer, '#241a33', [['#fff1d8', 9, [-4, 5.7, 3], [7, 0.1, 5]], ['#fff6e6', 6, [-9.6, 2.2, 4], [0.1, 5, 3]], ['#58b4ff', 3.4, [9.6, 1.6, -1], [0.1, 6, 4]], ['#ff8a3a', 2.2, [-3, -3.0, -9.6], [9, 2, 0.1]], ['#ffffff', 4, [3.2, 2.6, 9.6], [0.7, 6, 0.1]], ['#6a4a5a', 1, [0, -5.9, 0], [18, 0.1, 18]]]);
  const own = { chips: { value: chips as Texture }, woodArt: worn('wood', wood).woodArt, woodNor: worn('wood', wood).woodNor, suit: { value: new Color(HERO.suit) }, vest: { value: new Color(HERO.vest) }, part: { value: 0 } }, head = HEAD.replaceAll('PLANK', '0.80').replaceAll('GAIN', (wood.gain / 0.16).toFixed(3));
  const gear = stuff({ wear, own, head, paint: PAINT, env: room.texture, shiny: 0.85, fine: 'kind == 2 ? 1.9 : kind == 1 ? 1.25 : kind == 3 || kind == 4 ? 1.35 : 1.0', crumple: 'part > 1.5 ? 0.75 : part > 0.5 ? 0.35 : kind == 1 ? 0.30 : 0.45', lean: 'transpose(mat3(viewMatrix)) * (normalMatrix * plankBend)' });
  const soft = furs(wear as Wear, small, '#cdd3e6', { own: { hue: { value: new Color('#ffffff') } }, tint: 'diffuseColor.rgb *= hue;' });
  // ガラス：正面は透けて、縁ほど濃い。映りこみは、透けていても消えない（tone の printed）
  const glass = stuff({ env: room.texture, shiny: 1.5, clear: 1, paint: 'float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))); diffuseColor.a = 0.09 + 0.62 * pow(rim, 2.4);' });
  return {
    wear, gear,
    glass: (print: Print) => printed(glass, print),
    /** 道具・家具・機械の材料 */
    tool: (print: Print, part = 0) => printed(gear, print, part ? { part: { value: part } } : {}),
    /** うさぎ 1 羽分の材料 */
    clothe(print: Print, { suit, vest, fur }: Dye) {
      const dyed = { suit: { value: new Color(suit) }, vest: { value: new Color(vest) } }, hue = { hue: { value: new Color(fur) } }, hairy = <T extends { many: number }>(one: T & Parameters<typeof printed>[0]) => Object.assign(printed(one, print, hue), { many: one.many });
      return { gear: printed(gear, print, dyed), vest: printed(gear, print, { ...dyed, part: { value: 1 } }), sleeve: printed(gear, print, { ...dyed, part: { value: 2 } }), fur: printed(soft.fur, print, hue), ear: printed(soft.ear, print, hue), hair: hairy(soft.hair), paw: hairy(soft.paw), down: hairy(soft.down), lit: gel({ ...print, lamp: true }) };
    },
    drop() { wear.drop(); chips.dispose(); undress({ wood }); room.dispose(); [soft.hair, soft.paw, soft.down, glass, gear].forEach(one => one.dispose()); },
  };
}
export type Looks = Awaited<ReturnType<typeof looks>>;
