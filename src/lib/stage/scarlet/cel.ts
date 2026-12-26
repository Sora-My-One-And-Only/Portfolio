import { type BufferGeometry, DoubleSide, FrontSide, Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3, Vector4 } from 'three';
import { raw } from '../raw';

/** この世界の色 */
export const TONE = { black: '#171a21', grey: '#59616f', red: '#e0211b', deep: '#7d1016', ember: '#ff7a1c', hot: '#ffe0a0', gold: '#ffb23a', violet: '#8f4bff', fur: '#f8f1e8', pink: '#efb3a6', ink: '#14161c' };

interface AirOptions { low: string; high: string; heart?: string; lean?: number; core?: [number, number, number, number]; fog?: [number, number, number, number]; sun?: [number, number, number]; back?: [number, number, number]; edge?: string; rim?: number }
/** 1 つの場面の空気：背景の色・霧・光の向き。背景も、霧に沈むものも、同じ式で塗るので、境目が見えない */
export function air({ low, high, heart = '#ffffff', lean = 0, core = [0.5, 0.5, 0.5, 0], fog = [5, 14, 0, 0.5], sun = [-0.45, 0.62, 0.64], back = [0.55, 0.62, -0.56], edge = '#ffffff', rim = 1 }: AirOptions) {
  return { pane: { value: new Vector4(0, 0, 1, 1) }, low: { value: raw(low) }, high: { value: raw(high) }, heart: { value: raw(heart) }, lean: { value: lean }, core: { value: new Vector4(...core) }, fog: { value: new Vector4(...fog) }, sun: { value: new Vector3(...sun).normalize() }, back: { value: new Vector3(...back).normalize() }, edge: { value: raw(edge) }, rim: { value: rim }, time: { value: 0 } };
}
export type Air = ReturnType<typeof air>;

export const HAZE = `uniform vec4 pane, core; uniform vec3 low, high, heart; uniform float lean;
vec2 inPane() { return (gl_FragCoord.xy - pane.xy) / pane.zw; }
vec3 haze() { vec2 q = inPane(); vec3 c = mix(low, high, smoothstep(0.0, 1.0, q.y + (q.x - 0.5) * lean)); vec2 d = (q - core.xy) * vec2(pane.z / pane.w, 1.0) / core.z; return mix(c, heart, core.w * exp(-dot(d, d))); }`;
const VERT = `attribute vec3 color; uniform float bend, reach, root; varying vec3 vN, vP, vTint, vAt; varying float vY; varying vec2 vUv;
void main() {
  vec3 q = position, n = normal;
  #ifdef BEND
  { float s = max(0.0, q.y - root), k = bend / reach, a = k * s, c = cos(a), d = sin(a); if (abs(k) > 0.001) q.xy = vec2((1.0 - c) / k + q.x * c, min(q.y, root) + d / k - q.x * d); n.xy = vec2(n.x * c + n.y * d, n.y * c - n.x * d); }
  #endif
  vec4 w = modelMatrix * vec4(q, 1.0), v = viewMatrix * w; vP = v.xyz; vY = w.y; vAt = position; vN = normalize(normalMatrix * n); vTint = pow(color, vec3(0.4545)); vUv = uv; gl_Position = projectionMatrix * v;
}`;
const TOP = `uniform vec2 slit; uniform vec3 sun, back, edge; uniform vec4 fog; uniform float rim, ghost, time, on; varying vec3 vN, vP, vTint, vAt; varying float vY; varying vec2 vUv;
${HAZE}
/** 透かして見る帯の中だけ、外側を描かない */
void cut() {
  #ifdef XRAY
  vec2 g = gl_FragCoord.xy - pane.xy; if (abs((g.x - g.y * 0.57735) / pane.w - slit.x) < slit.y) discard;
  #endif
}
/** 奥ほど、足もとほど、霧に沈む */
float sunk() { float k = clamp((vY - fog.z) / (fog.w - fog.z), 0.0, 1.0); return max(ghost, 1.0 - (1.0 - smoothstep(fog.x, fog.y, -vP.z)) * k * k * (3.0 - 2.0 * k)); }
`;
const CLOTH = `${TOP}
void main() {
  cut(); vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), e = normalize(-vP); float l = dot(n, sun), w = fwidth(l) + 0.004;
  // 影・地・明るい所の 3 段。段の境目は、くっきり切る
  vec3 c = vTint * mix(0.60, 1.0, smoothstep(-w, w, l - 0.16)); c += (vTint * 0.50 + 0.050) * smoothstep(-w, w, l - 0.70);
  // うしろの白い霧が、縁に回りこむ
  float f = (1.0 - max(0.0, dot(n, e))) * (0.70 + 0.55 * dot(n, back)); c = mix(c, edge, smoothstep(0.52, 0.60, f) * rim);
  gl_FragColor = vec4(mix(c, haze(), sunk()), 1.0);
}`;
const LAMP = `${TOP} uniform float runs;
void main() { cut(); float k = fract(vUv.x * runs - time * 0.9), hit = exp(-pow((k - 0.5) * 7.0, 2.0)) * on * step(0.01, runs); vec3 c = mix(vTint * mix(0.46, 1.0, on), vec3(1.0, 0.90, 0.66), hit); gl_FragColor = vec4(mix(c, haze(), sunk() * 0.82), 1.0); }`;
/** 面をおおう三角の網と、X の形の目 */
const VISOR = `${TOP} uniform float wave;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bar(vec2 p, float a, float far, float thick) { p = vec2(p.x * cos(a) + p.y * sin(a), p.y * cos(a) - p.x * sin(a)); float t = clamp(abs(p.x) / far, 0.0, 1.0); return abs(p.y) - thick * (0.55 + 0.45 * t) + max(0.0, abs(p.x) - far) * 2.0; }
void main() {
  cut(); vec2 p = vAt.xy * 6.4; vec3 k = vec3(p.y * 1.1547, p.x + p.y * 0.57735, p.x - p.y * 0.57735) * 3.0, f = abs(fract(k) - 0.5), w = fwidth(k), g = smoothstep(0.5 - 0.055 - w, vec3(0.5 - 0.035), f);
  float net = max(g.x, max(g.y, g.z)), dice = hash(floor(k.xy) + floor(k.z) * 17.0), r = length(p);
  vec2 q = vec2(abs(p.x) - 0.43, p.y + 0.04); float eye = min(bar(q, 1.12, 0.37, 0.105), bar(q, -1.12, 0.37, 0.105)), px = fwidth(eye), lit = smoothstep(px, -px, eye) * on;
  vec3 c = mix(vec3(0.075, 0.040, 0.036), vec3(0.42, 0.13, 0.05), pow(max(0.0, dot(normalize(vN), normalize(vec3(-0.3, 0.5, 0.8)))), 3.0) * 0.5);
  float ring = exp(-pow((r - wave * 1.7) * 5.0, 2.0)) * step(0.001, wave); c = mix(c, vec3(0.95, 0.36, 0.08), (0.10 + 0.22 * dice * (0.6 + 0.4 * sin(time * 1.3 + dice * 40.0))) * (0.25 + 0.75 * on)); c = mix(c, vec3(1.0, 0.44, 0.10), net * (0.20 + 0.42 * on + 0.6 * ring));
  c += vec3(1.0, 0.34, 0.06) * exp(-max(0.0, eye) * 8.5) * 0.62 * on; c = mix(c, mix(vec3(1.0, 0.52, 0.12), vec3(1.0, 0.94, 0.74), smoothstep(0.0, -0.085, eye)), lit); c = mix(c, vec3(0.30, 0.12, 0.07), smoothstep(px, -px, eye) * (1.0 - on) * 0.8);
  gl_FragColor = vec4(mix(c, haze(), sunk() * 0.88), 1.0);
}`;
export type Coat = ReturnType<typeof coat>;
/** 1 羽の体に使う材料。bend：耳の曲がり具合、ghost：霧へ透かす濃さ、slit：中が見える所、on：線がつながっているか */
export function coat(air: Air, { xray = false }: { xray?: boolean } = {}) {
  const own = { ghost: { value: 0 }, slit: { value: new Vector2() }, on: { value: 0 }, wave: { value: 0 } };
  const make = (fragmentShader: string, { ear, runs = 0, thin = false, seen = xray }: { ear?: { value: number }; runs?: number; thin?: boolean; seen?: boolean } = {}) => new ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms: { ...air, ...own, bend: ear ?? { value: 0 }, reach: { value: 0.40 }, root: { value: 0.06 }, runs: { value: runs } }, defines: { ...(ear ? { BEND: '' } : {}), ...(seen ? { XRAY: '' } : {}) }, side: thin ? DoubleSide : FrontSide });
  return { ...own, cloth: make(CLOTH), thin: make(CLOTH, { thin: true }), lamp: make(LAMP), cord: make(LAMP, { runs: 1.4 }), visor: make(VISOR), fur: make(CLOTH, { seen: false }), ear: (value: { value: number }) => ({ shell: make(CLOTH, { ear: value, thin: true }), core: make(CLOTH, { ear: value }), lamp: make(LAMP, { ear: value }), wire: make(LAMP, { ear: value, runs: 1 }), fur: make(CLOTH, { ear: value, seen: false }) }) };
}
/** 物 1 つの材料（人ではないもの） */
export const paint = (air: Air, { lamp = false, thin = false, ghost = 0 } = {}) => new ShaderMaterial({ vertexShader: VERT, fragmentShader: lamp ? LAMP : CLOTH, uniforms: { ...air, ghost: { value: ghost }, on: { value: 1 }, slit: { value: new Vector2() }, runs: { value: 0 }, bend: { value: 0 }, reach: { value: 1 }, root: { value: 0 } }, side: thin ? DoubleSide : FrontSide });

/** 場面のいちばん奥の、霧だけの面。net は、三角の網の濃さ（脳の中の場面） */
export function backdrop(air: Air, net = 0) {
  const m = new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...air, net: { value: net }, wave: { value: 0 } }, vertexShader: 'void main() { gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }', fragmentShader: `${HAZE} uniform float net, time, wave;
    void main() { vec3 c = haze(); if (net > 0.0) { vec2 q = (inPane() - vec2(0.5, 0.52)) * vec2(pane.z / pane.w, 1.0); float r = length(q); vec3 k = vec3(q.y * 1.1547, q.x + q.y * 0.57735, q.x - q.y * 0.57735) * 7.0, f = abs(fract(k) - 0.5), w = fwidth(k), g = smoothstep(vec3(0.5) - w * 1.5, vec3(0.5) - w * 0.4, f);
      float line = max(g.x, max(g.y, g.z)), far = smoothstep(0.16, 0.95, r), hit = exp(-pow((r - fract(time * 0.10) * 1.7) * 6.0, 2.0)) * 0.5 + exp(-pow((r - wave * 1.6) * 4.0, 2.0)) * step(0.001, wave) * 1.4; c = mix(c, vec3(0.94, 0.20, 0.12), line * net * far * (0.30 + hit)); } gl_FragColor = vec4(c, 1.0); }` });
  const one = new Mesh<BufferGeometry, ShaderMaterial>(new PlaneGeometry(1, 1), m); one.frustumCulled = false; one.renderOrder = -10; return one;
}
