import { type Color, DoubleSide, FrontSide, ShaderMaterial, type Side, Vector2, Vector3, Vector4 } from 'three';
import { raw } from '../raw';

/** 版木のインク。どの場面も、この色だけで刷る */
export const INK = '#0c0707', RED = '#c4141b', SUN = '#ffab0a', BONE = '#f3efe6', WINE = '#4d090d', RUST = '#8a1d12', DUST = '#e88a14';
/** どの絵も見る値：時計（指している間は、ゆっくり進む）と、赭色に褪せる割合、いま描いている所（画素） */
export const air = { time: { value: 0 }, eye: { value: 0 }, pane: { value: new Vector4(0, 0, 1, 1) } };

export const BASE = `uniform float time, eye; uniform vec4 pane;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
vec3 eyed(vec3 c) { float l = dot(c, vec3(0.30, 0.59, 0.11)); return mix(c, mix(vec3(0.10, 0.045, 0.02), vec3(0.98, 0.74, 0.30), smoothstep(0.02, 0.9, l)), eye); }
`;
const VERT = `attribute vec3 color; varying vec3 vN, vW, vTint, vAt; varying vec2 vUv;
vec3 srgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(0.41667)) - 0.055, step(0.0031308, c)); }
void main() {
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
  m = modelMatrix * instanceMatrix;
  #endif
  vTint = srgb(color); vUv = uv; vAt = position; vec4 w = m * vec4(position, 1.0); vW = w.xyz; vN = mat3(m) * normal; gl_Position = projectionMatrix * viewMatrix * w;
}`;

/** 場面ごとの明かり。lamp の w が 0 なら向き、1 なら場所（焚き火）。cut は、黒から本色・本色から明るい所への境 */
export const light = (lamp: [number, number, number], { point = false, cut = [0.1, 0.62], lit = BONE, shade = INK, reach = 3 }: { point?: boolean; cut?: [number, number]; lit?: string; shade?: string; reach?: number } = {}) => {
  const at = new Vector3(...lamp); if (!point) at.normalize();
  return { lamp: { value: new Vector4(at.x, at.y, at.z, +point) }, cut: { value: new Vector2(...cut) }, lit: { value: raw(lit) }, shade: { value: raw(shade) }, reach: { value: reach } };
};
export type Light = ReturnType<typeof light>;

/** 彫って刷った物。明るさは「黒・本色・明るい」の 3 段だけで、境目は、彫刻刀の筋が、のこぎりの歯のように残る。tone を渡すと、頂点の色のかわりに、その色で刷る。rough は、歯の長さ */
export const cut = (lamp: Light, { tone, teeth = 24, rough = 1, side = FrontSide }: { tone?: string; teeth?: number; rough?: number; side?: Side } = {}) => new ShaderMaterial({
  uniforms: { ...air, ...lamp, tone: { value: raw(tone ?? '#ffffff') }, own: { value: +!!tone }, teeth: { value: teeth }, rough: { value: rough } }, side, vertexShader: VERT,
  fragmentShader: `${BASE}uniform vec4 lamp; uniform vec2 cut; uniform vec3 lit, shade, tone; uniform float own, teeth, rough, reach; varying vec3 vN, vW, vTint, vAt;
  void main() {
    vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), to = lamp.xyz - vW * lamp.w; float far = length(to), l = dot(n, to / far); if (lamp.w > 0.5) l *= clamp(reach / far, 0.0, 1.3);
    float q = (vAt.y + vAt.z * 0.35 + vAt.x * 0.2) * teeth + noise(vAt.zy * 5.0 + vAt.x * 3.0) * 1.5, h = abs(fract(q) - 0.5) * 2.0, long_ = rough * mix(0.10, 0.62, hash(vec2(floor(q), 3.0))), k = l + (h - 0.5) * long_ * smoothstep(0.55, 0.2, fwidth(q)), w = fwidth(l) + 0.015;
    vec3 base = mix(vTint, tone, own), c = mix(mix(shade, base, smoothstep(-w, w, k - cut.x)), mix(base, lit, 0.88), smoothstep(-w, w, k - cut.y)); gl_FragColor = vec4(eyed(c), 1.0);
  }` });
/** 明暗のない、切り抜いた紙のような 1 色。tone を渡さなければ、頂点の色 */
export const flat = (tone?: string | Color, more: { alpha?: number; depth?: boolean } = {}) => new ShaderMaterial({
  uniforms: { ...air, tone: { value: typeof tone === 'string' ? raw(tone) : tone ?? raw('#ffffff') }, own: { value: +!!tone }, alpha: { value: more.alpha ?? 1 } }, side: DoubleSide, vertexShader: VERT, transparent: more.alpha !== undefined, depthTest: more.depth ?? true, depthWrite: more.depth ?? true,
  fragmentShader: `${BASE}uniform vec3 tone; uniform float own, alpha; varying vec3 vTint; void main() { gl_FragColor = vec4(eyed(mix(vTint, tone, own)), alpha); }` });
