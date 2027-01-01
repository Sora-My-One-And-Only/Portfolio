import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, IcosahedronGeometry, InstancedMesh, LOD, type Material, MeshLambertMaterial, Object3D } from 'three';
import { dice, fbm, ramp } from '../maths';
import { grassy, ground, inland } from './land';
import { dress } from './paint';
import { ahead, STOPS, way } from './route';
import { from } from './stones';

export const breeze = { value: 0 };
export const WIND = 'uniform float wkWind;';
const SWAY = 'float wkH = transformed.y; transformed.x += (sin(wkWind * 1.7 + wkAt.x * 0.55 + wkAt.z * 0.35) * 0.10 + sin(wkWind * 4.3 + wkAt.x * 2.1) * 0.025) * wkH; transformed.z += cos(wkWind * 1.3 + wkAt.z * 0.5) * 0.06 * wkH;';
const seat = new Object3D(), c = new Color();

/** 点と面を足していき、まとめて 1 つの形にする。点は、となりの三角形と分け合う（株は何千もあるので、点の数が、そのまま重さになる） */
export function heap() {
  const [spot, face, paint, index]: number[][] = [[], [], [], []];
  return {
    get next() { return spot.length / 3; },
    dot(at: number[], way_: number[], tone: Color) { spot.push(...at); face.push(...way_); paint.push(tone.r, tone.g, tone.b); },
    tri(...at: number[]) { index.push(...at); },
    done() { const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('normal', new BufferAttribute(new Float32Array(face), 3)); one.setAttribute('color', new BufferAttribute(new Float32Array(paint), 3)); one.setIndex(index); return one; },
  };
}
/** 草の葉 1 枚。根もとの傾き（tilt）から、先へ行くほど曲がって（bend）、垂れる */
function blade(into: ReturnType<typeof heap>, { a, r, long, tilt, bend, wide, rows }: { a: number; r: number; long: number; tilt: number; bend: number; wide: number; rows: number }, tone: (k: number, to: Color) => Color) {
  const [cs, sn] = [Math.cos(a), Math.sin(a)], up = [cs * 0.42, 0.90, sn * 0.42], first = into.next; let [out, high] = [r, 0];
  for (let i = 0; i <= rows; i++) {
    if (i) { const lean = tilt + bend * ((i - 0.5) / rows) ** 1.5; out += Math.sin(lean) * long / rows; high += Math.cos(lean) * long / rows; }
    const k = i / rows, w = wide * (1 - k ** 1.6); tone(k, c); for (const side of i < rows ? [-1, 1] : [0]) into.dot([cs * out - sn * w * side, high, sn * out + cs * w * side], up, c);
    if (i) { const n = first + i * 2; if (i < rows) into.tri(n - 2, n - 1, n, n - 1, n + 1, n); else into.tri(n - 2, n - 1, n); }
  }
}
/** 枯れ草のひと株。細い葉が、噴水のように外へたわむ。遠くから見る株は、幅の広い葉を、少しだけにする */
function tussock(many: number, rows: number, wide: number) {
  const into = heap(), [root, mid, tip] = ['#43301f', '#b98560', '#ffe6c8'].map(one => new Color(one));
  for (let i = 0; i < many; i++) { const out = Math.sqrt(dice(i, 1, 40)); blade(into, { a: dice(i, 2, 40) * 6.28, r: out * 0.13, long: 0.52 + dice(i, 3, 40) * 0.42, tilt: 0.05 + out * 0.55, bend: 0.35 + dice(i, 4, 40) * 1.35, wide: (0.0052 + dice(i, 5, 40) * 0.0030) * wide, rows }, (k, to) => to.copy(root).lerp(mid, ramp(0, 0.42, k)).lerp(tip, ramp(0.38, 1, k) * (0.5 + dice(i, 6, 40) * 0.5))); }
  return into.done();
}
/** 荒れ地に混ざる、小さな赤い花の株。many は茎の数、buds は 1 本の花の数。遠くから見る株は、少ない花を大きくする */
function heather(many: number, buds: number, big: number) {
  const into = heap(), [stem, leaf] = ['#4b5230', '#8a9a5c'].map(one => new Color(one)), petals = ['#d2506f', '#e98aa0', '#b83a5a'].map(one => new Color(one));
  for (let i = 0; i < many; i++) {
    const out = Math.sqrt(dice(i, 1, 44)), a = dice(i, 2, 44) * 6.28, tilt = 0.06 + out * 0.5, long = 0.26 + dice(i, 3, 44) * 0.22; blade(into, { a, r: out * 0.12, long, tilt, bend: 0.24, wide: 0.011 * big, rows: 1 }, (k, to) => to.copy(stem).lerp(leaf, k));
    for (let j = 0; j < buds; j++) {
      const k = 0.48 + j * 0.6 / buds, turn = dice(i, j, 45) * 6.28, far = out * 0.12 + Math.sin(tilt + 0.1) * long * k, [x, y, z] = [Math.cos(a) * far + Math.cos(turn) * 0.018, Math.cos(tilt + 0.1) * long * k, Math.sin(a) * far + Math.sin(turn) * 0.018], s = (0.016 - j * 0.0084 / buds) * big, [u, v] = [Math.cos(turn + 1.57) * s, Math.sin(turn + 1.57) * s], n = into.next;
      for (const [p, q] of [[-1, 0], [1, 0], [0, 1.25], [0, -1.05]]) into.dot([x + u * p, y + q * s, z + v * p], [Math.cos(turn) * 0.5, 0.8, Math.sin(turn) * 0.5], petals[j % 3]);
      into.tri(n, n + 1, n + 2, n + 1, n, n + 3);
    }
  }
  return into.done();
}

/** 章の版面の前では、草を低くする（看板の足もとと、友だちの足が、隠れきらないように） */
const low = (x: number, z: number) => STOPS.reduce<number>((size, one, k) => {
  if (!k) return size;
  const [fx, fz] = ahead(one.yaw), f = (x - one.x) * fx + (z - one.z) * fz, s = (z - one.z) * fx - (x - one.x) * fz;
  return f > -1 && f < 9.6 && Math.abs(s) < 7 ? size * (k === 3 && f > 4 && s > -7 && s < 0.4 ? 0.42 : 0.62) : size;
}, 1);
const TONES = ['#edcbb0', '#dbae90', '#d9c4a4', '#bfc19b', '#f6dcc6'].map(one => new Color(one));
export interface Plant { x: number; z: number; size: number; tall: number; seed: number; tone: Color }
/** 植えたものは動かないので、場所の計算は 1 度で済ませる。放っておくと、毎コマ、何千もの株をたどって計算し直し、遅い端末では、それだけで 3 ミリ秒かかる */
export function rooted(into: Group) { into.updateMatrixWorld(true); into.updateMatrixWorld = () => {}; return into; }
/** 株や木を、升目（cell m）に分けて置く。見えない升は描かれず、遠い升は、軽い形に替わる。levels は、形と、それに替える距離（m） */
export function planted(into: Group, material: Material, levels: [BufferGeometry | null, number][], plants: Plant[], cell_ = 10) {
  const cells = new Map<string, Plant[]>(); for (const one of plants) { const key = `${Math.floor(one.x / cell_)},${Math.floor(one.z / cell_)}`; cells.set(key, [...(cells.get(key) ?? []), one]); }
  for (const [key, all] of cells) {
    const [x0, z0] = key.split(',').map(n => (+n + 0.5) * cell_), cell = new LOD(); cell.position.set(x0, ground(x0, z0), z0); into.add(cell); let first: InstancedMesh | null = null;
    for (const [shape, from] of levels) {
      if (!shape) { cell.addLevel(new Object3D(), from); continue; }
      const mesh: InstancedMesh = new InstancedMesh(shape, material, first ? 0 : all.length); mesh.count = all.length; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; cell.addLevel(mesh, from, 0.06);
      // 場所と色は、どの形でも同じなので、1 つを使い回す
      if (first) { mesh.instanceMatrix = first.instanceMatrix; mesh.instanceColor = first.instanceColor; continue; }
      first = mesh; all.forEach(({ x, z, size, tall, seed, tone }, n) => { seat.position.set(x, ground(x, z) - 0.03, z).sub(cell.position); seat.rotation.set((dice(seed, 5, 51) - 0.5) * 0.3, dice(seed, 6, 51) * 6.28, (dice(seed, 7, 51) - 0.5) * 0.3); seat.scale.set(size, size * tall, size); seat.updateMatrix(); mesh.setMatrixAt(n, seat.matrix); mesh.setColorAt(n, tone); });
    }
  }
}
/** 荒れ地の草と花。many は、草の株の数 */
export function grass(many: number) {
  const into = new Group(), turf: Plant[] = [], bloom: Plant[] = [];
  for (let i = 0; i < many * 6 && turf.length < many; i++) {
    const at = way(0.30 + dice(i, 1, 51) * 4.15), side = (dice(i, 2, 51) - 0.5) * 2, out = Math.sign(side) * (0.9 + Math.abs(side) ** 1.45 * 31), a = at.yaw * Math.PI / 180, x = at.x + Math.cos(a) * out, z = at.z - Math.sin(a) * out;
    if (dice(i, 3, 51) > grassy(x, z) * ramp(0.18, 0.44, fbm(x * 0.24, z * 0.24, 2, 77))) continue;
    turf.push({ x, z, size: (0.82 + dice(i, 4, 51) * 0.75) * low(x, z), tall: 0.8 + dice(i, 8, 51) * 0.45, seed: i, tone: new Color().copy(TONES[Math.floor(dice(i, 9, 51) * 5)]).lerp(TONES[3], ramp(0.45, 0.7, fbm(x * 0.05, z * 0.05, 2, 5)) * 0.55) });
  }
  for (let i = 0; i < many * 0.3; i++) {
    const at = way(0.45 + dice(i, 1, 57) * 3.9), side = (dice(i, 2, 57) - 0.5) * 2, out = Math.sign(side) * (1.6 + Math.abs(side) * 15), a = at.yaw * Math.PI / 180, x = at.x + Math.cos(a) * out, z = at.z - Math.sin(a) * out;
    if (grassy(x, z) > 0.8 && fbm(x * 0.13 + 40, z * 0.13, 2, 31) > 0.62) bloom.push({ x, z, size: (0.9 + dice(i, 4, 57) * 0.7) * Math.max(0.7, low(x, z)), tall: 1, seed: i, tone: new Color(1, 1, 1) });
  }
  const material = dress(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), 'grass', '', SWAY, { wkWind: breeze }, WIND);
  planted(into, material, [[tussock(34, 4, 1.1), 0], [tussock(18, 3, 1.7), 9], [tussock(9, 2, 2.8), 18], [tussock(5, 1, 4.0), 36]], turf); planted(into, material, [[heather(14, 6, 1.05), 0], [heather(8, 4, 1.5), 10], [heather(5, 2, 2.4), 20], [null, 52]], bloom);
  return rooted(into);
}

/** 浜の小石。岩の足もとに寄り集まり、離れるほど、まばらになる */
export function pebbles(many: number) {
  const shape = new IcosahedronGeometry(1, 1), spot = shape.getAttribute('position'), tones = ['#b9ab98', '#8f857c', '#d9cdb8', '#a08a72', '#efe8da'].map(one => new Color(one));
  for (let i = 0; i < spot.count; i++) { const [x, y, z] = [spot.getX(i), spot.getY(i), spot.getZ(i)], k = 1 - 0.22 * dice(Math.round(x * 40), Math.round(y * 40) + Math.round(z * 40) * 97, 3); spot.setXYZ(i, x * k, y * k * 0.56, z * k); }
  // 角のない石に見えるよう、面の向きは、もとの球のものを使う
  const mesh = new InstancedMesh(shape, new MeshLambertMaterial(), many); let n = 0;
  for (let i = 0; i < many * 8 && n < many; i++) {
    const stop = dice(i, 1, 71) < 0.6 ? 0 : 5, [x, z] = from(stop, 5 + dice(i, 2, 71) * 17, (dice(i, 3, 71) - 0.5) * 20), d = inland(x, z); if (d < 0.4 || d > 15 || dice(i, 4, 71) > ramp(0.42, 0.72, fbm(x * 0.35, z * 0.35, 2, 8)) + 0.06) continue;
    const r = 0.012 + dice(i, 5, 71) ** 3 * 0.085; seat.position.set(x, ground(x, z) + r * 0.16, z); seat.rotation.set((dice(i, 6, 71) - 0.5) * 0.5, dice(i, 7, 71) * 6.28, (dice(i, 8, 71) - 0.5) * 0.5); seat.scale.set(r * (1 + dice(i, 9, 71) * 0.6), r, r); seat.updateMatrix(); mesh.setMatrixAt(n, seat.matrix); mesh.setColorAt(n, c.copy(tones[Math.floor(dice(i, 10, 71) * 5)])); n++;
  }
  mesh.count = n; mesh.castShadow = mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
  return mesh;
}
