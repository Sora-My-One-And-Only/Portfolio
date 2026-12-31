import { type DataTexture, type Texture } from 'three';
import { pelt } from '../pelt';
import { dress, type Dress, per, skinUrl, tiling, undress, worn } from '../skins';
import { DoubleSide, stuff } from '../stuff';
import { SEAM, weaves } from '../weave';
import { backside } from './backside';
import { C, glsl, HEARTS, PANE, ROOM } from './tones';

/** 部屋の、ふだんの明るさの付き方：窓の近くほど明るく、隅ほど、わずかに暗い（跳ね返った光の代わり） */
const SOFT = `float corner(vec3 p) { vec3 e = vec3(${(ROOM.wide / 2).toFixed(2)} - abs(p.x), min(p.y, ${ROOM.high.toFixed(2)} - p.y), p.z); vec3 k = smoothstep(vec3(0.0), vec3(0.55, 0.42, 0.60), abs(e)); return (0.80 + 0.20 * k.x) * (0.80 + 0.20 * k.y) * (0.84 + 0.16 * k.z); }
float near(vec3 p, vec4 pane) { vec3 d = (p - vec3(pane.xy, 0.0)) * vec3(0.62, 0.8, 0.5); return 1.0 / (1.0 + dot(d, d) * 0.55); }`;

/** 部屋の材料ひとそろい。me は、毎コマ書き替える値 */
export async function looks(small: boolean, env: Texture) {
  const sharp = small ? 4 : 8, [paper, floor, wear, lace] = await Promise.all([dress('wallpaper-rose', 0.80, sharp), dress('wood-oak', 0.42, sharp), weaves(['canvas', 'wool', 'knit', 'steel', 'fur'], sharp), tiling(skinUrl('lace-trim', 'mask'), false, sharp)]);
  const sets: Record<string, Dress> = { paper, floor }, back: DataTexture | Texture = backside();
  const me = { /** 文章の置いてある所（模様を消す。左・下・右・上） */ calm: { value: [0.7, 0.3, 2.8, 2.6] as number[] }, /** 窓からの光の色と、窓の外の色 */ day: { value: [1, 0.9, 0.85] as number[] }, /** カーテンの向こうの光 */ through: { value: [0, 0, 0] as number[] }, /** 外の影（場所と大きさ。大きさ 0 で、いない） */ shade: { value: [0, 0, 0] as number[] }, /** 窓の真ん中と、半分の幅・高さ（窓の大きさは、画面の幅で変わる） */ pane: { value: [PANE.x, PANE.y, PANE.w / 2, PANE.h / 2] as number[] }, /** 左右を返した部屋なら -1 */ side: { value: 1 }, /** 壁に掛けた、小さな電球の列が灯っているか */ stars: { value: 0 }, time: { value: 0 } };
  const wall = stuff({ own: { ...worn('paper', paper), calm: me.calm, day: me.day, pane: me.pane, stars: me.stars }, head: `${SOFT} vec3 gBend = vec3(0.0);`, paint: `bool side = abs(vFace.x) > 0.5; vec2 q = side ? vSpot.zy : vSpot.xy, k = q * ${per(paper)} * 0.92; vec3 a = texture2D(paperArt, k).rgb * ${paper.gain.toFixed(3)}, plain = vec3(0.86, 0.83, 0.77); vec2 e = max(calm.xy - q, q - calm.zw); float still = side ? 0.0 : smoothstep(0.34, 0.0, length(max(e, 0.0)));
    a = mix(plain, a, mix(0.78, 0.06, still)); diffuseColor.rgb = a * vec3(1.0, 0.865, 0.825) * corner(vSpot); vec3 n = texture2D(paperNor, k).rgb * 2.0 - 1.0; gBend = (side ? vec3(0.0, n.y, n.x) : vec3(n.xy, 0.0)) * 0.7 * (1.0 - still); gloss = 0.16; metal = 0.0;`, lean: 'gBend', shine: 'lit += diffuseColor.rgb * day * near(vSpot, pane) * 0.16; vec2 lamps = (vSpot.xy - vec2(1.80, 2.40)) * vec2(0.62, 1.05); lit += diffuseColor.rgb * vec3(1.0, 0.60, 0.46) * stars * 0.52 * exp(-dot(lamps, lamps) * 1.5) * step(abs(vFace.x), 0.5);' });
  const boards = stuff({ own: { ...worn('floor', floor), day: me.day, pane: me.pane, side: me.side }, env, shiny: 0.35, head: `${SOFT} vec3 gBend = vec3(0.0); float gWet = 0.0;`, paint: `vec2 q = vSpot.xz, k = q * ${per(floor)}; vec3 a = texture2D(floorArt, k).rgb * ${floor.gain.toFixed(3)}, o = texture2D(floorOrm, k).rgb, n = texture2D(floorNor, k).rgb * 2.0 - 1.0; diffuseColor.rgb = a * vec3(1.03, 0.92, 0.80) * o.r; gBend = vec3(n.x, 0.0, n.y) * 0.55; gloss = 1.0 - o.g * 0.92; gWet = 1.0 - o.g; metal = 0.0;`, lean: 'gBend',
    // 床の照りに、窓が映る。奥の壁の面で、見ている向きを折り返して、窓の四角と重なる所だけ光らせる
    shine: `vec3 v = normalize(vWorld - cameraPosition), r = reflect(v, normalize(vec3(0.0, 1.0, 0.0) + gBend * 0.10)); float t = -vWorld.z / min(r.z, -0.001); vec3 hit = vWorld + r * t; float soft = 0.05 + 0.16 * t * (1.0 - gWet); vec2 d = abs(vec2(hit.x * side, hit.y) - pane.xy) - pane.zw; float in_ = smoothstep(soft, -soft, max(d.x, d.y)), f = 0.035 + 0.62 * pow(1.0 - max(0.0, -v.y), 5.0); lit += day * in_ * f * 1.15 * gWet;` });
  /** 塗った木・漆喰：窓枠・腰かけ・巾木・戸 */
  const paint = stuff({ env, shiny: 0.5, own: { day: me.day, pane: me.pane }, head: SOFT, paint: 'diffuseColor.rgb *= (0.94 + 0.08 * n3(vSpot * vec3(3.0, 9.0, 3.0))) * mix(1.0, corner(vSpot), 0.6); metal = 0.0;', shine: 'lit += diffuseColor.rgb * day * near(vSpot, pane) * 0.10;' });
  /** 布。照り（gloss）が 0.3 より大きい部品には、心の模様が入る */
  const cloth = stuff({ wear, crumple: '0.55', fine: '1.15', head: `${HEARTS}\n${SEAM}`, paint: `if (gloss > 0.3) { float h = hearts(vSpot.xy, 0.062, 0.021); diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, vec3(1.0, 0.90, 0.90), 0.62), h); gloss = 0.12; }` });
  /** 飴のような、つやのある樹脂：カセット・電話・洗濯ばさみ */
  const candy = stuff({ env, shiny: 0.8, coat: 0.35, paint: 'metal = 0.0;', shine: 'lit += diffuseColor.rgb * 0.05;' });
  const metal = stuff({ wear, env, shiny: 1.0, paint: 'if (kind == 5) much = 0.6;' });
  /** カーテン：心の模様の、うすい綿。向こうが明るいと、布ごしに光る */
  const drape = stuff({ wear, sheet: ['vec3(vStuff, 0.0)', 4], side: DoubleSide, fine: '1.1', own: { through: me.through, shade: me.shade }, head: `${HEARTS} float ear(vec2 p, vec2 a, vec2 b, float r) { vec2 d = b - a, e = p - a; float t = clamp(dot(e, d) / dot(d, d), 0.0, 1.0); return length(e - d * t) - r * (0.62 + 0.38 * sin(t * 3.0 + 0.3)); }`,
    paint: `float h = hearts(vStuff + vec2(0.0, 0.01), 0.112, 0.036); diffuseColor.rgb = mix(${glsl('#f0688a')}, ${glsl('#ffc6cf')}, h * 0.8); gloss = 0.14;`,
    // 折り重なった所は、布が何枚もになるので、光が通りにくい。外にだれかいれば、影になる
    shine: `vec2 at = vSpot.xy; vec2 d = abs(at - vec2(${PANE.x.toFixed(2)}, ${PANE.y.toFixed(2)})) - vec2(${(PANE.w / 2 - 0.02).toFixed(2)}, ${(PANE.h / 2 - 0.02).toFixed(2)}); float open = smoothstep(0.05, -0.03, max(d.x, d.y)), thin = mix(0.26, 1.0, pow(abs(normalize(vNormal).z), 1.6)), dark = 0.0;
    if (shade.z > 0.0) { vec2 q = (at - shade.xy) / shade.z; q.x += 0.012 * sin(at.y * 9.0); float body = min(length(q * vec2(1.0, 1.06)) - 0.235, min(length((q - vec2(0.0, -0.55)) * vec2(1.0, 0.62)) - 0.24, min(ear(q, vec2(-0.13, 0.18), vec2(-0.36, -0.42), 0.075), ear(q, vec2(0.13, 0.18), vec2(0.40, -0.38), 0.075)))); dark = smoothstep(0.040, -0.040, body) * 0.97; lit *= 1.0 - dark * open * 0.40; }
    lit += diffuseColor.rgb * through * open * thin * (1.0 - dark);` });
  const trim = stuff({ own: { lace: { value: lace } }, side: DoubleSide, paint: `float a = texture2D(lace, vec2(vStuff.x, mix(0.592, 0.335, vStuff.y))).r; if (a < 0.30) discard; diffuseColor.rgb = vec3(0.90, 0.84, 0.80) * (0.55 + 0.5 * a); gloss = 0.1; metal = 0.0;` });
  /** 部屋の裏側：壁の切り口。組み立てたものだと分かる、線と差しこみ口が見えている */
  const plum = stuff({ own: { back: { value: back } }, paint: `vec3 b = texture2D(back, vStuff).rgb; diffuseColor.rgb = b; gloss = 0.24; metal = 0.0;`, shine: 'lit += diffuseColor.rgb * 0.22;' });
  /** 心の形の、毛足の長い敷物と、その地の布。先が手前（+z）で、心の大きさ 1 が 1.24 m */
  const shape = `float r = heart(vec2(vSpot.x, 0.62 - vSpot.z) / 1.24); if (r > 0.0) discard; diffuseColor.rgb = mix(${glsl('#f9dfda')}, ${glsl('#ea7089')}, smoothstep(-0.215, -0.195, r) * smoothstep(-0.085, -0.105, r));`;
  const felt = stuff({ head: HEARTS, paint: `${shape} diffuseColor.rgb *= 0.5; gloss = 0.05; metal = 0.0;` }), rug = pelt({ every: true, long: 0.048, layers: small ? 7 : 13, lie: 0.55, thick: 1.0, streak: 1.25, root: 0.58, comb: 'vec3(0.5, 0.0, 0.6)', head: HEARTS, sheen: '#ffd6da', paint: shape });
  return { me, env, wall, boards, paint, candy, cloth, metal, drape, trim, plum, felt, rug, wear, drop() { undress(sets); wear.drop(); lace.dispose(); back.dispose(); [wall, boards, paint, candy, cloth, metal, drape, trim, plum, felt, rug].forEach(one => one.dispose()); } };
}
export type Looks = Awaited<ReturnType<typeof looks>>;
export const shades = C;
