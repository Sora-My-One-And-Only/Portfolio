import { type BufferGeometry, Color, Euler, InstancedMesh, Matrix4, Quaternion, type ShaderMaterial, Vector3, type Vector3Tuple } from 'three';
import { type Look, toon } from './look';
import { cliff, HEWN, ruin } from './surface';

const AMBER = new Color('#ff8a2b');
export const BLUE = new Color('#4fd8ff');

const LIT = 'uniform vec3 amber, blue; uniform float lit, glowing;';

/** 光が進む順（along。0〜1 を返す GLSL）の、lit までは青、その先は橙。進んでいる先頭は、強く光る */
const RUN = (along: string) => `float seat = ${along}, done = smoothstep(lit + 0.012, lit - 0.012, seat);
  vec3 tone = mix(amber, blue, done) * (1.0 + 2.5 * exp(-pow((seat - lit) * 26.0, 2.0)) * step(0.004, lit) * step(lit, 0.996)) * glowing * (1.0 - veil) * (1.0 - 0.7 * pull);`;
interface Carved { along: string; lit: { value: number }; glow?: number; /** 石の、暗い所と明るい所の色 */ tones: [string, string]; /** 石の絵 1 枚の幅（m） */ size: number; /** 文章の乗る面。むらを抑え、こけを付けない */ quiet?: boolean; /** かすみに溶けきらず、影絵として残る割合（0〜1）。ずっと遠くの塔に使う */ keep?: number }
const shine = (lit: { value: number }, glow: number) => ({ amber: { value: AMBER }, blue: { value: BLUE }, lit, glowing: { value: glow } });
const rgb = (hex: string) => `vec3(${new Color(hex).toArray().map(v => v.toFixed(4)).join(', ')})`;

/** 石の面：絵の凹凸で向きを傾け、欠けた角を明るくする。頂点の色は、赤が陰り、緑が刻みの光の映りこみ、青が欠けた角 */
const face = (where: string, [dark, pale]: [string, string], deep = '1.0', worn = '0.35 + 0.75 * art.x') => `vec3 mark = vTint * 1.25; vec2 art = faced(${where}, way, ${deep});
  base = mix(${rgb(dark)}, ${rgb(pale)}, ${deep === '1.0' ? 'art.x' : 'mix(0.5, art.x, 0.55)'}); base += base * mark.b * (${worn});`;
/** 上を向いた所に残る、こけ */
const moss = (much: number) => `base = mix(base, mix(vec3(0.070, 0.115, 0.022), vec3(0.235, 0.300, 0.060), art.x), smoothstep(0.62, 0.82, up + (art.x - 0.5) * 0.5) * ${much.toFixed(2)});`;

/** 彫った石（scripts/scenes/reliefs.py） */
export const carved = ({ along, lit, glow = 1, tones, size, quiet, keep }: Carved) => toon({
  soft: 0.14, uniforms: { ...shine(lit, glow), hewnArt: ruin }, lib: LIT + HEWN,
  paint: `float up = n.y; vec3 way = n; ${face(`vSpot / ${size.toFixed(2)}`, tones, quiet ? '0.5' : '1.0')} n = way; ${quiet ? '' : moss(0.9)} base *= mark.r;`,
  glow: `{ ${keep ? `c = mix(c, sink(shaded(base, n, at, 0.140, 1.0)), ${keep.toFixed(2)});` : ''} ${RUN(along)} c += tone * vTint.g * 1.25 * (0.05 + 0.85 * base); }`,
});

interface Wild { /** 絵 1 枚の幅（m。own なら、石の大きさを 1 とした割合） */ size: number; /** 動く石：絵を、石と一緒に動かす */ own?: boolean; tones?: [string, string]; more?: Pick<Look, 'uniforms' | 'lib' | 'paint' | 'glow'> }
/** 草原の石（scripts/scenes/make_crags.py の stones） */
export const wild = ({ size, own, tones = ['#655b50', '#cdbfa6'], more = {} }: Wild) => toon({
  soft: 0.16, uniforms: { hewnArt: cliff, ...more.uniforms }, head: own ? 'varying vec3 vOwn;' : '', sway: own ? 'vOwn = normal;' : '', lib: `${own ? 'uniform mat4 modelMatrix;' : ''}${HEWN}${more.lib ?? ''}`,
  paint: `float up = n.y; vec3 way = ${own ? 'normalize(vOwn)' : 'n'}; ${face(`${own ? 'vSpot' : 'at'} / ${size.toFixed(2)}`, tones, '1.0', '0.20 + 0.55 * art.x')} n = ${own ? 'normalize(mat3(modelMatrix) * way)' : 'way'}; ${moss(0.75)} base *= mark.r; ${more.paint ?? ''}`, glow: more.glow,
});

interface Lie { at: Vector3Tuple; turn?: Vector3Tuple; size: number | Vector3Tuple; tone?: number }
/** 同じ形の石を、たくさん置く */
export function scatter(shape: BufferGeometry, look: ShaderMaterial, lies: Lie[]) {
  const all = new InstancedMesh(shape, look, lies.length), [m, q, e, c] = [new Matrix4(), new Quaternion(), new Euler(), new Color()];
  lies.forEach(({ at, turn = [0, 0, 0], size, tone = 1 }, i) => { all.setMatrixAt(i, m.compose(new Vector3(...at), q.setFromEuler(e.set(...turn)), typeof size === 'number' ? new Vector3(size, size, size) : new Vector3(...size))); all.setColorAt(i, c.setScalar(tone)); });
  all.layers.enable(1); all.computeBoundingSphere();
  return all;
}

/** 光る溝の底。far は、遠くで細くなっても、光が消えないようにする強さ（強すぎると、橙が黄色に飛ぶ） */
export const inlay = ({ along, lit, glow = 1, far = 0 }: Pick<Carved, 'along' | 'lit' | 'glow'> & { far?: number }) => toon({ soft: 0.2, uniforms: shine(lit, glow), lib: LIT, paint: 'base = vec3(0.02);', glow: `{ ${RUN(along)} c = c * 0.2 + tone * (0.95 + ${far.toFixed(1)} * min(1.0, length(at - cameraPosition) / 400.0)); }` });
