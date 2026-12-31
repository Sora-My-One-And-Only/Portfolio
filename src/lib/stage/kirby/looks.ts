import { Color, type Texture, Vector3 } from 'three';
import { dress, per, skinUrl, tiling, undress, worn } from '../skins';
import { DoubleSide, stuff } from '../stuff';
import { TRIPLANAR } from '../triplanar';

/** 日の来る向き（手前の左上）。どの材料も、同じ日を見る */
export const SUN = new Vector3(-0.52, 0.80, 0.62).normalize();
/** 部品の metal に足す番号：掉れた塗りの鉄・木・灯り・こけの付かない樹脂（数字の決まりは lib/stage/stuff の kind） */
export const IRON = 2, WOOD = 4, LIT = 6;
/** 皮の下までしみこむ光：日と影の境目が、あたたかく、にじむ。中に灯りがあるときは、薄い所ほど明るい */
const SOFT = `vec3 day = normalize((viewMatrix * vec4(sun, 0.0)).xyz); float face_ = dot(normal, day), rim_ = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6);
lit += diffuseColor.rgb * (warm * smoothstep(-0.55, 0.05, face_) * smoothstep(0.75, 0.0, face_) * 0.34 + haze * rim_ * 0.20) * sunny;`;
const CREAM = 'vec3(0.90, 0.690, 0.475)', BLUSH = 'vec3(0.93, 0.40, 0.24)';
/** もち 1 羽ぶんの材料。目の場所や、透ける色が 1 羽ずつ違うので、羽ごとに作る */
export function hide(small: boolean, env: Texture) {
  const own = { sun: { value: SUN }, under: { value: new Color('#ffffff') }, warm: { value: new Color('#ff9a5c') }, haze: { value: new Color('#dff1ff') }, sunny: { value: 1 }, /** 含んだ灯りの明るさ */ glow: { value: 0 }, heart: { value: new Vector3() }, /** 頬の、赤みの場所と大きさ */ left: { value: new Vector3() }, right: { value: new Vector3() }, puff: { value: 0.09 } };
  const all = {
    /** もちの皮：頂点の色の赤が、伸びて薄くなった度合い・緑が口の中・青がくぼみ */
    skin: stuff({ env, shiny: 0.45, coat: small ? 0 : 0.12, sheen: small ? undefined : '#fff0dc', own, paint: `vec3 t = vColor.rgb; float inside = clamp(t.g, 0.0, 1.0); metal = 0.0; gloss = mix(0.46, 0.62, t.r); vec3 c = ${CREAM}; c = mix(c, c * mix(vec3(1.0), under, 0.62), t.r * 0.42); c = mix(c, vec3(0.86, 0.36, 0.20), smoothstep(0.0, 0.65, inside)); c = mix(c, vec3(0.40, 0.115, 0.055), smoothstep(0.70, 1.0, inside)); c = mix(c, ${BLUSH}, 0.62 * (1.0 - inside) * smoothstep(puff, puff * 0.15, min(distance(vWorld, left), distance(vWorld, right)))); c *= 1.0 - 0.10 * clamp(t.b, 0.0, 1.0); diffuseColor.rgb = c;`, shine: `${SOFT} lit += mix(vec3(1.0, 0.42, 0.10), vec3(1.0, 0.74, 0.40), clamp(1.25 - 1.9 * distance(vWorld, heart), 0.0, 1.0)) * glow * (0.24 + 1.5 * smoothstep(0.62, 0.10, distance(vWorld, heart)) * smoothstep(0.0, 0.55, dot(normal, normalize(vViewPosition))));` }),
    ear: stuff({ env, shiny: 0.5, side: DoubleSide, sheen: small ? undefined : '#fff0dc', own, paint: `metal = 0.0; gloss = 0.42; diffuseColor.rgb = ${CREAM};`, shine: SOFT }),
    lining: stuff({ env, shiny: 0.45, side: DoubleSide, own, paint: `metal = 0.0; gloss = 0.35; vec2 q = (vStuff - vec2(0.5, 0.66)) / vec2(0.30, 0.24); diffuseColor.rgb = mix(${CREAM}, ${BLUSH}, 0.50 * smoothstep(1.15, 0.35, length(q)));`, shine: SOFT }),
    bead: stuff({ env, shiny: 0.62, paint: 'metal = 0.0;' }),
  };
  return { ...all, own, drop() { Object.values(all).forEach(one => one.dispose()); } };
}
export type Hide = ReturnType<typeof hide>;
/** 小さなもちの皮。5 匹で同じものを使うので、頬の赤みは、形のほうに焼いておく（頂点の色の赤） */
export const tiny = (env: Texture, own: Hide['own']) => stuff({ env, shiny: 0.45, side: DoubleSide, own, paint: `metal = 0.0; gloss = 0.46; diffuseColor.rgb = mix(mix(${CREAM}, ${BLUSH}, 0.62 * vColor.r), vec3(0.40, 0.115, 0.055), vColor.g);`, shine: SOFT });
/** 丸い板に、絵を 1 枚置いたもの（カプセルの中のバッジ） */
export const badge = (env: Texture) => { const own = { face: { value: null as Texture | null } }; return { own, look: stuff({ env, shiny: 0.9, own, paint: 'metal = 0.0; gloss = 0.78; vec2 q = (vStuff - 0.5) * 1.26 + 0.5; vec4 art = textureGrad(face, clamp(q, 0.0, 1.0), dFdx(vStuff) * 1.26, dFdy(vStuff) * 1.26); art.a *= step(max(abs(q.x - 0.5), abs(q.y - 0.5)), 0.498); diffuseColor.rgb = mix(vec3(0.80, 0.72, 0.56), pow(art.rgb / max(art.a, 0.001), vec3(2.2)), art.a);' }) }; };
/** 街の旧い物の材料。1 つの材料で、塗りの鉄・木・樹脂・めっき・灯りを、部品の番号で塗り分ける */
export async function looks(small: boolean, env: Texture) {
  const sharp = small ? 4 : 8, [rust, wood, chips] = await Promise.all([dress('rust-heavy', 0.13, sharp), dress('wood-oak', 0.42, sharp), tiling(skinUrl('paint-worn', 'mask'), false, sharp)]);
  const own = { ...worn('rust', rust), ...worn('wood', wood), chips: { value: chips }, /** 灯りの強さ（物ごとに、描く前に書きかえる） */ bright: { value: 1 } };
  const paint = `vec3 q_ = vSpot, dx_ = dFdx(vSpot), dy_ = dFdy(vSpot), w_ = weigh(normalize(vFace), 5.0); float up_ = normalize(vFace).y, big_ = n3(vSpot * 2.1 + 4.0);
if (kind == 1) { float on = smoothstep(0.30, 0.66, around(chips, q_ + 0.31, dx_, dy_, w_, vec2(0.52)).r + 0.16 * big_), edge = smoothstep(0.30, 0.52, around(chips, q_ + 0.31 + vec3(0.004), dx_, dy_, w_, vec2(0.52)).r + 0.16 * big_); vec3 bare = around(rustArt, q_, dx_, dy_, w_, ${per(rust)} * 2.0) * ${rust.gain.toFixed(3)}; diffuseColor.rgb = mix(bare, diffuseColor.rgb * (0.90 + 0.14 * big_) * (0.80 + 0.20 * edge), on); gloss = mix(0.16, gloss, on); metal = 0.0; }
if (kind == 2) { vec3 q2 = q_.yxz, a = around(woodArt, q2, dx_.yxz, dy_.yxz, w_.yxz, ${per(wood)} * 1.7) * ${wood.gain.toFixed(3)}; diffuseColor.rgb *= a * 2.2; gloss = mix(0.25, 0.55, gloss); metal = 0.0; }
if (kind == 1 || kind == 2) { float moss = smoothstep(0.62, 0.92, up_) * smoothstep(0.42, 0.68, 0.7 * n3(vSpot * 7.0) + 0.42 * n3(vSpot * 23.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.115, 0.235, 0.030) * (0.7 + 0.6 * n3(vSpot * 40.0)), moss * 0.9); gloss *= 1.0 - 0.9 * moss; }
if (kind == 3) { glow_ = gloss; gloss = 0.5; metal = 0.0; }`;
  const all = {
    kit: stuff({ env, shiny: 1, own, head: `${TRIPLANAR} float glow_ = 0.0;`, paint, shine: 'lit += diffuseColor.rgb * glow_ * 7.0 * bright;' }),
    /** つやの深い塗り（車・自動販売機）。中身は kit と同じで、上に透明な層が乗る */
    paint: stuff({ env, shiny: 1, coat: small ? 0 : 0.9, own, head: `${TRIPLANAR} float glow_ = 0.0;`, paint, shine: 'lit += diffuseColor.rgb * glow_ * 7.0 * bright;' }),
    glass: stuff({ env, shiny: 0.55, clear: 0.05, paint: 'metal = 0.0; gloss = 0.96;' }),
    /** 向こうの見えない、暗いガラス（車の窓） */
    tint: stuff({ env, shiny: 1.7, paint: 'metal = 0.0; gloss = 0.95;' }),
  };
  return { ...all, own, env, drop() { Object.values(all).forEach(one => one.dispose()); undress({ rust, wood }); chips.dispose(); } };
}
export type Looks = Awaited<ReturnType<typeof looks>>;
