import { type BufferGeometry, Euler, Group, InstancedMesh, Matrix4, type Material, Quaternion, Vector3 } from 'three';
import { R } from '../../forest/view';
import { rest } from '../../rest';
import { clamp } from '../maths';
import { crown, type Greens, LEAF, trunk } from './foliage';
import { heightAt, LAP } from './land';

/** 木の種類：丸い木（2 つの色）・針葉樹・低い茂み */
export type Tree = 'oak' | 'elm' | 'maple' | 'cedar' | 'fir' | 'bush';
/** 1 本：種類・横・島に沿った場所（m）・大きさ・向き */
export type Plant = [kind: Tree, x: number, s: number, size: number, turn: number];
/** 見えている範囲（いまの線から、手前・奥。ラジアン）。背の高い木は、地平線の向こうからも、頭が見える */
const NEAR = -0.17, FAR = 0.84;

/** 森：同じ形を、場所と大きさを変えて並べる。風で、幹の根もとから、ゆっくりしなる */
export async function grove(plants: Plant[], greens: Greens, small: boolean) {
  const all = new Group(), big = small ? 1.28 : 1, leafy = { long: 0.50 * big, wide: 0.36 * big, lift: 0.16, down: 118, back: -0.42 };
  const shapes: Partial<Record<Tree, [leaf: BufferGeometry, wood: BufferGeometry | null]>> = {};
  shapes.oak = [crown([[[0, 3.40, 0], [1.22, 1.08, 1.12]], [[-0.98, 2.42, 0.10], [1.12, 0.96, 1.02]], [[1.02, 2.50, 0.05], [1.08, 0.94, 1.0]], [[0.05, 2.12, 0.70], [1.04, 0.90, 0.86]]], { ...leafy, kind: LEAF.round, seed: 3 }), trunk(1.95, 0.205, 1)]; await rest();
  shapes.elm = [crown([[[0.05, 3.10, 0], [1.42, 1.30, 1.28]], [[-0.10, 4.12, 0], [0.90, 0.76, 0.86]], [[-0.92, 2.60, 0.34], [0.80, 0.70, 0.78]], [[0.98, 2.58, 0.30], [0.82, 0.70, 0.78]]], { ...leafy, kind: LEAF.also, seed: 8 }), trunk(1.80, 0.190, 2)]; await rest();
  shapes.maple = [crown([[[0, 2.56, 0], [1.56, 1.20, 1.36]], [[-0.45, 3.42, 0.10], [0.96, 0.82, 0.90]], [[0.62, 3.28, 0], [0.92, 0.80, 0.88]]], { ...leafy, kind: LEAF.round, seed: 17 }), trunk(1.75, 0.200, 3)]; await rest();
  // 針葉樹：すそへ広がる笠を、下から重ねる
  const tiers = (list: [number, number][], seed: number) => crown(list.map(([y, r]) => [[0, y, 0], [r, r * 0.66, r * 0.94]]), { kind: LEAF.cedar, long: 0.46 * big, wide: 0.24 * big, lift: 0.10, down: 98, back: -0.45, seed, step: 0.52 });
  shapes.cedar = [tiers([[1.05, 1.34], [1.88, 1.12], [2.66, 0.90], [3.38, 0.68], [4.02, 0.44]], 5), trunk(1.10, 0.17, 4, false)]; await rest();
  shapes.fir = [tiers([[0.95, 1.06], [1.62, 0.88], [2.24, 0.68], [2.80, 0.46]], 12), trunk(0.95, 0.14, 6, false)]; await rest();
  shapes.bush = [crown([[[-0.42, 0.42, 0], [0.62, 0.54, 0.54]], [[0.40, 0.46, 0.02], [0.66, 0.58, 0.56]], [[0, 0.34, 0.30], [0.58, 0.46, 0.44]]], { kind: LEAF.bush, long: 0.26 * big, wide: 0.18 * big, lift: 0.18, down: 100, back: -0.35, seed: 21 }), null]; await rest();
  const kinds = Object.keys(shapes) as Tree[], most = Object.fromEntries(kinds.map(kind => [kind, plants.filter(one => one[0] === kind).length])) as Record<Tree, number>;
  const mesh = (shape: BufferGeometry, look: Material, many: number) => { const one = new InstancedMesh(shape, look, Math.max(1, many)); one.castShadow = one.receiveShadow = true; one.frustumCulled = false; one.count = 0; all.add(one); return one; };
  const sets = Object.fromEntries(kinds.map(kind => [kind, { leaf: mesh(shapes[kind]![0], greens.leaf, most[kind]), wood: shapes[kind]![1] ? mesh(shapes[kind]![1]!, greens.wood, most[kind]) : null }])) as Record<Tree, { leaf: InstancedMesh; wood: InstancedMesh | null }>;
  const seats = plants.map(([kind, x, s, size, turn]) => ({ kind, x, a: s / R, size, turn, high: R + heightAt(x, s) - 0.03 })), [m, q, e, p, k] = [new Matrix4(), new Quaternion(), new Euler(), new Vector3(), new Vector3()];
  return {
    all, seats,
    /** turn は、いまの筒の向き（ラジアン）。from より手前の木は、まだ海の中なので、出さない。shake は、揺すられている木（seats の番号）と、その傾き。すべての木を見せて、組み立てを済ませるときは every */
    set(turn: number, time: number, from = NEAR, shake: [at: number, x: number, z: number] | null = null, every = false) {
      for (const kind of kinds) sets[kind].leaf.count = 0;
      seats.forEach((one, i) => {
        let near = one.a - turn; near -= (Math.PI * 2) * Math.round((near - 0.33) / (Math.PI * 2)); const { leaf, wood } = sets[one.kind]; if (every ? leaf.count > 0 : near < Math.max(NEAR, from) || near > FAR) return;
        const sway = 0.010 * Math.sin(time * 0.9 + one.a * 40 + one.x) + 0.006 * Math.sin(time * 2.1 + one.x * 3), mine = shake?.[0] === i ? shake : null; e.set(-one.a + (mine ? mine[2] : 0), one.turn, sway + (mine ? mine[1] : 0), 'XZY'); q.setFromEuler(e); p.set(one.x, one.high * Math.cos(one.a), -one.high * Math.sin(one.a)); k.setScalar(one.size); m.compose(p, q, k);
        leaf.setMatrixAt(leaf.count, m); wood?.setMatrixAt(leaf.count, m); leaf.count++;
      });
      for (const kind of kinds) { const { leaf, wood } = sets[kind]; leaf.instanceMatrix.needsUpdate = true; if (wood) { wood.count = leaf.count; wood.instanceMatrix.needsUpdate = true; } }
    },
    drop() { for (const kind of kinds) { const { leaf, wood } = sets[kind]; leaf.geometry.dispose(); leaf.dispose(); wood?.geometry.dispose(); wood?.dispose(); } },
  };
}
export const wrapped = (s: number) => clamp(s - LAP * Math.floor(s / LAP), 0, LAP);
