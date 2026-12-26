import { BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, CylinderGeometry, Group, Mesh, Matrix4, SphereGeometry, TorusGeometry, Vector3, type Vector3Tuple } from 'three';
import { bit, fuse, taper } from '../parts';
import { KIND, type Wear } from '../weave';
import { stuff } from './look';

/** 刀身の、ある高さでの断面：高さ・幅の半分・厚みの半分・横へのずれ */
type Row = [y: number, w: number, t: number, o?: number];
/** 刀身。断面は、刃・平・まん中の溝。面ごとに、はっきり角を立てる */
export function blade(rows: Row[], fuller = 0.2) {
  const spot: number[] = [], uv: number[] = [], side = (row: Row, k: number, back: number): Vector3Tuple => { const [y, w, t, o = 0] = row, [x, z] = [[-1, 0], [-0.66, 1], [-fuller * 1.35, 1], [-fuller, 0.36], [fuller, 0.36], [fuller * 1.35, 1], [0.66, 1], [1, 0]][k]; return [o + x * w, y, back * z * t]; };
  for (const back of [1, -1]) for (let j = 0; j < rows.length - 1; j++) for (let k = 0; k < 7; k++) { const [a, b, c, d] = [side(rows[j], k, back), side(rows[j], k + 1, back), side(rows[j + 1], k + 1, back), side(rows[j + 1], k, back)], face = back > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]; for (const p of face) { spot.push(...p); uv.push(k === 3 ? 1 : k === 0 || k === 6 ? 2 : 0, back); } }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); one.setAttribute('color', new BufferAttribute(new Float32Array(spot.length).fill(1), 3)); one.computeVertexNormals(); return one;
}
/** 刀身の長さ（つばから先まで）と、幅 */
export const LONG = 2.06, WIDE = 0.29;
const ROWS: Row[] = [[0, 0.088, 0.024], [0.10, 0.092, 0.024], [0.17, 0.142, 0.022], [0.60, 0.139, 0.021], [1.20, 0.143, 0.019], [1.56, 0.149, 0.017], [1.80, 0.118, 0.014, 0.030], [1.96, 0.062, 0.010, 0.074], [LONG, 0.004, 0.003, 0.122]];

/** うさぎの大剣。つばは、うさぎの頭と、左右に広げた長い耳。柄には、単車のような、ひねる握りが付いている。原点は、つばのまん中、+y が先 */
export function sword(wear: Wear) {
  const heat = { value: 0 }, reach = { value: [0, 0] as [number, number] }, all = new Group();
  // heat は、つばから先へ、焼けていく割合。reach は、指している所だけを焼く（まん中の高さと、強さ）
  const steel = stuff({ wear, own: { heat, reach }, paint: 'kind = 5; much = 0.4; float along = vSpot.y, streak = n3(vec3(vSpot.x * 90.0, along * 1.2, 3.0)); bool groove = vStuff.x > 0.5 && vStuff.x < 1.5, edge = vStuff.x > 1.5; diffuseColor.rgb = groove ? vec3(0.055, 0.060, 0.072) : edge ? vec3(0.80, 0.85, 0.92) : vec3(0.43, 0.47, 0.54); gloss = (groove ? 0.52 : edge ? 0.86 : 0.66) + 0.13 * (streak - 0.5); metal = 1.0;', shine: 'float a = vSpot.y / 2.06, wave = smoothstep(heat * 1.25, heat * 1.25 - 0.22, a) * step(0.001, heat), spot = reach.y * exp(-pow((vSpot.y - reach.x) / 0.24, 2.0)), h = max(wave, spot) * (0.62 + 0.38 * n3(vec3(vSpot.x * 9.0, vSpot.y * 5.0, 2.0))); if (vStuff.x > 0.5 && vStuff.x < 1.5) lit += vec3(1.0, 0.05, 0.05) * (0.10 + 2.6 * h); lit += vec3(1.0, 0.13, 0.03) * h * h * 1.5;' });
  const parts = stuff({ wear }), ore = 1 + KIND.steel, [DARK, SILVER, RED, HIDE] = ['#2b313c', '#aeb7c6', '#a50f20', '#2a1512'];
  all.add(new Mesh(blade(ROWS), steel));
  const ear = (s: number) => [bit(taper([[s * 0.03, 0.0, 0], [s * 0.15, 0.0, 0], [s * 0.29, 0.055, 0], [s * 0.385, 0.185, 0], [s * 0.41, 0.33, 0]], t => 0.030 + 0.034 * Math.sin(Math.min(1, t * 1.12) * Math.PI * 0.80) - 0.030 * t * t, 26, 14, 0.55), SILVER, {}, 0.76, ore), bit(taper([[s * 0.12, 0.004, 0.0], [s * 0.27, 0.052, 0], [s * 0.360, 0.170, 0], [s * 0.384, 0.265, 0]], t => 0.026 * Math.sin((0.12 + t * 0.86) * Math.PI), 20, 10, 1.45), RED, {}, 0.62, 0.35)];
  const cross = (s: number, z: number) => [-1, 1].map(k => bit(new CapsuleGeometry(0.0055, 0.034, 3, 6), '#f2f5fa', { at: [s * 0.036, 0.008, z * 0.0565], turn: [0, z * s * 0.35, k * 0.785] }, 0.5));
  const wrap = Array.from({ length: 13 }, (_, i) => bit(new TorusGeometry(0.0265, 0.0072, 6, 18).rotateX(Math.PI / 2 + 0.22), HIDE, { at: [0, -0.150 - i * 0.0205, 0] }, 0.38, KIND.leather));
  all.add(new Mesh(fuse([...ear(-1), ...ear(1), bit(new SphereGeometry(0.084, 30, 20), DARK, { size: [1.08, 0.94, 0.64] }, 0.70, ore), bit(new TorusGeometry(0.082, 0.0085, 8, 40), SILVER, { size: [1.08, 0.94, 1] }, 0.82, ore), ...[-1, 1].flatMap(s => [1, -1].flatMap(z => [bit(new CylinderGeometry(0.026, 0.026, 0.010, 20).rotateX(Math.PI / 2), '#0a0c11', { at: [s * 0.036, 0.008, z * 0.050], turn: [0, z * s * 0.35, 0] }, 0.8), ...cross(s, z)])),
    bit(new CylinderGeometry(0.034, 0.048, 0.075, 16), DARK, { at: [0, -0.095, 0] }, 0.7, ore), bit(new CylinderGeometry(0.024, 0.024, 0.32, 14), HIDE, { at: [0, -0.28, 0] }, 0.3, KIND.leather), ...wrap, bit(new CylinderGeometry(0.036, 0.030, 0.030, 16), SILVER, { at: [0, -0.448, 0] }, 0.8, ore), bit(new TorusGeometry(0.040, 0.011, 10, 26), SILVER, { at: [0, -0.505, 0] }, 0.8, ore),
    // 握りのてこ（ひねると、刀身が焼ける）
    bit(taper([[0.045, -0.115, 0], [0.085, -0.140, 0], [0.080, -0.24, 0], [0.066, -0.33, 0]], t => 0.0085 - 0.003 * t, 14, 8), SILVER, {}, 0.8, ore), bit(new BoxGeometry(0.05, 0.030, 0.040), DARK, { at: [0.040, -0.112, 0] }, 0.6, ore)]), parts));
  all.traverse(one => { if (one instanceof Mesh) one.castShadow = one.receiveShadow = true; });
  return { all, heat, reach, drop() { all.traverse(one => { if (one instanceof Mesh) (one.geometry as BufferGeometry).dispose(); }); steel.dispose(); parts.dispose(); } };
}
export type Sword = ReturnType<typeof sword>;
const [X, Y, Z, M] = [new Vector3(), new Vector3(), new Vector3(), new Matrix4()];
/** 剣を置く。柄の along（つばが 0、握りが負）の所が hand に来て、先が to を、平らな面が face を向く */
export function wield(edge: Sword, hand: Vector3Tuple, along: number, to: Vector3Tuple, face: Vector3Tuple = [0, 0, 1], size = 1) {
  Y.set(...to).normalize(); Z.set(...face); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z); edge.all.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)); edge.all.scale.setScalar(size); edge.all.position.set(...hand).addScaledVector(Y, -along * size); edge.all.updateMatrixWorld(true);
}
