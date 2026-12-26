import { Color, FrontSide, Matrix4, ShaderMaterial, type Side, type Texture, Vector2, Vector3, Vector4 } from 'three';
import { SUNLIT } from '../sunlit';

/** 章ごとに替わる、光と色。どの材料も、これを読む */
export const light = {
  sunWay: { value: new Vector3(0, 1, 0) }, shadeMap: { value: null as Texture | null }, shadeView: { value: new Matrix4() }, shadeOn: { value: 0 },
  /** 日なた・日かげ・いちばん暗い所・霧の色 */ key: { value: new Color() }, fill: { value: new Color() }, deep: { value: new Color() }, haze: { value: new Color() }, /** 霧の始まる所と、濃くなりきる所（カメラからの m） */ mist: { value: new Vector2(8, 20) },
  /** 壁に当たる、丸い明かり（x・y・半径・強さ） */ pool: { value: new Vector4(0, 1.5, 3, 0) }, /** 刷毛の先に付いた絵の具 */ paint: { value: new Color() }, /** 年のとり方（0 で若く、1 で真っ白） */ age: { value: 0 },
};
export type Light = typeof light;

/** 幅の広い刷毛の筆あと。hairs は毛の筋、sweep は、壁いっぱいに塗った、横長の筆あと（明るさの差） */
export const BRUSH = `
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 k = i.xy + i.z * vec2(37.0, 17.0); return mix(mix(mix(h2(k), h2(k + vec2(1.0, 0.0)), f.x), mix(h2(k + vec2(0.0, 1.0)), h2(k + vec2(1.0, 1.0)), f.x), f.y), mix(mix(h2(k + vec2(37.0, 17.0)), h2(k + vec2(38.0, 17.0)), f.x), mix(h2(k + vec2(37.0, 18.0)), h2(k + vec2(38.0, 18.0)), f.x), f.y), f.z); }
vec3 h3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
/** 絵筆のひと塗り：ゆがんだ、細長いかたまりに分ける。返すのは、そのひと塗りに決まった 3 つの数 */
vec3 daub(vec3 p) { p += 0.55 * (vec3(n3(p * 1.3), n3(p * 1.3 + 9.0), n3(p * 1.3 + 21.0)) - 0.5); vec3 i = floor(p - 0.5), id = vec3(0.5); float near = 9.0; for (int k = 0; k < 8; k++) { vec3 c = i + vec3(float(k & 1), float((k >> 1) & 1), float((k >> 2) & 1)), j = h3(c), d = c + 0.12 + 0.76 * j - p; float far = dot(d, d); if (far < near) { near = far; id = j; } } return id; }
float hairs(vec2 q, float s) { return 0.62 * n2(vec2(q.x * 0.42 + s * 7.0, q.y * 13.0 + s * 3.0)) + 0.38 * n2(vec2(q.x * 0.75 + s, q.y * 31.0)); }
float sweep(vec2 q) {
  float sum = 0.0; q = mat2(0.990, -0.139, 0.139, 0.990) * q; for (int i = 0; i < 2; i++) { float f = float(i); vec2 p = q * (1.0 + 0.45 * f) + vec2(f * 3.1, f * 0.41); p.y += 0.10 * (n2(vec2(p.x * 0.55, f * 7.0)) - 0.5); float tall = 0.86, row = floor(p.y / tall), x = p.x / 3.8 + h2(vec2(row, f)) * 7.0, id = floor(x), t = h2(vec2(id, row + f * 31.0)), y = fract(p.y / tall), h = hairs(vec2(p.x, y), row + f * 5.0), e = min(fract(x), 1.0 - fract(x)) * 3.8;
    sum += (t - 0.5) * smoothstep(0.0, 0.10, e - 0.34 * h) * smoothstep(0.0, 0.07, min(y, 1.0 - y) - 0.05 * h) * 0.80 + (h - 0.5) * 0.30; } return sum;
}`;

interface More { side?: Side; /** 名前（uniform）の追加 */ own?: Record<string, { value: unknown }>; /** 頂点の計算の前に置くもの・頂点を動かすところ（p・n） */ before?: string; sway?: string; /** 色を決めるところ（base・gloss・N） */ head?: string; paint?: string; /** 仕上げの前（c） */ after?: string; /** 壁と床：大きな筆あとを、この面に付ける（'xy' か 'xz'） */ wall?: 'xy' | 'xz'; /** 1 筆の大きさ（1 m に何筆ぶん） */ dab?: number; clear?: boolean; /** 壁と床：日の当たる所を決める式（0〜1。窓の形など） */ beam?: string; /** 遠くの霧に沈めるか */ air?: boolean }
/** 絵の具で塗ったような材料：面の明るさを、1 筆ごとに、少しずつずらして、3 段に分ける。境目が、筆あとの形になる */
export function painted({ side = FrontSide, own = {}, before = '', sway = '', head = '', paint = '', after = '', wall, dab = 12, clear = false, beam = '1.0', air = true }: More = {}) {
  return new ShaderMaterial({
    side, transparent: clear, depthWrite: !clear, uniforms: { ...light, ...own }, vertexColors: true,
    vertexShader: `varying vec3 vTint, vAt, vN, vSpot; varying vec2 vUv; ${before}
void main() { vec3 p = position, n = normal; ${sway} vTint = color; vUv = uv; vSpot = position; vec4 w = modelMatrix * vec4(p, 1.0); vAt = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `precision highp float; varying vec3 vTint, vAt, vN, vSpot; varying vec2 vUv; uniform vec3 sunWay, key, fill, deep, haze, paint; uniform vec2 mist; uniform vec4 pool; uniform float age; ${SUNLIT} ${BRUSH} ${head}
void main() {
  vec3 base = vTint, N = normalize(gl_FrontFacing ? vN : -vN), V = normalize(cameraPosition - vAt); float gloss = vUv.x, metal = vUv.y, alpha = 1.0; ${paint}
  float sh = sunlit(vAt + N * 0.012), lit, patchy = 0.0; ${wall ? `float s = sweep(vAt.${wall}); lit = clamp(dot(N, sunWay), 0.0, 1.0) * sh * (1.0 + 0.14 * s) * (${beam}); base *= 1.0 + 0.34 * s;`
    : `vec3 id = daub(vSpot * ${dab.toFixed(1)} * vec3(1.0, 0.44, 1.0)), M = normalize(N + (id - 0.5) * 0.95); patchy = id.x - 0.5; float l = dot(M, sunWay); lit = (smoothstep(-0.04, 0.06, l) * 0.34 + smoothstep(0.30, 0.38, l) * 0.34 + smoothstep(0.62, 0.72, l) * 0.42) * sh; base *= 0.90 + 0.30 * id.y;`}
  float up = 0.5 + 0.5 * N.y, edge = pow(1.0 - max(0.0, dot(N, V)), 2.4); vec3 c = base * (deep + fill * (0.45 + 0.55 * up) + key * lit);
  ${wall ? `{ vec2 d = (vAt.xy - pool.xy) / pool.z; c += base * key * pool.w * exp(-dot(d, d) * 1.6) * (1.0 + 0.18 * s); }` : `c += (fill * 0.50 + key * 0.09) * smoothstep(0.30, 0.62, edge + 0.25 * patchy) * (0.35 + 0.65 * up); vec3 H = normalize(sunWay + V); c += key * sh * pow(max(0.0, dot(N, H)), mix(8.0, 60.0, gloss)) * gloss * mix(vec3(0.20), base * 1.6, metal);`}
  ${after}
  ${air ? 'c = mix(c, haze, smoothstep(mist.x, mist.y, length(cameraPosition - vAt)));' : ''} c = c / (1.0 + 0.22 * dot(c, vec3(0.3, 0.5, 0.2))); gl_FragColor = vec4(pow(max(c, 0.0), vec3(0.4545)), alpha);
}` });
}
/** 章の色。順に、赤・琥珀・墨の緑・青紫・象牙・赤 */
export interface Hue { sun: [number, number, number]; key: [number, number, number]; fill: [number, number, number]; deep: [number, number, number]; haze: [number, number, number]; mist: [number, number]; pool: [number, number, number, number]; /** この章を塗る、絵の具 */ ink: string; age: number }
export const HUES: Hue[] = [
  { sun: [-0.55, 0.62, 0.62], key: [2.5, 1.75, 1.25], fill: [0.62, 0.085, 0.055], deep: [0.10, 0.010, 0.008], haze: [0.42, 0.018, 0.012], mist: [5.5, 13.5], pool: [1.6, 1.5, 3.4, 0.55], ink: '#9c0f12', age: 0 },
  { sun: [0.72, 0.52, 0.48], key: [3.0, 1.75, 0.70], fill: [0.42, 0.20, 0.085], deep: [0.085, 0.034, 0.016], haze: [0.30, 0.13, 0.035], mist: [9, 30], pool: [0, 1.5, 3, 0], ink: '#b86a16', age: 0.28 },
  { sun: [-0.30, 0.80, 0.52], key: [1.15, 1.75, 1.25], fill: [0.060, 0.150, 0.115], deep: [0.012, 0.034, 0.028], haze: [0.020, 0.060, 0.048], mist: [8, 24], pool: [-1.2, 1.7, 3.2, 0.35], ink: '#1d4d3f', age: 0.48 },
  { sun: [0.10, 0.62, 0.78], key: [1.7, 1.45, 1.9], fill: [0.090, 0.070, 0.230], deep: [0.020, 0.014, 0.060], haze: [0.030, 0.020, 0.080], mist: [8, 30], pool: [0, 1.5, 3, 0], ink: '#37278a', age: 0.66 },
  { sun: [-0.62, 0.60, 0.50], key: [1.55, 1.32, 1.02], fill: [0.46, 0.43, 0.40], deep: [0.150, 0.130, 0.115], haze: [0.80, 0.72, 0.60], mist: [10, 34], pool: [0, 1.5, 3, 0], ink: '#ded2bd', age: 0.85 },
  { sun: [-0.45, 0.60, 0.68], key: [2.6, 1.9, 1.4], fill: [0.66, 0.100, 0.060], deep: [0.11, 0.012, 0.009], haze: [0.50, 0.026, 0.016], mist: [6.0, 15], pool: [0, 1.7, 4.2, 0.75], ink: '#b01518', age: 1 },
];
const triple = (to: Color, v: [number, number, number]) => to.setRGB(...v);
export function dress(i: number) { const h = HUES[i]; light.sunWay.value.set(...h.sun).normalize(); triple(light.key.value, h.key); triple(light.fill.value, h.fill); triple(light.deep.value, h.deep); triple(light.haze.value, h.haze); light.mist.value.set(...h.mist); light.pool.value.set(...h.pool); light.age.value = h.age; }
