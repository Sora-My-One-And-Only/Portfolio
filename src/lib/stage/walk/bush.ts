import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, InstancedMesh, Mesh, MeshLambertMaterial, Object3D, Vector3 } from 'three';
import { weld } from '../forge';
import { clamp, dice, mix, ramp } from '../maths';
import { breeze, WIND } from './heath';
import { ground, inland } from './land';
import { pipe } from './noodle';
import { dress } from './paint';
import { aside, STOPS } from './route';
import { from } from './stones';

const seat = new Object3D(), c = new Color();

/** ユーカリの葉：細長く、少し反って、垂れ下がる */
function leaf() {
  const one = new BufferGeometry(), rows = [[0.03, 0, 0], [0.125, 0.42, 0.04], [0.006, 1, -0.06]];
  one.setAttribute('position', new BufferAttribute(new Float32Array(rows.flatMap(([w, down, out]) => [-w, -down, out, w, -down, out])), 3)); one.setAttribute('normal', new BufferAttribute(new Float32Array(rows.flatMap(() => [0, 0.25, 0.97, 0, 0.25, 0.97])), 3)); one.setIndex([0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5]);
  return one;
}
/** 遠い木ほど、葉を減らして、残りを大きくする。残す割合（0〜1）は、距離（m）から。同じ式を、葉の大きさ（頂点の側）でも使う */
const [FULL, LEAST] = [11, 0.15], kept = (far: number) => clamp(FULL / far, LEAST, 1);
const BIGGER = `transformed *= inversesqrt(clamp(${FULL}.0 / max(distance(cameraPosition, instanceMatrix[3].xyz), 0.1), ${LEAST}, 1.0));`;
/** 木の立つ所：章の立ち止まる所から、前へ f、右へ s（m）と、大きさ */
const TREES: [number, number, number, number][] = [
  [3, 13.5, -7.2, 1.12], [3, 17, -11.5, 1.3], [3, 12.5, 8.2, 1.05], [3, 14.6, 0.7, 1.15], [3, 19, 11.5, 1.35], [3, 24, 4.5, 1.3], [3, 27, -3.5, 1.45], [3, 30, 12, 1.5], [3, 8.4, 10.4, 1.0], [3, 7.2, -9.4, 0.95], [3, 33, -13, 1.6], [3, -9, 6.5, 1.2], [3, -14, -5, 1.2], [3, 38, 2, 1.7],
  [1, 30, 6, 1.2], [1, 33, 15, 1.45], [1, 24, 21, 1.4], [2, 38, 6, 1.4], [2, 42, -3, 1.5], [2, 30, 25, 1.6], [2, 46, 14, 1.7], [2, 27, -24, 1.3],
  [4, 9.4, 9.8, 0.85], [4, 24, 12, 1.0], [0, 27, 19, 1.4], [0, 33, 25, 1.6], [0, 38, 14, 1.5],
];
interface Clump { at: Vector3; /** 半径（m） */ r: number; /** 葉の数（木の枝先を 1 として） */ many: number; /** 乱数の種 */ n: number }
const TONES = ['#6d7f4c', '#84955a', '#9ba467', '#57693f', '#ab9762'].map(one => new Color(one));

/** 木 1 本の、幹と枝。葉のかたまりの場所を、clumps へ足す */
function tree(n: number, x: number, z: number, size: number, clumps: Clump[], bark: MeshLambertMaterial) {
  const floor = ground(x, z) - 0.2, r = (i: number, j: number) => dice(n * 13 + i, j, 60) - 0.5, base = new Vector3(x, floor, z), fork = new Vector3(x + r(1, 1) * 1.5 * size, floor + (2.3 + r(1, 2)) * size, z + r(1, 3) * 1.5 * size);
  const parts = [pipe([base, new Vector3().lerpVectors(base, fork, 0.5).add(new Vector3(r(2, 1) * 0.5, 0, r(2, 2) * 0.5)), fork], [0.21 * size, 0.15 * size, 0.13 * size], n % 3 ? '#e4d3bf' : '#cdb49c', bark)], arms = 4 + (n % 2);
  for (let i = 0; i < arms; i++) {
    const a = i / arms * 6.28 + r(i, 5) * 1.2, out = (1.3 + r(i, 6) * 1.2) * size, up = (2.0 + r(i, 7) * 1.5) * size, end = new Vector3(fork.x + Math.cos(a) * out, fork.y + up, fork.z + Math.sin(a) * out), mid = new Vector3().lerpVectors(fork, end, 0.5); mid.x += Math.cos(a) * 0.35 * size; mid.z += Math.sin(a) * 0.35 * size; mid.y -= 0.12 * size;
    parts.push(pipe([fork, mid, end], [0.105 * size, 0.065 * size, 0.03 * size], '#dcc7b1', bark));
    clumps.push({ at: end.clone().add(new Vector3(0, 0.25 * size, 0)), r: (1.02 + r(i, 8) * 0.5) * size, many: 1, n: n * 9 + i }, { at: mid.clone().add(new Vector3(Math.cos(a + 1) * 0.6 * size, 0.62 * size, Math.sin(a + 1) * 0.6 * size)), r: (0.66 + r(i, 9) * 0.3) * size, many: 0.6, n: n * 9 + i + 400 });
  }
  return parts;
}
/** 道のそばの木。1 本ずつ分けて、見えない分は描かない。dense は、葉の多さ */
export function trees(dense: number) {
  const bark = new MeshLambertMaterial({ vertexColors: true }), wood = new Group(), leaves = new Group(), shape = leaf(), out = new Vector3();
  const green = dress(new MeshLambertMaterial({ side: DoubleSide }), 'leaf', '', `${BIGGER} transformed.z += sin(wkWind * 2.1 + wkAt.x * 1.3 + wkAt.y) * 0.05 * -transformed.y;`, { wkWind: breeze }, WIND);
  /** かたまりの並びに、葉を付ける。どのかたまりにも 1 枚ずつ順に付けるので、途中までしか描かなくても、木の形は変わらない */
  const leafy = (clumps: Clump[]) => {
    const each = clumps.map(one => Math.round(330 * dense * one.many)), mesh = new InstancedMesh(shape, green, each.reduce((sum, n) => sum + n, 0)), full = mesh.count; let n = 0;
    for (let i = 0; i < Math.max(...each); i++) clumps.forEach((one, k) => {
      if (i >= each[k]) return;
      const a = dice(i, one.n, 61) * 6.28, h = dice(i, one.n, 62) * 2 - 1, flat = Math.sqrt(1 - h * h), deep = 0.55 + dice(i, one.n, 63) * 0.48; out.set(Math.cos(a) * flat, h * 0.62, Math.sin(a) * flat);
      seat.position.copy(one.at).addScaledVector(out, one.r * deep); seat.rotation.set(0, Math.atan2(out.x, out.z) + (dice(i, one.n, 64) - 0.5) * 1.1, (dice(i, one.n, 65) - 0.5) * 1.3, 'YXZ'); seat.rotateX(-Math.max(-0.2, out.y) * 0.9 - 0.1); seat.scale.setScalar(0.20 + dice(i, one.n, 66) * 0.17); seat.updateMatrix(); mesh.setMatrixAt(n, seat.matrix);
      mesh.setColorAt(n++, c.copy(TONES[Math.floor(dice(i, one.n, 67) * 5)]).multiplyScalar(mix(0.50, 1.12, ramp(-0.7, 0.8, out.y)) * mix(0.62, 1, deep)));
    });
    mesh.castShadow = mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.computeBoundingSphere(); leaves.add(mesh);
    const { center, radius } = mesh.boundingSphere!; let many = full;
    mesh.onBeforeRender = (_, __, camera) => { mesh.count = many = Math.ceil(full * kept(Math.max(1, center.distanceTo(camera.position) - radius))); };
    // 影の下描きは、葉を減らしても、木もれ日に見える
    mesh.onBeforeShadow = () => { mesh.count = Math.ceil(many * 0.45); };
  };
  STOPS.forEach((_, stop) => {
    const trunks: BufferGeometry[] = [];
    TREES.forEach(([at, f, s, size], n) => { if (at !== stop) return; const [x, z] = aside(...from(stop, f, s), 3.6), clumps: Clump[] = []; if (inland(x, z) < 6) return; trunks.push(...tree(n, x, z, size, clumps, bark)); leafy(clumps); });
    if (trunks.length) { const one = new Mesh(weld(trunks), bark); one.castShadow = one.receiveShadow = true; one.matrixAutoUpdate = false; wood.add(one); }
  });
  return { wood, leaves };
}
