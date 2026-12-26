import { DoubleSide, FrontSide, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';

type Four = [string, string, string, string];
/** 海報 1 枚分の墨：地の色と、料ごとの、暗い方から明るい方への 4 段 */
export interface Inks { bg: string; other: string; /** 地の模様：0 なし・1 放射の筋・2 横の帯 */ plan: number; shell: Four; steel: Four; mark: Four; cloth: Four; fur: Four; sun: [number, number, number] }
/** 料の番号。頂点の色に、番号と、明るさの足し引き（-1〜1）を入れておく。実際の色は、刷る海報の墨で決まる */
export const KIND = { shell: 0, steel: 1, mark: 2, cloth: 3, fur: 4 } as const;
const two = (x: number) => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, '0');
export const ink = (kind: keyof typeof KIND, bias = 0) => `#${two(KIND[kind] / 4)}${two((bias + 1) / 2)}00`;

const rgb = (hex: string) => new Vector3(...[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]);
/** 場面ぜんたいで分け合う値。海報を 1 枚刷るごとに、墨を入れ替える */
export const print = {
  inks: { value: Array.from({ length: 20 }, () => new Vector3()) }, bg: { value: new Vector3() }, other: { value: new Vector3() }, plan: { value: 0 }, sun: { value: new Vector3(0, 1, 0) },
  /** 海報の境目（ななめの直線）と、どちら側を刷るか */
  edge: { value: new Vector3(0, 1, 0) }, side: { value: 0 }, time: { value: 0 }, view: { value: new Vector3(1, 1, 0) },
};
export function load(inks: Inks) {
  [inks.shell, inks.steel, inks.mark, inks.cloth, inks.fur].flat().forEach((hex, i) => print.inks.value[i].copy(rgb(hex)));
  print.bg.value.copy(rgb(inks.bg)); print.other.value.copy(rgb(inks.other)); print.plan.value = inks.plan; print.sun.value.set(...inks.sun).normalize();
}

export const CUT = 'uniform vec3 edge; uniform float side; void cut() { if ((dot(gl_FragCoord.xy, edge.xy) - edge.z) * side < 0.0) discard; }';
/** 4 段に塗り分ける、印刷物のような明暗。段の境目は、画素の幅だけなめらかにする */
export const TONES = `uniform vec3 inks[20], bg, other, sun; uniform float time;
vec3 tones(int kind, float k) { float w = fwidth(k) * 0.75 + 1e-4; vec3 c = inks[kind * 4]; c = mix(c, inks[kind * 4 + 1], smoothstep(0.40 - w, 0.40 + w, k)); c = mix(c, inks[kind * 4 + 2], smoothstep(0.64 - w, 0.64 + w, k)); return mix(c, inks[kind * 4 + 3], smoothstep(0.955 - w, 0.955 + w, k)); }`;
interface Look { move?: string; paint?: string; head?: string; uniforms?: Record<string, { value: unknown }>; flat?: boolean; both?: boolean; clear?: boolean }
/** 刷る物の見た目。paint では、kind（料）・k（明るさ）・c（色）・alpha を変えられる */
export const look = ({ move = '', paint = '', head = '', uniforms = {}, flat = false, both = false, clear = false }: Look = {}) => new ShaderMaterial({
  side: both ? DoubleSide : FrontSide, vertexColors: true, transparent: clear, uniforms: { ...print, ...uniforms },
  vertexShader: `uniform float time; ${head} varying vec3 vN, vAt, vTint, vRest; varying vec2 vUv; void main() { vUv = uv; vec3 p = position, n = normal; vTint = pow(color, vec3(1.0 / 2.2)); vRest = position; ${move} vec4 w = modelMatrix * vec4(p, 1.0); vAt = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `${CUT} ${TONES} ${head} varying vec3 vN, vAt, vTint, vRest; varying vec2 vUv;
void main() { cut(); vec3 n = ${flat ? 'normalize(cross(dFdx(vAt), dFdy(vAt)))' : 'normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0)'}; int kind = int(vTint.r * 4.0 + 0.5); float k = dot(n, sun) * 0.5 + 0.5 + (vTint.g * 2.0 - 1.0) * 0.6, alpha = 1.0; vec3 c = vec3(-1.0); ${paint} if (c.r < 0.0) c = tones(kind, k); gl_FragColor = vec4(c, alpha); }`,
});

/** 地：1 色と、その上のごく単純な模様 */
export function ground() {
  const sheet = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...print, aim: { value: new Vector3() } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `${CUT} uniform vec3 bg, other, view, aim; uniform float plan, time; varying vec2 vUv;
void main() { cut(); vec3 c = bg; vec2 q = (vUv - aim.xy) * vec2(view.x / view.y, 1.0);
  if (plan > 0.5 && plan < 1.5) { float a = (atan(q.y, q.x) / 6.2831853 + time * 0.004) * 26.0, f = abs(fract(a) - 0.5), w = fwidth(a) * 0.6; if (w > 0.4) w = 0.02; c = mix(bg, other, smoothstep(0.25 - w, 0.25 + w, f)); }
  if (plan > 1.5) { float s = q.y * 9.0 + 0.6 * sin(q.x * 1.3), f = abs(fract(s) - 0.5), w = fwidth(s) * 0.7; c = mix(bg, other, smoothstep(0.5 - 0.030 * (4.0 - s) - w, 0.5 - 0.030 * (4.0 - s) + w, f)); }
  gl_FragColor = vec4(c, 1.0); }` }));
  sheet.frustumCulled = false; sheet.renderOrder = -10;
  return { sheet, aim: (sheet.material as ShaderMaterial).uniforms.aim.value as Vector3 };
}
