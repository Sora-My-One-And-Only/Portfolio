import { Color, type Texture } from 'three';
import { type Look, OWN, toon } from './look';
import { canvas, GRAINED, HEWN, hide, iron, knit, wood } from './surface';

/** 暗い所と明るい所の色 */
type Tones = [dark: string, pale: string];
type More = Pick<Look, 'paint' | 'glow'>;
interface Skin extends More { /** 表面の絵。なければ、形の陰りだけ */ art?: { value: Texture | null }; /** 頂点の緑が選ぶ、色の組 */ tones: Tones[]; /** 絵の明暗の強さ */ calm?: number; /** 絵の凹凸の強さ。布は弱くする（明るい所と陰の境が、糸の目ごとに割れて、網点に見えるため） */ bump?: number; /** 錆の濃さ */ rust?: number; soft: number; metal?: boolean }

/**
 * 貼る場所の付いた物（scripts/scenes の make_gear.py と make_hare.py）に着せる材料。頂点の色は、赤が陰り、緑が色の組の選び方、青がすり減った角。
 * 色は、GLSL に書かずに値で渡す：同じ種類の材料なら、色が違っても、プログラムを 1 つで済ませる（種類を増やすほど、入るまでの組み立てが長くなるため）
 */
const skin = ({ art, tones, calm = 1, bump = 1, rust = 0, soft, metal, paint = '', glow }: Skin) => toon({
  soft, metal, glow, uniforms: { ...(art && { hewnArt: art }), tones: { value: tones.flat().map(hex => new Color(hex)) }, worn: { value: [calm, bump, rust] } },
  lib: `uniform vec3 tones[${tones.length * 2}]; uniform float worn[3];${art ? HEWN + GRAINED : ''}`,
  paint: `vec3 mark = vTint * 1.25; float kind = clamp(mark.g / max(mark.r, 0.02), 0.0, 1.0);
    ${art ? 'vec3 way = n; vec2 art = grained(vUv, at, way, worn[1]); n = way;' : 'vec2 art = vec2(0.5, 0.0);'} float deep = mix(0.5, art.x, worn[0]);
    base = mix(tones[0], tones[1], deep); ${tones.slice(1).map((_, i) => `base = mix(base, mix(tones[${i * 2 + 2}], tones[${i * 2 + 3}], deep), clamp(kind * ${(tones.length - 1).toFixed(1)} - ${i.toFixed(1)}, 0.0, 1.0));`).join(' ')}
    ${paint}`,
});
/** 日の照り返し。強いほど、つるつるした物 */
export const gloss = (much: number, sharp: number) => `pow(max(0.0, dot(reflect(normalize(at - cameraPosition), n), sunWay)), ${sharp.toFixed(1)}) * ${much.toFixed(2)}`;

/** 木の板と薪。すり減った角は、乾いて白っぽい。文字の乗る板は、calm で、絵の明暗を弱くする */
export const timber = (a: Tones, b: Tones, calm = 0.9) => skin({ art: wood, tones: [a, b], calm, soft: 0.16, paint: 'base = mix(base, base * 1.45 + 0.018, mark.b * (0.35 + 0.65 * art.x)) * mark.r;' });
/** 鍛えた鉄と青銅。角は地金が光り、くぼみには茶色い錆が残る。磁力が効く（うさぎの持ち物は、効かない） */
export const forged = (a: Tones, b: Tones, rust: number, own = false) => skin({
  art: iron, tones: [a, b], rust, soft: 0.14, metal: !own, glow: own ? OWN : undefined,
  paint: `base = mix(base, vec3(0.235, 0.105, 0.045) * (0.5 + deep), smoothstep(0.45, 0.95, art.y + 0.35 * (1.0 - mark.r)) * worn[2]);
    base = mix(base, base * 1.9 + 0.05, mark.b * (0.30 + 0.70 * art.x)) * mark.r; base *= 1.0 + ${gloss(2.2, 14)};`,
});
/** うさぎの布。すり減った角は、毛羽立って明るい */
const CLOTH = 'base *= mark.r; base += base * mark.b * 0.35;';
export const linen = (tones: Tones[]) => skin({ art: canvas, tones, bump: 0.3, soft: 0.15, glow: OWN, paint: CLOTH });
export const yarn = (tones: Tones, paint = '') => skin({ art: knit, tones: [tones], bump: 0.6, soft: 0.18, glow: OWN, paint: `${CLOTH} ${paint}` });
/** 革。しわの底は暗く、面は、にぶく光る */
export const leather = (a: Tones, b: Tones) => skin({ art: hide, tones: [a, b], soft: 0.14, glow: OWN, paint: `base *= mark.r * (1.0 - 0.45 * art.y); base = mix(base, base * 1.7 + 0.01, mark.b * art.x); base *= 1.0 + ${gloss(1.1, 9)};` });
/** 絵のない、小さな物（太い糸・ボタン）。shine を渡すと、磨いたように光る */
export const plain = (a: Tones, b: Tones, shine = 0) => skin({ tones: [a, b], soft: 0.14, glow: OWN, paint: `base = mix(tones[1], tones[3], kind) * mark.r; base += base * mark.b * 0.3; ${shine ? `base += ${gloss(shine, 26)};` : ''}` });
