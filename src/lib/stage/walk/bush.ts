import { BufferAttribute, BufferGeometry, Color, DoubleSide, InstancedMesh, Mesh, MeshLambertMaterial, Object3D, Vector3 } from 'three';
import { weld } from '../forge';
import { dice, fbm, mix, ramp } from '../maths';
import { grassy, ground, inland } from './land';
import { pipe } from './noodle';
import { dress } from './paint';
import { ahead, aside, STOPS, way } from './route';
import { from } from './stones';

export const breeze = { value: 0 };
const WIND = 'uniform float wkWind;';
const seat = new Object3D(), c = new Color();

/** 枯れ草のひと株。葉は 1 枚ずつ、根もとから外へ倒れる */
function tuft() {
  const [spot, face, paint]: number[][] = [[], [], []], [root, tip] = [new Color('#9a6a34'), new Color('#ffe3a4')];
  for (let i = 0; i < 12; i++) {
    const a = dice(i, 1, 40) * 6.28, r = dice(i, 2, 40) * 0.10, h = 0.30 + dice(i, 3, 40) * 0.36, lean = 0.10 + dice(i, 4, 40) * 0.30, w = 0.011 + dice(i, 5, 40) * 0.008, [cs, sn] = [Math.cos(a), Math.sin(a)], at = (k: number, side: number) => { const out = r + lean * k * k, wide = w * (1 - k * 0.92) * side; return [cs * out - sn * wide, h * k * (1 - lean * k * 0.45), sn * out + cs * wide]; };
    const rows = [0, 0.45, 0.8, 1]; for (let k = 0; k < 3; k++) { const q = [at(rows[k], -1), at(rows[k], 1), at(rows[k + 1], -1), at(rows[k + 1], 1)]; for (const n of k === 2 ? [0, 1, 2] : [0, 1, 2, 1, 3, 2]) { spot.push(...q[n]); face.push(cs * 0.45, 0.88, sn * 0.45); c.copy(root).lerp(tip, n < 2 ? rows[k] : rows[k + 1]); paint.push(c.r, c.g, c.b); } }
  }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('normal', new BufferAttribute(new Float32Array(face), 3)); one.setAttribute('color', new BufferAttribute(new Float32Array(paint), 3));
  return one;
}
/** 道のまわりの草。many 株まで */
export function grass(many: number) {
  const mesh = new InstancedMesh(tuft(), dress(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), 'grass', '', `float wkH = transformed.y; transformed.x += (sin(wkWind * 1.7 + wkAt.x * 0.55 + wkAt.z * 0.35) * 0.10 + sin(wkWind * 4.3 + wkAt.x * 2.1) * 0.025) * wkH; transformed.z += cos(wkWind * 1.3 + wkAt.z * 0.5) * 0.06 * wkH;`, { wkWind: breeze }, WIND), many), tones = ['#e9b46a', '#d6964a', '#c4a45c', '#a9a05a', '#efc887'].map(one => new Color(one));
  let n = 0;
  for (let i = 0; i < many * 9 && n < many; i++) {
    const p = 0.32 + dice(i, 1, 51) * 4.1, at = way(p), side = (dice(i, 2, 51) - 0.5) * 2, out = Math.sign(side) * (0.9 + Math.abs(side) ** 1.7 * 25), a = at.yaw * Math.PI / 180, x = at.x + Math.cos(a) * out, z = at.z - Math.sin(a) * out, lush = grassy(x, z);
    if (dice(i, 3, 51) > lush * ramp(0.30, 0.62, fbm(x * 0.24, z * 0.24, 2, 77)) || Math.abs(p - 2) < 0.16 && Math.abs(out) > 26) continue;
    // 版面の手前では、低くする（文字の前に、背の高い草が立たないように）
    const low = STOPS.some((one, k) => { if (!k) return false; const [fx, fz] = ahead(one.yaw), f = (x - one.x) * fx + (z - one.z) * fz, s = (z - one.z) * fx - (x - one.x) * fz; return f > -1 && f < 9.4 && Math.abs(s) < 7; }), size = (0.8 + dice(i, 4, 51) * 0.95) * (low ? 0.5 : 1) * (STOPS.some((one, k) => { if (k !== 3) return false; const [fx, fz] = ahead(one.yaw), f = (x - one.x) * fx + (z - one.z) * fz, r = (z - one.z) * fx - (x - one.x) * fz; return f > 4 && f < 9.6 && r > -7 && r < 0.4; }) ? 0.5 : 1); seat.position.set(x, ground(x, z) - 0.03, z); seat.rotation.set((dice(i, 5, 51) - 0.5) * 0.3, dice(i, 6, 51) * 6.28, (dice(i, 7, 51) - 0.5) * 0.3); seat.scale.set(size, size * (0.8 + dice(i, 8, 51) * 0.6), size); seat.updateMatrix(); mesh.setMatrixAt(n, seat.matrix); mesh.setColorAt(n, c.copy(tones[Math.floor(dice(i, 9, 51) * 5)]).lerp(tones[3], ramp(0.45, 0.7, fbm(x * 0.05, z * 0.05, 2, 5)) * 0.7)); n++;
  }
  mesh.count = n; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  return mesh;
}

/** ユーカリの葉：細長く、少し反って、垂れ下がる */
function leaf() {
  const rows = [[0, 0.02, 0], [0.34, 0.10, 0.03], [0.70, 0.085, 0.02], [1, 0.004, -0.05]], spot: number[] = [], face: number[] = [];
  for (let i = 0; i < 3; i++) { const [a, w, b] = rows[i], [d, v, e] = rows[i + 1], q = [[-w, -a, b], [w, -a, b], [-v, -d, e], [v, -d, e]]; for (const n of [0, 2, 1, 1, 2, 3]) { spot.push(...q[n]); face.push(0, 0.25, 0.97); } }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('normal', new BufferAttribute(new Float32Array(face), 3));
  return one;
}
/** 木の立つ所：章の立ち止まる所から、前へ f、右へ s（m）と、大きさ */
const TREES: [number, number, number, number][] = [
  [3, 13.5, -7.2, 1.12], [3, 17, -11.5, 1.3], [3, 12.5, 8.2, 1.05], [3, 14.6, 0.7, 1.15], [3, 19, 11.5, 1.35], [3, 24, 4.5, 1.3], [3, 27, -3.5, 1.45], [3, 30, 12, 1.5], [3, 8.4, 10.4, 1.0], [3, 7.2, -9.4, 0.95], [3, 33, -13, 1.6], [3, -9, 6.5, 1.2], [3, -14, -5, 1.2], [3, 38, 2, 1.7],
  [1, 30, 6, 1.2], [1, 33, 15, 1.45], [1, 24, 21, 1.4], [2, 38, 6, 1.4], [2, 42, -3, 1.5], [2, 30, 25, 1.6], [2, 46, 14, 1.7], [2, 27, -24, 1.3],
  [4, 9.4, 9.8, 0.85], [4, 24, 12, 1.0], [0, 27, 19, 1.4], [0, 33, 25, 1.6], [0, 38, 14, 1.5],
];
export function trees(dense: number) {
  const bark = new MeshLambertMaterial({ vertexColors: true }), trunks: BufferGeometry[] = [], clumps: { at: Vector3; r: number; n: number }[] = [];
  TREES.forEach(([stop, f, s, size], n) => {
    const [x, z] = aside(...from(stop, f, s), 3.6); if (inland(x, z) < 6) return;
    const floor = ground(x, z) - 0.2, r = (i: number, j: number) => dice(n * 13 + i, j, 60) - 0.5, base = new Vector3(x, floor, z), fork = new Vector3(x + r(1, 1) * 1.5 * size, floor + (2.3 + r(1, 2)) * size, z + r(1, 3) * 1.5 * size);
    trunks.push(pipe([base, new Vector3().lerpVectors(base, fork, 0.5).add(new Vector3(r(2, 1) * 0.5, 0, r(2, 2) * 0.5)), fork], [0.21 * size, 0.15 * size, 0.13 * size], n % 3 ? '#e4d3bf' : '#cdb49c', bark));
    const arms = 4 + (n % 2); for (let i = 0; i < arms; i++) {
      const a = i / arms * 6.28 + r(i, 5) * 1.2, out = (1.3 + r(i, 6) * 1.2) * size, up = (2.0 + r(i, 7) * 1.5) * size, end = new Vector3(fork.x + Math.cos(a) * out, fork.y + up, fork.z + Math.sin(a) * out), mid = new Vector3().lerpVectors(fork, end, 0.5); mid.x += Math.cos(a) * 0.35 * size; mid.z += Math.sin(a) * 0.35 * size; mid.y -= 0.12 * size;
      trunks.push(pipe([fork, mid, end], [0.105 * size, 0.065 * size, 0.03 * size], '#dcc7b1', bark)); clumps.push({ at: end.clone().add(new Vector3(0, 0.25 * size, 0)), r: (1.02 + r(i, 8) * 0.5) * size, n: n * 9 + i }, { at: mid.clone().add(new Vector3(Math.cos(a + 1) * 0.6 * size, 0.62 * size, Math.sin(a + 1) * 0.6 * size)), r: (0.66 + r(i, 9) * 0.3) * size, n: n * 9 + i + 400 });
    }
  });
  const wood = new Mesh(weld(trunks), bark); wood.castShadow = wood.receiveShadow = true; wood.matrixAutoUpdate = false;
  const each = Math.round(150 * dense), leaves = new InstancedMesh(leaf(), dress(new MeshLambertMaterial({ side: DoubleSide }), 'leaf', '', `transformed.z += sin(wkWind * 2.1 + wkAt.x * 1.3 + wkAt.y) * 0.05 * -transformed.y;`, { wkWind: breeze }, WIND), clumps.length * each), out = new Vector3(), tones = ['#6f8a48', '#8aa052', '#a9b263', '#566f3f', '#c0a862'].map(one => new Color(one));
  let n = 0;
  for (const one of clumps) for (let i = 0; i < each; i++, n++) {
    const a = dice(i, one.n, 61) * 6.28, h = dice(i, one.n, 62) * 2 - 1, k = Math.sqrt(1 - h * h), deep = 0.55 + dice(i, one.n, 63) * 0.48; out.set(Math.cos(a) * k, h * 0.62, Math.sin(a) * k); seat.position.copy(one.at).addScaledVector(out, one.r * deep); seat.rotation.set(0, Math.atan2(out.x, out.z) + (dice(i, one.n, 64) - 0.5) * 1.1, (dice(i, one.n, 65) - 0.5) * 1.3, 'YXZ'); seat.rotateX(-Math.max(-0.2, out.y) * 0.9 - 0.1); seat.scale.setScalar(one.r * (0.36 + dice(i, one.n, 66) * 0.26)); seat.updateMatrix(); leaves.setMatrixAt(n, seat.matrix);
    leaves.setColorAt(n, c.copy(tones[Math.floor(dice(i, one.n, 67) * 5)]).multiplyScalar(mix(0.62, 1.12, ramp(-0.7, 0.8, out.y)) * mix(0.7, 1, deep)));
  }
  leaves.castShadow = true; leaves.receiveShadow = true; leaves.frustumCulled = false; leaves.matrixAutoUpdate = false;
  return { wood, leaves, spots: TREES.map(([stop, f, s, size]) => { const [x, z] = from(stop, f, s); return { x, z, size }; }) };
}
