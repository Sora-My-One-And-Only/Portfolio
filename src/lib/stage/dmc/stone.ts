import type { Color, MeshStandardMaterial, Texture } from 'three';
import table from '../../../assets/surfaces/gpt/table.json';
import { type Dress, per, skinUrl, tiling, worn } from '../skins';
import { GAS } from './gas';
import { stuff, unlit } from './look';

/** 街の石 2 枚：外壁の石（雨と煤の跡）と、石畳。art は色だけ、mat は R=右への傾き・G=上への傾き・B=高さ */
const LAID = { stone: 'stone-soot', sett: 'sett-rain' } as const;
type Kind = keyof typeof LAID;
export type Stones = Record<Kind, { art: Texture; mat: Texture }>;
export async function stones(): Promise<Stones> {
  const one = async (kind: Kind) => { const [art, mat] = await Promise.all([tiling(skinUrl(LAID[kind]), true, 4), tiling(skinUrl(LAID[kind], 'mat'), false, 4)]); return { art, mat }; };
  const [stone, sett] = await Promise.all([one('stone'), one('sett')]); return { stone, sett };
}
/** くり返し 1 回分の大きさで割る数と、色の平均を 1 にする倍率 */
export const rate = (kind: Kind) => (1 / table[LAID[kind]].size[0]).toFixed(4), even = (kind: Kind) => { const [r, g, b] = table[LAID[kind]].mean; return (1 / (r * 0.30 + g * 0.55 + b * 0.15)).toFixed(3); };
/** 材料に渡す 2 枚 */
export const laid = (kind: Kind, { art, mat }: Stones[Kind]) => ({ [`${kind}Art`]: { value: art }, [`${kind}Mat`]: { value: mat } });

/** 部品の metal に書く、石の種類。家の番号を、小数の奥に足す（家ごとに、汚れの場所をずらす） */
export const CUT = { trim: 0, slab: 1, wall: 2, kerb: 3, tall: 4 } as const;
export const cutOf = (kind: keyof typeof CUT, home = 0) => CUT[kind] * 0.1 + (home % 50) * 0.001 + 0.0005;

/** どの壁にも使う道具：面の向きから、絵を貼る座標を決める・目地・灯りの光 */
const WALL = `${GAS}
vec3 bent; float worked, home; bool roof, flank;
/** 面の上の座標（m）。通りに向いた面は奥行きと高さ、横を向いた面は幅と高さ、上の面は奥行きと幅 */
vec2 onto() { vec3 f = abs(vFace); roof = f.y > 0.7; flank = !roof && f.x > 0.7; return roof ? vSpot.zx : flank ? vSpot.zy : vSpot.xy; }
/** 面の上の傾きを、通りの座標に直す */
vec3 tilted(vec2 t) { return roof ? vec3(t.y, 0.0, t.x) : flank ? vec3(0.0, t.y, t.x) : vec3(t, 0.0); }
/** 幅 j の 2 倍の溝が、この画素をどれだけ覆うか（d は溝のまん中からの距離、w は画素の大きさ）。遠くの溝が、ちらつかない */
vec2 groove(vec2 d, float j, vec2 w) { return clamp((min(d + 0.5 * w, vec2(j)) - max(d - 0.5 * w, vec2(-j))) / w, 0.0, 1.0); }
/** 軒と帯の下にたまる煤（0〜1）。top は、建物の高さ */
float eaves(float y, float top) { float a = 3.58 - y, b = top - 0.45 - y; return max(a > 0.0 ? exp(-a * 1.5) : 0.0, b > 0.0 ? exp(-b * 1.1) : 0.0); }`;

/** 低い月や日は、平らな歩道を、白く飛ばす。水平な面だけ、じかの照りを弱める */
function calmed<T extends MeshStandardMaterial>(look: T) { const base = look.onBeforeCompile; look.onBeforeCompile = (shader, renderer) => { base.call(look, shader, renderer); shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif (roof) reflectedLight.directSpecular *= 0.22;'); }; return look; }
/** 外壁・飾り・歩道の石。1 つずつ切り出した石を積んだように、石ごとに色を少し変え、目地を彫り、軒の下は煤で黒くする */
export const masonry = (stone: Stones['stone'], glow: Color, power: number) => calmed(unlit(stuff({
  own: { ...laid('stone', stone), glow: { value: glow.clone().multiplyScalar(power) } }, head: WALL,
  paint: `
    vec2 q = onto(), w = fwidth(q) + 0.0004; float code = vStuff.y * 10.0, cut = floor(code); home = floor(fract(code) * 100.0);
    vec2 t = (q + vec2(home * 1.71, home * 0.93)) * ${rate('stone')}; vec3 art = texture2D(stoneArt, t).rgb * ${even('stone')}, mat = texture2D(stoneMat, t).xyz;
    bool wall = cut > 1.5 && cut < 2.5 || cut > 3.5, slab = cut > 0.5 && cut < 1.5, kerb = cut > 2.5 && cut < 3.5;
    vec2 size = slab ? vec2(0.96, 0.60) : kerb ? vec2(0.98, 40.0) : vec2(0.92, 0.415); float course = floor(q.y / size.y), along = q.x / size.x + 0.5 * mod(course, 2.0) + 0.13 * sin(course * 4.1 + home);
    vec2 at = (vec2(fract(along), fract(q.y / size.y)) - 0.5) * size, gap = size * 0.5 - abs(at); float own = fract(sin(dot(vec2(floor(along), course), vec2(12.99, 78.23)) + home * 3.7) * 43758.5), near = clamp(1.6 - 2.4 * max(w.x / size.x, w.y / size.y), 0.0, 1.0);
    vec2 line = cut < 0.5 ? vec2(0.0) : groove(gap, slab ? 0.006 : 0.008, w), lip = cut < 0.5 ? vec2(0.0) : clamp(1.0 - gap / 0.030, 0.0, 1.0) * clamp(1.5 - w * 60.0, 0.0, 1.0); worked = max(line.x, line.y);
    float soot = wall ? eaves(vSpot.y, cut > 3.5 ? 12.7 : 9.7) : 0.0, rain = wall ? texture2D(stoneArt, vec2(q.x * 0.21 + home * 0.31, q.y * 0.030)).g * ${even('stone')} : 1.0, damp = roof ? 0.0 : smoothstep(0.9, 0.0, vSpot.y);
    art = mix(vec3(1.0), art, wall ? 0.80 : 0.62) * mix(1.0, rain, 0.50);
    diffuseColor.rgb *= art * (1.0 + (own - 0.5) * (slab ? 0.34 : 0.26) * near) * (1.0 - 0.62 * worked) * mix(1.0, 0.30 + 0.25 * rain, soot) * (1.0 - 0.45 * damp);
    metal = 0.0; gloss = clamp((slab || kerb ? 0.62 : 0.30) + 0.22 * (art.g - 1.0) + 0.24 * damp - 0.30 * worked, 0.06, 0.82);
    bent = tilted((mat.xy * 2.0 - 1.0) * (wall ? 0.75 : 0.38) + sign(at) * lip * 0.55 + vec2(own - 0.5, fract(own * 7.0) - 0.5) * (slab ? 0.030 : 0.022) * near);`,
  lean: 'bent', shine: 'lit += diffuseColor.rgb * glow * gas(vSpot, normalize(vFace + bent), sign(vSpot.x));',
})));
/** れんがの壁。煤でくすませて、石の家の間に沈ませる */
export const brickwork = (brick: Dress, glow: Color, power: number) => unlit(stuff({
  own: { ...worn('red', brick), glow: { value: glow.clone().multiplyScalar(power) } }, head: WALL,
  paint: `
    vec2 q = onto(), t = q * ${per(brick)}; home = floor(fract(vStuff.y * 10.0) * 100.0); vec3 orm = texture2D(redOrm, t).rgb, art = texture2D(redArt, t).rgb * ${(brick.gain / 0.15).toFixed(3)};
    float big = n3(vec3(q * vec2(0.9, 0.35), home)) * 0.6 + n3(vec3(q * vec2(3.1, 0.7), home + 9.0)) * 0.4, soot = eaves(vSpot.y, vStuff.y > 0.35 ? 12.7 : 9.7), damp = smoothstep(0.9, 0.0, vSpot.y);
    art = mix(vec3(dot(art, vec3(0.30, 0.55, 0.15))), art, 0.62); diffuseColor.rgb *= art * (0.35 + 0.65 * orm.r) * (0.62 + 0.72 * big) * (1.0 - 0.62 * soot) * (1.0 - 0.45 * damp);
    metal = 0.0; gloss = clamp(0.34 * big + 0.30 * (1.0 - orm.g) + 0.2 * damp, 0.06, 0.7); bent = tilted(texture2D(redNor, t).xy * 2.0 - 1.0);`,
  lean: 'bent', shine: 'lit += diffuseColor.rgb * glow * gas(vSpot, normalize(vFace + bent), sign(vSpot.x));',
}));
/** 塗った鉄と木：街灯・手すり・窓の桟・扉・屋根。厚く塗り重ねた黒に、ところどころ、下の鉄のさびが出る */
export const painted = (glow: Color, power: number, sky: Color) => unlit(stuff({
  own: { glow: { value: glow.clone().multiplyScalar(power) }, sky: { value: sky } }, head: GAS,
  paint: `
    float thick = n3(vSpot * vec3(34.0, 9.0, 34.0)), big = n3(vSpot * 3.1), rust = smoothstep(0.56, 0.72, n3(vSpot * vec3(21.0, 7.0, 21.0)) * 0.6 + big * 0.4) * smoothstep(1.1, 0.1, vSpot.y) * step(0.55, gloss);
    diffuseColor.rgb = mix(diffuseColor.rgb * (0.75 + 0.5 * big), vec3(0.060, 0.022, 0.010), rust); gloss = mix(gloss * (0.88 + 0.16 * thick), 0.22, rust); metal = 0.0;`,
  bump: '0.0014 * n3(vSpot * vec3(34.0, 9.0, 34.0))', shine: 'vec3 see = normalize(vSpot - cameraPosition), back = reflect(see, normalize(vFace)); float rim = 0.05 + 0.95 * pow(1.0 - clamp(-dot(see, normalize(vFace)), 0.0, 1.0), 5.0); lit += diffuseColor.rgb * glow * gas(vSpot, vFace, sign(vSpot.x)) + sky * rim * gloss * smoothstep(-0.1, 0.7, back.y + 0.35 * -back.z);',
}));
