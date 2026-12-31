import { AdditiveBlending, BackSide, Color, DirectionalLight, Fog, HemisphereLight, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, PointLight, type Scene, ShaderMaterial, SphereGeometry, type Texture, Vector2, Vector3, type Vector3Tuple } from 'three';
import { clamp, dice, mix } from '../maths';
import { NOISE } from '../stuff';

/** 1 つの時刻の、空と光。way は、光の来る向き */
export interface Mood {
  /** 空の色：てっぺん・中ほど・地平・地平の下 */ sky: [string, string, string, string]; /** 地平の光：色・強さ・向き・広がり */ glow: [string, number, Vector3Tuple, number]; /** 雲の色と量 */ cloud: [string, number]; stars: number; /** 月：向きと、見かけの大きさ（0 で、なし） */ moon: [Vector3Tuple, number];
  key: [string, number, Vector3Tuple]; fill: [string, string, number]; lamps: [string, number, Vector3Tuple, number][]; fog: [string, number, number]; expo: number; env: number;
}
const LAMPS = 3, way = (v: Vector3Tuple) => new Vector3(...v).normalize();
export const MOODS = {
  /** 日が沈んだばかりの谷。右の地平に、まだ少し明るさが残っている */
  ridge: { sky: ['#070d18', '#16273a', '#5f5a58', '#0c1218'], glow: ['#ff9a4e', 0.55, [0.62, 0.02, -1], 0.36], cloud: ['#5d5a63', 0.75], stars: 0.75, moon: [[-0.4, 0.5, -1], 0], key: ['#ffa468', 1.7, [0.92, 0.42, -0.62]], fill: ['#557497', '#3b3128', 0.66], lamps: [['#b4cdec', 9, [-1.8, 2.4, 3.2], 1.3], ['#ffb27a', 5, [6.5, 1.6, -3.5], 1.5], ['#fff', 0, [0, 0, 0], 2]], fog: ['#384853', 20, 620], expo: 1.08, env: 0.5 },
  wall: { sky: ['#05080d', '#0a1119', '#131a20', '#080a0c'], glow: ['#6b7f93', 0.05, [-0.3, 0.1, -1], 0.4], cloud: ['#1b232b', 0.2], stars: 0.6, moon: [[-0.4, 0.5, -1], 0], key: ['#a9c3e6', 1.05, [-0.62, 1.30, 1.05]], fill: ['#3c5573', '#4a3521', 0.34], lamps: [['#ffa95c', 1.9, [-0.98, 1.34, -0.40], 1.5], ['#ffb774', 1.5, [-1.7, 0.9, 1.7], 1.6], ['#fff', 0, [0, 0, 0], 2]], fog: ['#0b1016', 7, 34], expo: 1.0, env: 0.35 },
  yard: { sky: ['#04070b', '#0a131b', '#1a2932', '#070a0c'], glow: ['#8fb4c9', 0.12, [0.5, 0.05, -1], 0.5], cloud: ['#1d2a33', 0.5], stars: 0.35, moon: [[-0.4, 0.5, -1], 0], key: ['#e6f0ff', 2.5, [0.62, 1.15, 1.0]], fill: ['#3d566c', '#2a2620', 0.34], lamps: [['#dff0ff', 55, [3.6, 5.6, -3.6], 2], ['#ff9c50', 3.2, [-4.4, 1.5, 0.8], 1.6], ['#fff', 0, [0, 0, 0], 2]], fog: ['#0b141a', 7, 25], expo: 1.0, env: 0.36 },
  tent: { sky: ['#04060a', '#070b10', '#0b1015', '#050608'], glow: ['#6b7f93', 0.02, [0, 0.1, -1], 0.4], cloud: ['#0b0f13', 0], stars: 0, moon: [[-0.4, 0.5, -1], 0], key: ['#e4ecff', 1.9, [0.72, 0.12, 1.0]], fill: ['#4c5a6e', '#3a2f20', 0.24], lamps: [['#dfe8f2', 3.0, [0.3, 1.5, -0.2], 1.5], ['#ffab5c', 1.5, [-3.6, 0.9, 1.6], 1.7], ['#fff', 0, [0, 0, 0], 2]], fog: ['#0b0f10', 8, 40], expo: 1.0, env: 0.3 },
  /** 夜明け前。星はまだあって、地平だけが、うすく色づいている */
  shelf: { sky: ['#060d1c', '#14304a', '#a87a5e', '#0d1720'], glow: ['#ffa566', 0.62, [0.18, 0.0, -1], 0.50], cloud: ['#48505f', 0.6], stars: 1, moon: [[-0.30, 0.42, -1], 0.030], key: ['#a9c6ea', 1.25, [-0.8, 1.1, 0.7]], fill: ['#4f7298', '#4a3a30', 0.62], lamps: [['#ffb27a', 7, [2.8, 0.8, -3.0], 1.5], ['#ffd9b0', 0.4, [0, 0.6, 0.4], 1.6], ['#fff', 0, [0, 0, 0], 2]], fog: ['#4d5661', 40, 1000], expo: 1.05, env: 0.5 },
  deck: { sky: ['#2f6690', '#8cb7c8', '#ffd2a0', '#5f7f8c'], glow: ['#ffb871', 0.95, [-0.36, 0.05, -1], 0.34], cloud: ['#ffe2c4', 0.95], stars: 0, moon: [[-0.4, 0.5, -1], 0], key: ['#ffcf98', 3.5, [-0.95, 0.60, 0.34]], fill: ['#9dc0d8', '#80705c', 1.05], lamps: [['#ffe7cc', 5, [2.0, 3.0, 4.2], 1.3], ['#fff', 0, [0, 0, 0], 2], ['#fff', 0, [0, 0, 0], 2]], fog: ['#e6cdb0', 60, 620], expo: 0.96, env: 0.8 },
} satisfies Record<string, Mood>;
export type Hour = keyof typeof MOODS;

/** 空の丸天井。くり返しの模様もざらつきもない、なめらかな色の移り変わりだけで描く */
export function heaven(face: Texture) {
  const own = { top: { value: new Color() }, mid: { value: new Color() }, low: { value: new Color() }, under: { value: new Color() }, glow: { value: new Color() }, sun: { value: new Vector3(0, 0, -1) }, wide: { value: 0.4 }, cloud: { value: new Color() }, much: { value: 0 }, moon: { value: new Vector3(0, 1, -1) }, size: { value: 0 }, face: { value: face }, drift: { value: 0 } };
  const one = new Mesh(new SphereGeometry(1, 40, 24), new ShaderMaterial({ side: BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: own, vertexShader: 'varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position.z = gl_Position.w; }',
    fragmentShader: `varying vec3 way; uniform vec3 top, mid, low, under, glow, sun, cloud, moon; uniform float wide, much, size, drift; uniform sampler2D face; ${NOISE}
void main() {
  vec3 d = normalize(way); float h = max(d.y, 0.0); vec3 c = mix(low, mid, smoothstep(0.0, 0.17, h)); c = mix(c, top, smoothstep(0.10, 0.62, h));
  vec2 g = vec2(atan(d.x, -d.z) - atan(sun.x, -sun.z), d.y - sun.y); float near = exp(-pow(abs(g.x) / wide, 2.0) * 0.9 - pow(max(g.y, 0.0) / 0.13, 1.25) - pow(max(-g.y, 0.0) / 0.3, 2.0)); c += glow * near;
  if (much > 0.0) { vec3 q = vec3(d.x / (h + 0.14), 0.0, d.z / (h + 0.14)) * vec3(0.55, 1.0, 1.5) + vec3(drift, 0.0, 0.0); float n = n3(q + 3.0) * 0.55 + n3(q * 2.1 + 7.0) * 0.29 + n3(q * 4.3 + 1.0) * 0.16, s = smoothstep(0.50, 0.80, n) * much * smoothstep(0.015, 0.09, h) * smoothstep(0.9, 0.3, h); c = mix(c, cloud * (0.72 + 0.5 * n) + glow * near * 0.8, s * 0.72); }
  if (size > 0.0) { float a = dot(d, moon); if (a > 0.0) { vec3 x = normalize(cross(moon, vec3(0.0, 1.0, 0.0))), y = cross(x, moon); vec2 q = vec2(dot(d, x), dot(d, y)) / size; float r = length(q); vec2 f = q * 0.5 + 0.5; float disc = smoothstep(1.02, 0.97, r); c += vec3(0.30, 0.42, 0.56) * 0.15 * exp(-max(r - 1.0, 0.0) * 0.55); if (r < 1.03) c = mix(c, vec3(1.02, 1.0, 0.94) * (0.52 + 0.62 * textureLod(face, f, 1.0).r) * (1.0 - 0.35 * r * r), disc); } }
  if (d.y < 0.0) c = mix(c, under, smoothstep(0.0, -0.10, d.y)); gl_FragColor = vec4(c, 1.0);
}` })); one.frustumCulled = false; one.renderOrder = -10;
  return { one, own, set({ sky, glow, cloud, moon }: Mood, time = 0) { own.top.value.set(sky[0]); own.mid.value.set(sky[1]); own.low.value.set(sky[2]); own.under.value.set(sky[3]); own.glow.value.set(glow[0]).multiplyScalar(glow[1]); own.sun.value.copy(way(glow[2])); own.wide.value = glow[3]; own.cloud.value.set(cloud[0]); own.much.value = cloud[1]; own.moon.value.copy(way(moon[0])); own.size.value = moon[1]; own.drift.value = time * 0.0035; }, drop() { one.geometry.dispose(); (one.material as ShaderMaterial).dispose(); } };
}
/** 星。trail（ラジアン）を付けると、時間を早回しにした写真のように、北の星のまわりへ弧を引く */
export function stars(many = 1700) {
  const shape = new InstancedBufferGeometry(), base = new PlaneGeometry(2, 2), way_ = new Float32Array(many * 3), info = new Float32Array(many * 3); shape.index = base.index; shape.setAttribute('position', base.getAttribute('position')); shape.instanceCount = many;
  for (let i = 0; i < many; i++) { const [a, z, b] = [dice(i, 1, 3), dice(i, 2, 3), dice(i, 3, 3)], y = z * 1.9 - 0.95, r = Math.sqrt(1 - y * y); way_.set([Math.cos(a * 6.2832) * r, y, Math.sin(a * 6.2832) * r], i * 3); info.set([0.75 + 1.45 * b ** 5, 0.20 + 0.80 * b ** 2.4, dice(i, 4, 3)], i * 3); }
  shape.setAttribute('way', new InstancedBufferAttribute(way_, 3)); shape.setAttribute('info', new InstancedBufferAttribute(info, 3));
  const own = { spin: { value: 0 }, trail: { value: 0 }, much: { value: 1 }, size: { value: new Vector2(1000, 600) }, unit: { value: 1 }, time: { value: 0 }, pole: { value: way([-0.18, 0.52, -1]) } };
  const one = new Mesh(shape, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: own, vertexShader: `attribute vec3 way, info; varying vec2 q; varying vec3 ink; varying float len; uniform float spin, trail, much, unit, time; uniform vec2 size; uniform vec3 pole;
vec3 about(vec3 v, float a) { float c = cos(a), s = sin(a); return v * c + cross(pole, v) * s + pole * dot(pole, v) * (1.0 - c); }
void main() { vec3 a = about(way, spin), b = about(way, spin - trail); vec4 pa = projectionMatrix * vec4(mat3(viewMatrix) * a, 1.0), pb = projectionMatrix * vec4(mat3(viewMatrix) * b, 1.0); float r = info.x * unit * 1.35, seen = smoothstep(0.02, 0.20, a.y) * much; vec2 sa = pa.xy / pa.w * size * 0.5, sb = pb.xy / pb.w * size * 0.5, d = sa - sb; len = length(d); d = len > 0.01 ? d / len : vec2(1.0, 0.0); vec2 n = vec2(-d.y, d.x), at = mix(sb, sa, position.x * 0.5 + 0.5) + d * position.x * r + n * position.y * r; q = vec2(position.x * (len * 0.5 + r) / r, position.y); len = len * 0.5 / r;
  ink = mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.88, 0.72), info.z) * info.y * seen * (0.86 + 0.14 * sin(time * (0.7 + info.z) + info.z * 40.0)); gl_Position = pa.w > 0.0 && pb.w > 0.0 ? vec4(at / size * 2.0, 0.9999, 1.0) : vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: 'varying vec2 q; varying vec3 ink; varying float len; void main() { float d = length(vec2(max(abs(q.x) - len, 0.0), q.y)); gl_FragColor = vec4(ink * exp(-d * d * 3.4) * smoothstep(1.0, 0.7, d) * mix(1.0, 0.62 * (0.35 + 0.65 * clamp(q.x / max(len, 0.01) * 0.5 + 0.5, 0.0, 1.0)), smoothstep(0.5, 4.0, len)), 1.0); }' })); one.frustumCulled = false; one.renderOrder = -9;
  return { one, own, drop() { shape.dispose(); base.dispose(); (one.material as ShaderMaterial).dispose(); } };
}
/** 明かり。数は、どの場所でも同じ（数が変わると、質感がぜんぶ組み直しになる） */
export function lights(scene: Scene, small: boolean) {
  const key = new DirectionalLight(), fill = new HemisphereLight(), lamps = Array.from({ length: LAMPS }, () => new PointLight('#fff', 0, 0, 2)), fog = new Fog('#000', 1, 100); key.castShadow = true; key.shadow.mapSize.setScalar(small ? 1024 : 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.016; key.shadow.radius = 2.6; scene.fog = fog; scene.add(key, key.target, fill, ...lamps); let reach = 0;
  return {
    key, fill, lamps, fog,
    /** at は影の真ん中、size は、影の届く広さ（m） */
    set(m: Mood, at: Vector3Tuple, size: number) {
      if (reach !== size) { reach = size; Object.assign(key.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 40 }); key.shadow.camera.updateProjectionMatrix(); }
      key.color.set(m.key[0]); key.intensity = m.key[1]; key.target.position.set(...at); key.position.copy(way(m.key[2])).multiplyScalar(16).add(key.target.position); key.target.updateMatrixWorld(); fill.color.set(m.fill[0]); fill.groundColor.set(m.fill[1]); fill.intensity = m.fill[2]; lamps.forEach((one, i) => { const [hex, power, spot, fade] = m.lamps[i]; one.color.set(hex); one.intensity = power; one.position.set(...spot); one.decay = fade; }); fog.color.set(m.fog[0]); fog.near = m.fog[1]; fog.far = m.fog[2];
    },
  };
}
export type Lights = ReturnType<typeof lights>;
export const blend = (a: number, b: number, k: number) => mix(a, b, clamp(k));
