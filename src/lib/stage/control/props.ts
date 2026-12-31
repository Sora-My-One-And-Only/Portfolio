import { AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, DynamicDrawUsage, Euler, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, PlaneGeometry, Quaternion, ShaderMaterial, SphereGeometry, type Texture, TorusGeometry, Vector2, Vector3, type Vector3Tuple } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clay } from '../clay';
import { shadowed } from '../doll';
import { dice } from '../maths';
import { bit, fuse, lump, taper } from '../parts';
import { NOISE, stuff } from '../stuff';
import { KIND, type Wear } from '../weave';
import type { Makings } from './director';

const block = (x: number, y: number, z: number, r = 0.012, n = 2) => new RoundedBoxGeometry(x, y, z, n, r), rod = (r: number, h: number, n = 20) => new CylinderGeometry(r, r, h, n), turned = (rows: [number, number][], n = 28) => new LatheGeometry(rows.map(([x, y]) => new Vector2(x, y)), n);
type Edge = Makings['edge'];
/** 金物：少しすれた鋼の生地を着せる */
const ORE = 1 + KIND.steel;
const RIM = 'lit += rimHue * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.4) * 0.7 * smoothstep(-0.35, 0.8, dot(normal, rimWay));';
/** どの部屋でも使う材料。env は、金物とほうろうに映りこむ部屋 */
export const looks = (edge: Edge, wear: Wear, env: Texture) => ({ kit: stuff({ own: edge, shine: RIM, wear, env, shiny: 0.9, paint: 'much = 0.4;' }), enamel: stuff({ own: edge, shine: RIM, coat: 0.8, wear, env, shiny: 0.4, paint: 'much = 0.5; diffuseColor.rgb *= 0.93 + 0.10 * n3(vSpot * 3.0);', bump: '0.00016 * n3(vSpot * 46.0)' }), rubber: stuff({ own: edge, shine: RIM, coat: 0.35, env, shiny: 0.5 }), rubble: stuff({ own: edge, shine: RIM, flat: true, paint: 'float a = n3(vWorld * 0.0 + vSpot * 5.0), b = n3(vSpot * 23.0); diffuseColor.rgb = vec3(0.20, 0.196, 0.19) * (0.62 + 0.5 * a + 0.34 * b); gloss = 0.10;' }) });
export type Looks = ReturnType<typeof looks>;

/** 白い冷蔵庫。だれかが見ていないと、動く。前は +z、足もとが原点 */
export function fridge({ enamel }: Looks) {
  const W = '#dedcd2', C = '#c9ccd0', all = new Group();
  all.add(shadowed(fuse([bit(block(0.92, 1.70, 0.74, 0.07, 4), W, { at: [0, 0.93, 0] }, 0.62), bit(block(0.86, 1.62, 0.05, 0.02), '#1d1d1c', { at: [0, 0.93, 0.375] }, 0.2), bit(block(0.92, 1.18, 0.09, 0.045, 4), W, { at: [0, 0.71, 0.43] }, 0.66), bit(block(0.92, 0.46, 0.09, 0.045, 4), W, { at: [0, 1.55, 0.43] }, 0.66), bit(block(0.040, 0.34, 0.050, 0.018, 3), C, { at: [-0.36, 1.02, 0.52] }, 0.86, ORE), bit(block(0.040, 0.22, 0.050, 0.018, 3), C, { at: [-0.36, 1.50, 0.52] }, 0.86, ORE), bit(block(0.20, 0.050, 0.012, 0.005), C, { at: [0.24, 1.66, 0.478] }, 0.86, ORE), ...[-0.36, 0.36].flatMap(x => [-0.28, 0.28].map(z => bit(rod(0.04, 0.10), '#161616', { at: [x, 0.05, z] }, 0.3)))]), enamel)); return all;
}
/** 見張り番の、回る腰かけ */
export function stool({ kit }: Looks) {
  const S = '#b9bcc2'; return shadowed(fuse([bit(turned([[0, 0.44], [0.19, 0.44], [0.215, 0.455], [0.222, 0.485], [0.205, 0.515], [0.12, 0.528], [0, 0.530]]), '#6d1016', {}, 0.52), bit(rod(0.208, 0.022, 30), S, { at: [0, 0.440, 0] }, 0.85, ORE), bit(rod(0.026, 0.40), S, { at: [0, 0.24, 0] }, 0.85, ORE), bit(new TorusGeometry(0.15, 0.011, 8, 32).rotateX(Math.PI / 2), S, { at: [0, 0.19, 0] }, 0.85, ORE), ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * Math.PI * 2; return bit(taper([[0, 0.09, 0], [Math.cos(a) * 0.13, 0.075, Math.sin(a) * 0.13], [Math.cos(a) * 0.25, 0.028, Math.sin(a) * 0.25]], t => 0.022 - 0.008 * t, 10, 8), S, {}, 0.8, ORE); })]), kit);
}
/** スライド映写機。レンズは -x を向く。円い皿に、スライドが立って並ぶ */
export function projector({ kit }: Looks) {
  const all = new Group(), D = '#2a2c30', C = '#c4c7cc', drum = shadowed(fuse([bit(rod(0.25, 0.085, 44), '#141517', { at: [0, 0.045, 0] }, 0.42), ...Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return bit(block(0.075, 0.068, 0.009, 0.002, ORE), i % 2 ? '#efece4' : '#d9d5ca', { at: [Math.cos(a) * 0.20, 0.110, Math.sin(a) * 0.20], turn: [0, -a, 0] }, 0.35); }), bit(rod(0.075, 0.030, 24), C, { at: [0, 0.095, 0] }, 0.85, ORE)]), kit), light = new Mesh(new SphereGeometry(0.062, 20, 12), new ShaderMaterial({ uniforms: { power: { value: 1 } }, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float power; void main() { gl_FragColor = vec4(vec3(9.0, 7.6, 5.4) * power + 0.05, 1.0); }' }));
  all.add(shadowed(fuse([bit(block(0.62, 0.20, 0.42, 0.03, 3), D, { at: [0.02, 0.15, 0] }, 0.42), bit(block(0.64, 0.028, 0.44, 0.012), C, { at: [0.02, 0.255, 0] }, 0.8, ORE), bit(rod(0.078, 0.17, 30).rotateZ(Math.PI / 2), '#17181a', { at: [-0.36, 0.155, 0] }, 0.6), bit(new TorusGeometry(0.076, 0.013, 10, 34).rotateY(Math.PI / 2), C, { at: [-0.445, 0.155, 0] }, 0.88, ORE), ...[-0.02, 0.05, 0.12, 0.19].map(x => bit(block(0.030, 0.10, 0.006, 0.002, ORE), '#0c0d0e', { at: [x, 0.15, 0.213] }, 0.2)), bit(rod(0.030, 0.02, 18).rotateX(Math.PI / 2), '#b3121d', { at: [0.27, 0.17, 0.215] }, 0.6), ...[-0.24, 0.26].flatMap(x => [-0.16, 0.16].map(z => bit(rod(0.026, 0.055, 14), '#0c0c0d', { at: [x, 0.027, z] }, 0.3)))]), kit), drum, light); drum.position.y = 0.268; light.position.set(-0.418, 0.155, 0); light.scale.set(0.3, 1, 1); return { all, drum, light: light.material as ShaderMaterial };
}
/** 映写機から、壁の絵へ延びる光。ほこりが、ゆっくり流れて見える。floor より下は、文章があるので、光の筋を見せない */
export function beam(from: Vector3Tuple, to: { x0: number; y0: number; x1: number; y1: number }, z: number, floor = -99) {
  const ends = [[to.x0, to.y0], [to.x1, to.y0], [to.x1, to.y1], [to.x0, to.y1]], shape = new BufferGeometry(), spot: number[] = [], far: number[] = []; for (let i = 0; i < 4; i++) { const [a, b] = [ends[i], ends[(i + 1) % 4]]; spot.push(...from, a[0], a[1], z, b[0], b[1], z); far.push(0, 1, 1); }
  shape.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); shape.setAttribute('far', new BufferAttribute(new Float32Array(far), 1)); const power = { value: 1 }, now = { value: 0 };
  const one = new Mesh(shape, new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { power, now, floorY: { value: floor } }, vertexShader: 'attribute float far; varying float vFar; varying vec3 at; void main() { vFar = far; at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying float vFar; varying vec3 at; uniform float power, now, floorY; ${NOISE} void main() { float smoke = 0.45 + 0.75 * n3(at * 0.8 + vec3(now * 0.07, now * 0.03, now * 0.05)); gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * power * smoke * (0.010 + 0.30 * pow(max(0.0, 1.0 - vFar), 2.2)) * smoothstep(1.0, 0.7, vFar) * smoothstep(floorY - 0.10, floorY + 0.42, at.y), 1.0); }` })); one.frustumCulled = false; one.renderOrder = 4; return { one, power, now };
}
/** 赤い電話。数字のない、かけるだけの電話。受話器だけ、持ち上がる */
export function phone({ rubber, kit }: Looks) {
  const RED = '#c20d18', all = new Group(), receiver = shadowed(fuse([bit(taper([[-0.17, 0.0, 0], [-0.10, 0.045, 0], [0.10, 0.045, 0], [0.17, 0.0, 0]], t => 0.024 + 0.008 * Math.abs(t - 0.5), 20, 12), RED, {}, 0.7), ...[-0.175, 0.175].map(x => bit(turned([[0, -0.052], [0.050, -0.050], [0.062, -0.034], [0.056, 0.0], [0.034, 0.030], [0, 0.036]]), RED, { at: [x, -0.012, 0] }, 0.7))]), rubber); receiver.position.y = 0.232;
  all.add(shadowed(fuse([bit(turned([[0, 0.185], [0.070, 0.180], [0.105, 0.155], [0.128, 0.09], [0.165, 0.030], [0.176, 0.010], [0.172, 0.0], [0, 0.0]].reverse() as [number, number][], 4).rotateY(Math.PI / 4), RED, { size: [1.28, 1, 1.05] }, 0.7), bit(rod(0.062, 0.012, 30).rotateX(Math.PI / 2 - 0.62), '#ece9e0', { at: [0, 0.108, 0.118] }, 0.5), bit(rod(0.020, 0.018, 18).rotateX(Math.PI / 2 - 0.62), '#17181a', { at: [0, 0.112, 0.122] }, 0.5), ...[-0.115, 0.115].map(x => bit(block(0.046, 0.046, 0.12, 0.014), RED, { at: [x, 0.188, 0] }, 0.7))]), rubber), shadowed(fuse([bit(taper(Array.from({ length: 60 }, (_, i) => { const t = i / 59, a = t * Math.PI * 2 * 11; return [-0.16 - 0.10 * Math.sin(t * Math.PI) + Math.cos(a) * 0.016, 0.19 * (1 - t) + 0.02 * t, 0.05 + Math.sin(a) * 0.016 + 0.03 * t] as Vector3Tuple; }), () => 0.0055, 260, 6), '#8d0a12', {}, 0.6)]), kit), receiver); return { all, receiver };
}
/** 手紙の筒が走る、ガラスの管。x0 から x1 へ、まっすぐ */
export function pipe({ kit }: Looks, x0: number, x1: number) {
  const all = new Group(), long = x1 - x0, BRASS = '#a98a52', glass = new Mesh(rod(0.205, long, 34).rotateZ(Math.PI / 2).translate((x0 + x1) / 2, 0, 0), new ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n; void main() { n = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 n; void main() { vec3 m = normalize(n); float skim = pow(1.0 - abs(m.z), 2.0), glint = smoothstep(0.62, 0.68, m.y) * smoothstep(0.80, 0.74, m.y) * 0.75 + smoothstep(-0.55, -0.60, m.y) * smoothstep(-0.70, -0.64, m.y) * 0.18; gl_FragColor = vec4(vec3(0.62, 0.70, 0.74) * (0.20 + skim) + glint, 0.09 + 0.42 * skim + glint * 0.6); }' })); glass.renderOrder = 3;
  const rings: BufferGeometry[] = []; for (let x = x1; x > x0; x -= 2.45) rings.push(bit(rod(0.228, 0.10, 34).rotateZ(Math.PI / 2), BRASS, { at: [x - 0.05, 0, 0] }, 0.72, ORE), bit(block(0.13, 0.12, 0.52, 0.01), '#26282c', { at: [x - 0.05, -0.17, -0.16] }, 0.5, 0.6));
  const capsule = shadowed(fuse([bit(rod(0.142, 0.42, 26).rotateZ(Math.PI / 2), '#8e1219', {}, 0.6), bit(rod(0.170, 0.055, 26).rotateZ(Math.PI / 2), '#1b1b1c', { at: [-0.19, 0, 0] }, 0.1), bit(rod(0.170, 0.055, 26).rotateZ(Math.PI / 2), '#1b1b1c', { at: [0.19, 0, 0] }, 0.1), bit(rod(0.146, 0.10, 26).rotateZ(Math.PI / 2), '#e9e6dc', {}, 0.3), ...[-1, 1].map(s => bit(new SphereGeometry(0.142, 22, 12), BRASS, { at: [s * 0.215, 0, 0], size: [0.45, 1, 1] }, 0.75, ORE))]), kit); capsule.visible = false; all.add(shadowed(fuse(rings), kit), glass, capsule); return { all, capsule };
}
/** ゴムのあひる */
export async function duck({ rubber }: Looks, rest: () => Promise<void>) {
  const Y = '#f6b90f', all = new Group(), body = lump(await clay([{ a: [0, 0.095, 0], r: 0.105, size: [0.92, 0.84, 1.22], color: Y }, { a: [0, 0.225, 0.055], r: 0.078, color: Y, k: 0.035 }, { a: [0, 0.135, -0.105], b: [0, 0.182, -0.150], r: 0.040, r2: 0.014, color: Y, k: 0.05 }, { a: [0.088, 0.112, -0.012], r: 0.045, size: [0.42, 0.72, 1.35], twin: true, color: Y, k: 0.02 }], 0.0115, rest), 0.62);
  all.add(shadowed(fuse([body, bit(new SphereGeometry(0.034, 16, 10), '#e2560c', { at: [0, 0.212, 0.142], size: [1.15, 0.42, 0.95] }, 0.6), ...[-1, 1].map(s => bit(new SphereGeometry(0.0115, 12, 8), '#0b0b0c', { at: [s * 0.040, 0.250, 0.116] }, 0.9))]), rubber)); return all;
}
/** 逆さの黒い三角。上の 1 枚だけ、少し離れて浮いている */
export function pyramid(edge: Edge) {
  const look = stuff({ own: edge, flat: true, paint: 'diffuseColor.rgb = vec3(0.0055, 0.0055, 0.0065); gloss = 0.62;', shine: 'lit += vec3(0.05, 0.055, 0.065) * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 1.5) + rimHue * 0.12 * smoothstep(0.0, 1.0, dot(normal, rimWay));' }), all = new Group(), cone = (top: number, low: number, h: number, y: number) => bit(new CylinderGeometry(top, low, h, 4, 1).rotateY(Math.PI / 4), '#050506', { at: [0, y, 0] }, 0.6);
  const cap = shadowed(fuse([cone(1.0, 0.86, 0.22, 0.89)]), look), rest = shadowed(fuse([cone(0.83, 0.001, 1.52, -0.05)]), look); all.add(cap, rest); return { all, cap };
}
const [m, q, e, v, s] = [new Matrix4(), new Quaternion(), new Euler(), new Vector3(), new Vector3()];
/** 宙に浮いた、石のかけら */
export function chunks({ rubble }: Looks, many: number, place: (i: number, r: (n: number) => number) => { at: Vector3Tuple; size: number }) {
  const shape = new BoxGeometry(1, 1, 1, 2, 2, 2), spot = shape.getAttribute('position'); for (let i = 0; i < spot.count; i++) { const [x, y, z] = [spot.getX(i), spot.getY(i), spot.getZ(i)], k = (n: number) => (dice(Math.round(x * 4) + 9 * Math.round(y * 4), Math.round(z * 4), n) - 0.5) * 0.44; spot.setXYZ(i, x * (1 + 0.2 * k(1)) + k(1), y + k(2), z + k(3)); }
  const one = new InstancedMesh(bit(shape, '#ffffff'), rubble, many), base = Array.from({ length: many }, (_, i) => { const r = (n: number) => dice(i, n, 7); return { ...place(i, r), r }; }); one.instanceMatrix.setUsage(DynamicDrawUsage); one.castShadow = one.receiveShadow = true; one.frustumCulled = false;
  return { one, tick(time: number, pull = 0) { base.forEach(({ at, size, r }, i) => { const slow = 0.10 + 0.16 * r(1); m.compose(v.set(at[0] + Math.sin(time * 0.31 + i) * 0.05, at[1] + Math.sin(time * (0.4 + 0.3 * r(2)) + i * 2.1) * 0.09 + pull * (0.2 + r(4)), at[2]), q.setFromEuler(e.set(time * slow + i, time * slow * 0.7 + i * 2, i * 3.1)), s.set(size * (0.6 + 0.8 * r(5)), size * (0.5 + 0.7 * r(6)), size)); one.setMatrixAt(i, m); }); one.instanceMatrix.needsUpdate = true; } };
}
/** 宙を流れる書類 */
export function sheets(edge: Edge, many: number, box: [Vector3Tuple, Vector3Tuple]) {
  const flat = new PlaneGeometry(0.30, 0.42, 6, 8), spot = flat.getAttribute('position'); for (let i = 0; i < spot.count; i++) { const [x, y] = [spot.getX(i), spot.getY(i)]; spot.setZ(i, 0.55 * x * x * 4 - 0.35 * y * y + 0.10 * x * y * 8); } flat.computeVertexNormals();
  const look = stuff({ own: edge, side: DoubleSide, paint: 'float row = fract(vSpot.y * 34.0), id = floor(vSpot.y * 34.0), end = 0.045 + 0.075 * h3(vec3(id, 3.0, 1.0)); if (row < 0.40 && abs(vSpot.y) < 0.17 && vSpot.x > -0.115 && vSpot.x < end) diffuseColor.rgb *= h3(vec3(id, 5.0, 2.0)) > 0.86 ? 0.03 : 0.42; gloss = 0.2;', shine: 'lit += diffuseColor.rgb * 0.05 + rimHue * 0.16;' });
  const one = new InstancedMesh(bit(flat, '#e8e6df'), look, many); one.instanceMatrix.setUsage(DynamicDrawUsage); one.castShadow = true; one.frustumCulled = false;
  return { one, tick(time: number) { const [a, b] = box; for (let i = 0; i < many; i++) { const r = (n: number) => dice(i, n, 3), t = (r(1) + time * (0.010 + 0.012 * r(2))) % 1, k = Math.min(1, t * 9, (1 - t) * 9); m.compose(v.set(a[0] + (b[0] - a[0]) * r(3) + Math.sin(time * 0.35 + i) * 0.35, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * r(4)), q.setFromEuler(e.set(Math.sin(time * 0.5 + i) * 0.8 + 0.3, time * (0.2 + 0.3 * r(5)) + i, Math.sin(time * 0.4 + i * 2) * 0.7)), s.setScalar(Math.max(0.001, k))); one.setMatrixAt(i, m); } one.instanceMatrix.needsUpdate = true; } };
}
