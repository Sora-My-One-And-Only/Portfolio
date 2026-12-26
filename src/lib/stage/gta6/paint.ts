import { AdditiveBlending, BackSide, BufferAttribute, type BufferGeometry, Color, DoubleSide, FrontSide, Mesh, PlaneGeometry, ShaderMaterial, type Texture, Vector2, Vector3, Vector4 } from 'three';
import { raw } from '../raw';

/** 升のすき間と、輪郭線の色 */
export const PLUM = '#1d002e';
/** 空と光の色：夕焼け・たそがれ・夜・日の沈みぎわ。lit は光の当たる所、shade は影に掛ける色 */
const MOODS = [
  { top: '#3f62e0', high: '#a14fd6', mid: '#ff6fa6', low: '#ffc06a', lit: '#fff3e0', shade: '#8a62bf', rim: '#ffa25e', sea: '#2cb4c8', deep: '#3a63cf' },
  { top: '#33279a', high: '#7d35b8', mid: '#e8509e', low: '#ff9a62', lit: '#ffdcd0', shade: '#6d4bb0', rim: '#ff7f6e', sea: '#3a78c8', deep: '#38309c' },
  { top: '#120a3c', high: '#2a1468', mid: '#6b2390', low: '#c23a90', lit: '#c9b4ff', shade: '#4c3a96', rim: '#ff4fa8', sea: '#2a3c9c', deep: '#160f4c' },
  { top: '#5a3fc0', high: '#c44fb4', mid: '#ff7d72', low: '#ffd06c', lit: '#ffe6bc', shade: '#7c4fa6', rim: '#ffc05e', sea: '#e0708e', deep: '#6a3f9e' },
].map(one => Object.fromEntries(Object.entries(one).map(([name, hex]) => [name, raw(hex)])) as Record<Tone, Color>);
type Tone = 'top' | 'high' | 'mid' | 'low' | 'lit' | 'shade' | 'rim' | 'sea' | 'deep';
/** すべての材料が分け合う値。升を 1 つ描く前に、その升の分へ替える */
export const air = {
  pane: { value: new Vector4(0, 0, 1, 1) }, time: { value: 0 }, night: { value: 0 }, thick: { value: 2 }, miles: { value: 0 }, sun: { value: new Vector3(-0.52, 0.62, 0.59).normalize() }, back: { value: new Vector3(0.72, 0.30, -0.62).normalize() },
  ...Object.fromEntries((Object.keys(MOODS[0]) as Tone[]).map(name => [name, { value: MOODS[0][name].clone() }])) as Record<Tone, { value: Color }>,
};
/** 章ごとの空：表紙・プロフィール・作品は夕焼け、記事はたそがれ、連絡先は夜、お礼は日の沈みぎわ */
const HOURS = [0, 0, 0, 1, 2, 3], DARK = [0, 0.35, 1, 0.1];
/** a の章の空から、b の章の空へ */
export function mood(a: number, b: number, k: number) {
  const [x, y] = [HOURS[a], HOURS[b]];
  for (const name of Object.keys(MOODS[0]) as Tone[]) air[name].value.lerpColors(MOODS[x][name], MOODS[y][name], k);
  air.night.value = DARK[x] + (DARK[y] - DARK[x]) * k;
}

export const NOISE = `float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }`;
const TOP = `uniform vec3 top, high, mid, low, lit, shade, rim, sea, deep, sun, back; uniform vec4 pane; uniform float time, night, miles;
const vec3 INK = vec3(0.114, 0.0, 0.180), HOT = vec3(1.0, 0.955, 0.850);
${NOISE}
/** 空の色。y は、地平線を 0、真上を 1 とする */
vec3 sky(float y) { vec3 c = mix(low, mid, smoothstep(0.0, 0.34, y)); c = mix(c, high, smoothstep(0.26, 0.70, y)); return mix(c, top, smoothstep(0.62, 1.0, y)); }
`;
const VERT = `attribute vec3 color; uniform vec2 bend; uniform float time; varying vec3 vN, vW, vTint, vAt; varying vec2 vUv;
vec3 bent(vec3 q) { float y = max(0.0, q.y); q.xz += bend * y * y; q.y -= dot(bend, bend) * y * y * y * 0.5; return q; }
`;
const FRAG = `${TOP} varying vec3 vN, vW, vTint, vAt; varying vec2 vUv; uniform float gloss, on; uniform vec3 print; uniform sampler2D words;
void main() {
  #ifdef WADE
  if (vW.y < 0.0) discard;
  #endif
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), e = normalize(cameraPosition - vW), tint = vTint;
  #ifdef PRINT
  // アロハの花柄
  { vec2 g = vec2(atan(vAt.x, vAt.z + 0.25) * 2.3, vAt.y * 4.6), id = floor(g), f = fract(g) - 0.5 + (vec2(hash(id), hash(id + 3.7)) - 0.5) * 0.30; float r = length(f), a = atan(f.y, f.x) + hash(id + 9.1) * 6.28, d = r - 0.27 * (0.70 + 0.30 * cos(a * 5.0)), w = fwidth(r) + 0.004, some = step(0.24, hash(id + 5.3)); tint = mix(tint, print, some * smoothstep(w, -w, d)); tint = mix(tint, vec3(1.0, 0.86, 0.42), some * smoothstep(w, -w, r - 0.065)); }
  #endif
  #ifdef TOWER
  // 窓：夜に近いほど、明かりが増える
  { vec2 g = vec2(abs(n.x) > 0.5 ? vW.z : vW.x, vW.y * 0.85) * gloss, id = floor(g), f = abs(fract(g) - 0.5); float hole = step(max(f.x * 1.25, f.y), 0.30) * step(abs(n.y), 0.5), lamp = step(1.0 - 0.18 - 0.40 * night, hash(id + floor(vW.x * 0.4) * 7.0)); tint = mix(tint, mix(tint * 0.72, vec3(1.0, 0.82, 0.50), lamp), hole); if (hole * lamp > 0.5) { gl_FragColor = vec4(mix(tint, tint * 1.05, night), 1.0); return; } }
  #endif
  #ifdef ROAD
  // 走る道：真ん中の点線と、両端の線
  { float x = vW.x + miles, w = fwidth(vW.z) + 0.002, wx = fwidth(vW.x) * 2.0 + 0.02, mark = smoothstep(w, -w, abs(vW.z + 1.55) - 0.07) * smoothstep(-wx, wx, 1.5 - abs(mod(x, 6.0) - 3.0)); mark = max(mark, smoothstep(w, -w, abs(abs(vW.z + 1.55) - 3.55) - 0.07)); float wear = smoothstep(0.46, 0.54, noise(vec2(x * 0.16, vW.z * 1.7))); tint = mix(tint * mix(0.95, 1.05, wear), vec3(1.0, 0.86, 0.62), mark); }
  #endif
  float l = dot(n, sun), w = fwidth(l) * 0.7 + 0.006, lamp = smoothstep(-w, w, l - 0.10); vec3 day = tint * lit;
  vec3 c = mix(tint * shade + low * tint * 0.16 * clamp(0.5 - n.y, 0.0, 1.0), day, lamp);
  c = mix(c, mix(day, HOT, 0.40), smoothstep(-w, w, l - 0.78)); c *= mix(1.0, 0.86, smoothstep(-w, w, -l - 0.42));
  #ifdef GLOSS
  { vec3 r = reflect(-e, n); float y = r.y + 0.04 * sin(r.x * 6.0 + r.z * 5.0), f = pow(1.0 - max(0.0, dot(n, e)), 2.0), a = fwidth(y) + 0.012; vec3 env = mix(mix(INK * 2.0, high, 0.42), sky(clamp(y * 1.05, 0.0, 1.0)), smoothstep(-a, a, y));
    c = mix(c, env, gloss * (0.26 + 0.74 * f)); c = mix(c, HOT, 0.75 * min(1.0, gloss * 1.6) * smoothstep(-a, a, y - 0.52) * smoothstep(a, -a, y - 0.60)); }
  #endif
  #ifdef LENS
  // めがねに映る、通りすぎる椰子
  { vec2 q = vUv; float y = q.y; c = mix(mix(vec3(0.98, 0.42, 0.62), vec3(1.0, 0.70, 0.42), smoothstep(0.45, 0.0, y)), vec3(0.24, 0.08, 0.40), smoothstep(0.30, 0.95, y)); float x = fract(q.x * 0.62 + time * 0.16) - 0.5, bow = 0.10 * y * y; vec2 h = vec2(x - bow, y - 0.60); float a = atan(h.y, h.x), r = length(h), leaf = 0.26 * (0.42 + 0.58 * abs(cos(a * 3.5 + 0.4))) * (0.75 + 0.25 * sin(a)), d = min(max(abs(x - bow) - 0.022, y - 0.60), r - leaf); c = mix(c, INK * 1.25, smoothstep(0.012, -0.012, d)); c = mix(c, HOT, 0.55 * smoothstep(0.02, -0.02, abs(q.x - 0.22 - q.y * 0.25) - 0.055)); }
  #endif
  #ifdef WORDS
  { vec4 t = texture2D(words, vec2(vUv.x + print.x, vUv.y)); c = mix(INK * 1.1, mix(vec3(1.0, 0.80, 0.46), HOT, 0.35), t.r); }
  #endif
  float edge = (1.0 - max(0.0, dot(n, e))) * (0.55 + 0.60 * max(0.0, dot(n, back))), ew = fwidth(edge) + 0.012; c = mix(c, rim, 0.85 * smoothstep(-ew, ew, edge - 0.64));
  #ifdef GLOW
  c = mix(tint * 0.52, mix(tint, HOT, 0.30), on);
  #endif
  #ifdef SUNK
  c = mix(c, mix(deep, sea, 0.6), 0.42);
  #endif
  gl_FragColor = vec4(c, 1.0);
}`;
export type Kind = 'MATTE' | 'SUNK' | 'GLOSS' | 'GLOW' | 'LENS' | 'PRINT' | 'TOWER' | 'ROAD' | 'WORDS';
interface Options { wade?: boolean; gloss?: number; on?: { value: number }; print?: string; bend?: { value: Vector2 }; thin?: boolean; words?: Texture; slide?: { value: Vector3 } }
const still = { value: new Vector2() };
/** 封面の絵の塗り方：影・地・いちばん明るい所を、くっきり分け、うしろの夕日を縁に回りこませる */
export function tone(kind: Kind = 'MATTE', { gloss = 0.6, on = { value: 1 }, print = '#ffffff', bend = still, thin = false, words, slide, wade = false }: Options = {}) {
  return new ShaderMaterial({ uniforms: { ...air, gloss: { value: gloss }, on, print: slide ?? { value: raw(print) }, bend, words: { value: words ?? null } }, defines: { [kind]: '', ...(wade ? { WADE: '' } : {}) }, side: thin ? DoubleSide : FrontSide, fragmentShader: FRAG,
    vertexShader: `${VERT} void main() { vec4 w = modelMatrix * vec4(bent(position), 1.0);
#ifdef SUNK
 w.x += sin(w.y * 13.0 + time * 2.6) * 0.035 * min(1.0, -w.y * 3.0);
#endif
 vW = w.xyz; vAt = position; vN = transpose(inverse(mat3(modelMatrix))) * normal; vTint = pow(color, vec3(0.4545)); vUv = uv; gl_Position = projectionMatrix * viewMatrix * w; }` });
}
/** 同じ場所にある角の向きを平均して、輪郭線がちぎれないようにする */
function soften(shape: BufferGeometry) {
  if (shape.getAttribute('soft')) return;
  const at = shape.getAttribute('position'), n = shape.getAttribute('normal'), sums = new Map<string, Vector3>(), key = (i: number) => `${Math.round(at.getX(i) * 900)},${Math.round(at.getY(i) * 900)},${Math.round(at.getZ(i) * 900)}`, soft = new Float32Array(at.count * 3);
  for (let i = 0; i < at.count; i++) { const k = key(i), v = sums.get(k) ?? new Vector3(); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); sums.set(k, v); }
  for (let i = 0; i < at.count; i++) { const v = sums.get(key(i))!, long = v.length() || 1; soft.set([v.x / long, v.y / long, v.z / long], i * 3); }
  shape.setAttribute('soft', new BufferAttribute(soft, 3));
}
const lines = new Map<unknown, ShaderMaterial>(), wading = {};
/** 濃い紫の輪郭線。面を、少しふくらませて、裏側だけを描く */
function line(bend: { value: Vector2 }, wade: boolean) {
  const key = wade ? wading : bend;
  if (!lines.has(key)) lines.set(key, new ShaderMaterial({ side: BackSide, uniforms: { ...air, bend }, defines: wade ? { WADE: '' } : {}, vertexShader: `attribute vec3 soft; uniform vec4 pane; uniform float thick; varying float vUp; ${VERT} void main() { vec4 p = projectionMatrix * modelViewMatrix * vec4(bent(position), 1.0); vUp = (modelMatrix * vec4(position, 1.0)).y; vec3 n = mat3(modelViewMatrix) * soft; p.xy += normalize(n.xy + vec2(1e-5)) * thick * 2.0 / pane.zw * p.w; gl_Position = p; }`, fragmentShader: `varying float vUp; void main() {
#ifdef WADE
if (vUp < 0.0) discard;
#endif
gl_FragColor = vec4(0.114, 0.0, 0.180, 1.0); }` }));
  return lines.get(key)!;
}
export const forgetLines = () => { lines.forEach(one => one.dispose()); lines.clear(); };
/** 形に、材料と輪郭線を付ける */
export function solid(shape: BufferGeometry, material: ShaderMaterial, outlined = true) {
  const one = new Mesh(shape, material);
  if (outlined) { soften(shape); const edge = new Mesh(shape, line(material.uniforms.bend as { value: Vector2 }, 'WADE' in material.defines)); one.add(edge); }
  return one;
}

/** 空：4 色の夕焼けと、くっきりした雲と、丸い太陽。horizon は、升の中での地平線の高さ */
export function heaven({ horizon = 0, span = 1, sun, clouds = 1 }: { horizon?: number; span?: number; sun?: [number, number, number]; clouds?: number } = {}) {
  const own = { horizon: { value: horizon }, span: { value: span }, disc: { value: new Vector3(...sun ?? [0, 0, 0]) }, clouds: { value: clouds }, drift: { value: 0 } };
  const one = new Mesh<BufferGeometry, ShaderMaterial>(new PlaneGeometry(1, 1), new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...air, ...own }, vertexShader: 'void main() { gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }', fragmentShader: `${TOP} uniform float horizon, span, clouds, drift; uniform vec3 disc;
    float puff(vec2 q) { return noise(q) * 0.52 + noise(q * 2.1 + 7.3) * 0.27 + noise(q * 4.3 + 1.9) * 0.14 + noise(q * 8.9 + 4.1) * 0.07; }
    void main() {
      vec2 q = (gl_FragCoord.xy - pane.xy) / pane.zw; float wide = pane.z / pane.w, y = clamp((q.y - horizon) / span, 0.0, 1.0); vec3 c = sky(y); vec2 s = (q - disc.xy) * vec2(wide, 1.0); float r = length(s);
      if (disc.z > 0.0) { c = mix(c, mix(low, HOT, 0.5), 0.55 * exp(-r / disc.z * 0.55)); float w = fwidth(r); c = mix(c, HOT, smoothstep(w, -w, r - disc.z)); }
      if (clouds > 0.0) { vec2 g = vec2(q.x * wide * 1.45 + drift, y * 4.4); float d = puff(g) - mix(0.70, 0.50, smoothstep(0.02, 0.22, y) * smoothstep(1.05, 0.55, y)) - (1.0 - clouds) * 0.2, under = puff(g - vec2(-0.05, 0.22)) - 0.50, w = fwidth(d) + 0.004; vec3 body = mix(sky(min(1.0, y + 0.10)), mid, 0.42), bright = mix(low, HOT, 0.35); c = mix(c, body, 0.78 * smoothstep(-w, w, d)); c = mix(c, bright, (1.0 - 0.55 * night) * 0.88 * smoothstep(-w, w, d) * smoothstep(0.02 + w, 0.02 - w, under)); }
      if (night > 0.5) { vec2 g = q * vec2(wide, 1.0) * 26.0, id = floor(g); float d = length(fract(g) - 0.5 - (vec2(hash(id), hash(id + 2.0)) - 0.5) * 0.7); c += HOT * (night - 0.5) * 1.3 * step(0.93, hash(id + 6.0)) * smoothstep(0.07, 0.02, d) * smoothstep(0.35, 0.8, y); }
      gl_FragColor = vec4(c, 1.0);
    }` }));
  one.frustumCulled = false; one.renderOrder = -10;
  return Object.assign(one, { own });
}
/** 水：遠くは空を映し、手前は水の色。波は、横に伸びたくっきりした筋。pool は、光の網がゆれるプール、wake は、船のうしろの白い波 */
export function water({ pool = false, wake = 0, run = 0 }: { pool?: boolean; wake?: number; run?: number } = {}) {
  return new ShaderMaterial({ uniforms: { ...air, wake: { value: wake }, run: { value: run }, ripple: { value: new Vector4(0, 0, -9, 0) } }, defines: pool ? { POOL: '' } : {}, vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `${TOP} varying vec3 vW; uniform float wake, run; uniform vec4 ripple;
    float web(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = vec2(hash(i + g), hash(i + g + 5.1)); o = 0.5 + 0.42 * sin(time * 0.7 + 6.28 * o); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
    void main() {
      vec3 e = normalize(cameraPosition - vW); vec2 q = vW.xz + vec2(run * time, 0.0); vec3 c;
      #ifdef POOL
      vec2 g = q * 1.25 + vec2(noise(q * 1.6 + time * 0.2), noise(q * 1.6 - time * 0.17)) * 0.55; float d = web(g), w = fwidth(d) + 0.01, r = length(vW.xz - ripple.xy); c = mix(sea * 0.80 + vec3(0.0, 0.10, 0.10), sea + vec3(0.10, 0.26, 0.22), smoothstep(0.62, 0.10, d)); c = mix(c, vec3(0.90, 1.0, 0.96), 0.80 * smoothstep(0.075 + w, 0.075 - w, d)); float ring = abs(r - ripple.z); c = mix(c, vec3(0.92, 1.0, 0.98), ripple.w * smoothstep(0.10, 0.04, ring));
      #else
      // 波の筋は、遠くても近くても、画面の上で同じくらいの大きさにする（遠くで、ざらつかないように）
      vec2 rel = (vW.xz - cameraPosition.xz) / max(0.05, cameraPosition.y - vW.y), right = normalize(vec2(viewMatrix[0][0], viewMatrix[2][0])); float d = max(0.3, length(rel)), a, w; vec2 g = vec2(dot(rel, right) / pow(d, 0.72) * 1.35 + run * time * right.x * 0.20, log(d) * 3.1);
      c = mix(sea, deep, smoothstep(1.4, 6.5, d) * 0.75); c = mix(c, mix(mid, high, 0.30), smoothstep(4.0, 20.0, d) * 0.88); a = noise(g * vec2(1.0, 2.3) + vec2(time * 0.22, -time * 0.10)) * 0.62 + noise(g * vec2(2.3, 4.9) + vec2(7.0 - time * 0.18, time * 0.15)) * 0.38; w = fwidth(a) + 0.008;
      c = mix(c, mix(c, deep, 0.45), smoothstep(-w, w, 0.38 - a)); c = mix(c, mix(low, HOT, 0.30), 0.80 * smoothstep(-w, w, a - 0.665));
      if (wake > 0.0) { float x = -vW.x, z = abs(vW.z + 0.04 * sin(vW.x * 2.0 + time * 5.0)), open = 0.34 + 0.30 * max(0.0, x), n = noise(vec2(q.x * 2.2, vW.z * 3.4)) * 0.6 + noise(vec2(q.x * 5.0, vW.z * 7.0)) * 0.4, foam = smoothstep(0.30 + 0.10 * x, 0.0, abs(z - open)) * smoothstep(-1.7, -0.9, x) * smoothstep(11.0, 3.0, x) + 0.55 * smoothstep(open, open * 0.2, z) * smoothstep(0.6, 1.6, x) * smoothstep(9.0, 2.0, x), v = fwidth(n) + 0.02; c = mix(c, vec3(1.0, 0.97, 0.98), smoothstep(-v, v, foam + n - 1.02)); c = mix(c, sea + vec3(0.12, 0.16, 0.12), 0.45 * smoothstep(-v, v, foam + n - 0.80)); }
      #endif
      gl_FragColor = vec4(c, 1.0);
    }` });
}
/** ネオンのまわりの、にじんだ光 */
export function halo(color: string, on: { value: number }) {
  return new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...air, ink: { value: raw(color) }, on }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); gl_Position = projectionMatrix * c; }', fragmentShader: 'uniform vec3 ink; uniform float on, night; varying vec2 vUv; void main() { float r = length(vUv - 0.5) * 2.0, k = pow(max(0.0, 1.0 - r), 2.2) * on * (0.22 + 0.62 * night); gl_FragColor = vec4(ink * k, 1.0); }' });
}
