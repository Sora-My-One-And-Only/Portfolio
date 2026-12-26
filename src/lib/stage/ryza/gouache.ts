import { BackSide, type BufferGeometry, Color, DoubleSide, FrontSide, Group, InstancedMesh, IcosahedronGeometry, Matrix4, Mesh, NotEqualStencilFunc, type Object3D, PlaneGeometry, ReplaceStencilOp, ShaderMaterial, Vector2, Vector3, type Vector3Tuple, Vector4 } from 'three';
import { dice, mix } from '../maths';
import { raw } from '../raw';

/** この世界の、物の色 */
export const HUES = { fur: '#fffaf0', navy: '#1d2568', blue: '#4a6fd8', leather: '#b0713f', bark: '#6f452b', plank: '#b98450', yellow: '#f2c14b', gem: '#e2443a', cream: '#fff3d6', gold: '#dba642', copper: '#bf6f4e', slate: '#33506b', steel: '#8fa3b8', sky: '#8ec5ee', leaf: '#8fbf55', stone: '#a9adb0' };

/** 1 日のうちの、ある時刻の光。warm：日なたへ混ぜる色、cool：日かげへ掛ける色、mist：遠くの霞、glow：空のにじむ光（画面の割合で、横・縦・大きさ・強さ）、cloud：雲の 4 色（日かげから日なたへ） */
export interface Light { top: string; mid: string; low: string; warm: string; cool: string; mist: string; line: string; heart: string; sun: Vector3Tuple; glow: [number, number, number, number]; cloud: [string, string, string, string]; leaf: [string, string, string, string]; grass: [string, string, string] }
export const DAY: Light = { top: '#3b86dc', mid: '#8cc7f3', low: '#f8f1da', warm: '#fff4d2', cool: '#949ed8', mist: '#cfe6f3', line: '#1f2660', heart: '#fffbee', sun: [-0.56, 0.70, 0.44], glow: [0.17, 0.52, 0.60, 0.94], cloud: ['#7ea9de', '#a8ccef', '#dbeaf7', '#fff8e3'], leaf: ['#3f7d5b', '#5f9f52', '#94c257', '#e6eb92'], grass: ['#6fae58', '#a5cf62', '#dfe780'] };
export const DUSK: Light = { top: '#2c3372', mid: '#8a68a8', low: '#fbb77c', warm: '#ffd9a0', cool: '#6a62ac', mist: '#d0909e', line: '#241c4e', heart: '#ffcf94', sun: [-0.80, 0.34, 0.36], glow: [0.62, 0.20, 0.62, 0.85], cloud: ['#7a68b0', '#c987a8', '#f8ab86', '#ffe6b0'], leaf: ['#2f4775', '#46698a', '#7f8f86', '#f2bd7c'], grass: ['#34507c', '#577f84', '#dcb878'] };

const three = (hexes: string[]) => hexes.map(raw);
/** 1 つの場面の光。場面の中のものは、みんなこれを共有するので、relight で、昼から夕方へ、まとめて替わる */
export function air(light: Light, fog: [number, number] = [12, 80]) {
  return { pane: { value: new Vector4(0, 0, 1, 1) }, top: { value: raw(light.top) }, mid: { value: raw(light.mid) }, low: { value: raw(light.low) }, warm: { value: raw(light.warm) }, cool: { value: raw(light.cool) }, mist: { value: raw(light.mist) }, line: { value: raw(light.line) }, heart: { value: raw(light.heart) }, sun: { value: new Vector3(...light.sun).normalize() }, glow: { value: new Vector4(...light.glow) }, fog: { value: new Vector2(...fog) }, cloud: { value: three(light.cloud) }, leaf: { value: three(light.leaf) }, grass: { value: three(light.grass) }, time: { value: 0 } };
}
export type Air = ReturnType<typeof air>;
export function relight(sky: Air, light: Light) {
  for (const name of ['top', 'mid', 'low', 'warm', 'cool', 'mist', 'line', 'heart'] as const) sky[name].value.copy(raw(light[name])); for (const name of ['cloud', 'leaf', 'grass'] as const) light[name].forEach((hex, i) => sky[name].value[i].copy(raw(hex)));
  sky.sun.value.set(...light.sun).normalize(); sky.glow.value.set(...light.glow);
}

export const BRUSH = `float h31(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
/** 乾いた筆の跡：横に長く、ちぎれた筋 */
float dry(vec3 p) { p.xy = mat2(0.94, 0.34, -0.34, 0.94) * p.xy; return 0.52 * n3(p * vec3(1.0, 2.6, 1.0)) + 0.30 * n3(p * vec3(2.3, 8.0, 2.3) + 7.0) + 0.18 * n3(p * vec3(5.0, 19.0, 5.0) + 3.0); }`;
const VERT = `attribute vec3 color; uniform vec3 sun; uniform float time, swell, bend, reach, root, thick, ground; varying vec3 vN, vW, vAt, vTint; varying float vFar; varying vec2 vUv;
${BRUSH}
void main() {
  vec3 q = position, n = normal;
  #ifdef BEND
  { float s = max(0.0, q.y - root), k = bend / reach, a = k * s, c = cos(a), d = sin(a); if (abs(k) > 0.001) q.xy = vec2((1.0 - c) / k + q.x * c, min(q.y, root) + d / k - q.x * d); n.xy = vec2(n.x * c + n.y * d, n.y * c - n.x * d); }
  #endif
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
  m = modelMatrix * instanceMatrix;
  #endif
  #ifdef PUFF
  { float id = float(gl_InstanceID); q *= 0.84 + 0.36 * n3(n * 1.9 + id * 7.31 + vec3(0.0, -time * swell, 0.0)) + 0.10 * n3(n * 5.0 + id * 3.7); }
  #endif
  vec4 w = m * vec4(q, 1.0); vN = normalize(mat3(m) * n); vec4 v = viewMatrix * w; vFar = -v.z;
  #ifdef INK
  v.xyz += normalize(mat3(viewMatrix) * vN) * thick * vFar * (0.35 + 1.25 * n3(w.xyz * 6.0));
  #endif
  #ifdef FLAT
  w.xz -= sun.xz / sun.y * max(0.0, w.y - ground); w.y = ground; v = viewMatrix * w;
  #endif
  vW = w.xyz; vAt = position; vTint = pow(color, vec3(0.4545)); vUv = uv; gl_Position = projectionMatrix * v;
}`;
const TOP = `uniform vec4 pane, glow; uniform vec3 top, mid, low, warm, cool, mist, line, heart, sun; uniform vec2 fog; uniform float time, grain, rag, soot; varying vec3 vN, vW, vAt, vTint; varying float vFar; varying vec2 vUv;
${BRUSH}
float far() { return smoothstep(fog.x, fog.y, vFar); }
/** 境目を、くっきり切る。段の境目は、筆の跡でちぎれている */
float cut(float at, float x, float w) { return smoothstep(at - w, at + w, x); }
`;
const SOLID = `${TOP}
void main() {
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), e = normalize(cameraPosition - vW); float l = dot(n, sun) * 0.5 + 0.5, b = dry(vAt * grain) - 0.5, w = fwidth(l) * 0.7 + 0.010;
  vec3 base = vTint * (0.95 + 0.11 * n3(vAt * grain * 0.7 + 11.0)), c = mix(base * cool, base, cut(0.47, l + b * rag, w)); c = mix(c, mix(base, warm, 0.66), cut(0.885, l + b * rag * 1.2, w));
  // 日かげのふちに、空の青が回りこむ
  float rim = pow(1.0 - max(0.0, dot(n, e)), 3.0) * (1.0 - cut(0.47, l, 0.12)); c = mix(c, mid, rim * 0.55);
  if (soot > 0.001) c = mix(c, vec3(0.17, 0.14, 0.21) * (0.85 + 0.5 * n3(vAt * 30.0)), cut(0.0, soot * 1.5 - 0.30 - dry(vAt * 7.0), 0.03) * 0.94);
  gl_FragColor = vec4(mix(c, mist, far()), 1.0);
}`;
const INK = `${TOP} void main() { gl_FragColor = vec4(mix(line, mist, far()), 1.0); }`;
const LAMP = `${TOP} uniform float on; void main() { vec3 c = mix(vTint * 0.62, mix(vTint, vec3(1.0, 0.95, 0.78), 0.35), on); gl_FragColor = vec4(mix(c, mist, far() * 0.7), 1.0); }`;
const PUFF = `${TOP} uniform vec3 pal[4], center; uniform vec2 span; uniform float veil, haze;
void main() {
  vec3 n = normalize(mix(normalize(vN), normalize(vW - center), 0.34)); float h = clamp((vW.y - span.x) / (span.y - span.x), 0.0, 1.0), l = dot(n, sun) * 0.5 + 0.5, b = dry(vW * grain) - 0.5, w = fwidth(l) * 0.7 + 0.010, t = l * 0.82 + h * 0.18 + b * rag;
  vec3 c = mix(pal[0], pal[1], cut(0.36, t, w)); c = mix(c, pal[2], cut(0.53, t, w)); c = mix(c, pal[3], cut(0.70, t, w));
  gl_FragColor = vec4(mix(mix(c, mist, far() * haze), mist, veil * (1.0 - smoothstep(0.0, 0.34, h))), 1.0);
}`;

export interface Look { /** 筆の跡の細かさ */ grain?: number; /** 段の境目の、ちぎれ具合 */ rag?: number; thin?: boolean; bend?: { value: number }; reach?: number; root?: number; /** すすの付き具合 */ soot?: { value: number }; /** 描線の太さ */ thick?: number }
const shared = (sky: Air, { grain = 5, rag = 0.30, bend, reach = 0.5, root = 0.04, soot, thick = 0.0016 }: Look) => ({ ...sky, grain: { value: grain }, rag: { value: rag }, soot: soot ?? { value: 0 }, bend: bend ?? { value: 0 }, reach: { value: reach }, root: { value: root }, thick: { value: thick }, swell: { value: 0 }, ground: { value: 0 } });
export const paint = (sky: Air, look: Look = {}) => new ShaderMaterial({ vertexShader: VERT, fragmentShader: SOLID, uniforms: shared(sky, look), defines: look.bend ? { BEND: '' } : {}, side: look.thin ? DoubleSide : FrontSide });
const ink = (sky: Air, look: Look) => new ShaderMaterial({ vertexShader: VERT, fragmentShader: INK, uniforms: shared(sky, look), defines: { INK: '', ...(look.bend ? { BEND: '' } : {}) }, side: look.thin ? DoubleSide : BackSide });
/** 明かり。on：ついているか */
export const lamp = (sky: Air, on = { value: 1 }) => new ShaderMaterial({ vertexShader: VERT, fragmentShader: LAMP, uniforms: { ...shared(sky, {}), on } });

/** 色を塗って、まわりに、太さのそろわない藍色の線を引いたもの */
export function drawn(shape: BufferGeometry, sky: Air, look: Look = {}) { const all = new Group(); all.add(new Mesh(shape, paint(sky, look))); if (look.thick !== 0) all.add(new Mesh(shape, ink(sky, look))); return all; }
/** 同じ見た目のものを、いくつも作るための、材料の組 */
export function pens(sky: Air, look: Look = {}) { const [fill, edge] = [paint(sky, look), ink(sky, look)]; return (shape: BufferGeometry) => { const all = new Group(); all.add(new Mesh(shape, fill), new Mesh(shape, edge)); return all; }; }

const SHADE = `${TOP} uniform float deep; void main() { gl_FragColor = vec4(mix(cool * 0.50, mist, far()), deep * (1.0 - far())); }`;
/** 影：物の形を、光の向きに、地面へつぶして塗る。にじませず、絵の具の色面にする。重なった所が濃くならないよう、1 度だけ塗る */
export function cast(all: Object3D, ground = 0, deep = 0.36) {
  const found: Mesh<BufferGeometry, ShaderMaterial>[] = []; all.traverse(one => { const m = (one as Mesh).material as ShaderMaterial | undefined; if (m?.defines && 'INK' in m.defines) found.push(one as Mesh<BufferGeometry, ShaderMaterial>); });
  for (const one of found) {
    const m = new ShaderMaterial({ vertexShader: VERT, fragmentShader: SHADE, defines: { FLAT: '', ...('BEND' in one.material.defines! ? { BEND: '' } : {}) }, uniforms: { ...one.material.uniforms, ground: { value: ground }, deep: { value: deep } }, transparent: true, depthWrite: false, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, stencilWrite: true, stencilRef: 9, stencilFunc: NotEqualStencilFunc, stencilZPass: ReplaceStencilOp });
    const flat = new Mesh(one.geometry, m); flat.frustumCulled = false; one.parent!.add(flat); flat.position.copy(one.position); flat.quaternion.copy(one.quaternion); flat.scale.copy(one.scale);
  }
  return all;
}

export type Puff = [number, number, number, number];
/** 大きな玉の、上と手前に、小さな玉をのせて、もくもくさせる */
export function bloom(big: Puff[], many: number, seed: number, small: [number, number] = [0.26, 0.50]): Puff[] {
  return [...big, ...big.flatMap(([x, y, z, r], i) => Array.from({ length: many }, (_, k): Puff => { const a = dice(i, k, seed) * Math.PI, e = mix(-0.25, 1.4, dice(i, k, seed + 1)), c = Math.cos(e); return [x + c * Math.cos(a) * r * 0.86, y + Math.sin(e) * r * 0.86, z + c * Math.sin(a) * r * 0.70, r * mix(...small, dice(i, k, seed + 2))]; }))];
}
/** 玉の集まり：雲・茂み・煙。pal は、日かげから日なたへの 4 色 */
export function puffs(sky: Air, spots: Puff[], { pal = sky.cloud, grain = 0.35, rag = 0.42, swell = 0.05, veil = 0, detail = 3, haze = 1 }: { pal?: { value: Color[] }; grain?: number; rag?: number; swell?: number; veil?: number; detail?: number; /** 遠くの霞に、どれだけ溶けるか */ haze?: number } = {}) {
  const [bottom, top_] = [Math.min(...spots.map(([, y, , r]) => y - r)), Math.max(...spots.map(([, y, , r]) => y + r))], mean = (n: number) => spots.reduce((sum, one) => sum + one[n], 0) / spots.length;
  const skin = new ShaderMaterial({ vertexShader: VERT, fragmentShader: PUFF, defines: { PUFF: '' }, uniforms: { ...shared(sky, { grain, rag }), swell: { value: swell }, veil: { value: veil }, haze: { value: haze }, pal, center: { value: new Vector3(mean(0), mix(bottom, top_, 0.30), mean(2)) }, span: { value: new Vector2(bottom, top_) } } });
  const shape = new IcosahedronGeometry(1, detail); shape.setAttribute('color', shape.getAttribute('position').clone()); const all = new InstancedMesh(shape, skin, spots.length), m = new Matrix4(); spots.forEach(([x, y, z, r], i) => all.setMatrixAt(i, m.makeScale(r, r, r).setPosition(x, y, z))); all.frustumCulled = false; return all;
}

/** 場面のいちばん奥の空。左の、文字を置く所には、クリーム色の光がにじんでいる */
export function backdrop(sky: Air) {
  const m = new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: sky, vertexShader: 'void main() { gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }', fragmentShader: `uniform vec4 pane, glow; uniform vec3 top, mid, low, heart; uniform float time; ${BRUSH}
    void main() { vec2 q = (gl_FragCoord.xy - pane.xy) / pane.zw; float wide = pane.z / pane.w, b = n3(vec3(q.x * wide * 1.4 + time * 0.006, q.y * 7.0, 1.0)) - 0.5, y = q.y + b * 0.10; vec3 c = mix(low, mid, smoothstep(0.30, 0.62, y)); c = mix(c, top, smoothstep(0.56, 1.12, y));
      vec2 d = (q - glow.xy) * vec2(wide, 1.0) / glow.z; gl_FragColor = vec4(mix(c, heart, glow.w * exp(-dot(d, d) * 1.6)), 1.0); }` });
  const one = new Mesh<BufferGeometry, ShaderMaterial>(new PlaneGeometry(1, 1), m); one.frustumCulled = false; one.renderOrder = -10; return one;
}
