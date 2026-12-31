import { type BufferGeometry, Group, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { fuse, lathe } from '../parts';
import { piece, stitch } from './kit';
import type { Dressed } from './looks';

/** 帽子が載ると出てくる、うさぎと同じボタンの目：つやのある黒い丸に、糸のばつ。size は半径、間は place で決める */
export function eyes(looks: Dressed, size: number) {
  const all = new Group(), pair = [-1, 1].map(() => {
    const one = new Group(), turn: Vector3Tuple = [Math.PI / 2, 0, 0], parts: BufferGeometry[] = [piece(lathe([[0, -0.10], [0.92, -0.10], [1, 0.04], [0.98, 0.20], [0.86, 0.30], [0.72, 0.25], [0.60, 0.20], [0, 0.17]], 40), '#0b0b0f', { turn, size: [size, size, size] }, 0.93, 0)];
    for (const s of [-1, 1]) parts.push(piece(stitch([-0.27 * size, 0, 0.205 * size], [0.27 * size, 0, 0.205 * size], 0.055 * size, 0.05 * size), '#e9dcc2', { turn: [0, 0, s * Math.PI / 4] }, 0.25, 0));
    one.add(shadowed(fuse(parts), looks.bead)); all.add(one); return one;
  });
  return { all, pair, /** 真ん中から、それぞれの目まで */ place(x: number) { pair.forEach((one, i) => (one.position.x = (i ? 1 : -1) * x)); }, /** out は出ぐあい、shut は、まばたき（1 で閉じる） */ show(out: number, shut = 0) { all.visible = out > 0.02; pair.forEach(one => one.scale.set(out * (1 + shut * 0.12), Math.max(0.08, out * (1 - shut * 0.92)), Math.max(0.05, out))); } };
}
export type Eyes = ReturnType<typeof eyes>;
