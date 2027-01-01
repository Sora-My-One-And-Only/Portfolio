import { Group, Mesh, PlaneGeometry, type Texture, type Vector3Tuple } from 'three';
import { heap } from './heap';
import { clad, mesh, type Tone } from './kit';
import type { Skins } from './skins';

type Two = [number, number];
/** 額縁の断面：内の縁から外へ（外への幅、壁からの高さ）。wide・deep を掛ける */
const LINES: Record<'plain' | 'rich' | 'thin', Two[]> = {
  plain: [[0, 0.30], [0, 0.62], [0.10, 0.66], [0.14, 0.86], [0.24, 0.90], [0.70, 1.00], [0.90, 0.92], [1.00, 0.78], [1.00, 0]],
  rich: [[0, 0.28], [0, 0.44], [0.07, 0.50], [0.12, 0.46], [0.16, 0.50], [0.30, 0.86], [0.38, 0.95], [0.46, 0.96], [0.52, 0.86], [0.60, 0.78], [0.72, 0.80], [0.80, 0.94], [0.88, 1.00], [0.95, 0.96], [1.00, 0.84], [1.00, 0]],
  thin: [[0, 0.4], [0, 0.8], [0.2, 1.0], [0.8, 1.0], [1.0, 0.8], [1.0, 0]],
};
/** 額縁：w・h は、絵の大きさ（m）。z = 0 が壁 */
export function moulding(w: number, h: number, wide: number, deep: number, kind: keyof typeof LINES, tint: Tone) {
  const box = heap(), [a, b] = [w / 2, h / 2], line = LINES[kind].map(([x, y]) => [x * wide, y * deep] as Two).reverse(), path: Two[] = [[0, -b], [a, -b], [a, b], [-a, b], [-a, -b], [0, -b]];
  box.run(path, 1, line, () => [0, 0]); return clad(box.shape().rotateX(Math.PI / 2), tint, {}, w * 1.7 + h);
}
export interface Hung { all: Group; picture: Mesh<PlaneGeometry, Skins['photo'] extends (...a: never[]) => infer R ? R : never>; /** 絵の大きさ（m） */ w: number; h: number; show(map: Texture | null, old?: boolean): void; power(k: number): void }
/** 額に入った絵。絵の色は、画面の色のまま出す（power は、明るさ） */
export function hung(skin: Skins, w: number, h: number, { wide = 0.07, deep = 0.034, kind = 'plain', tint = '#c7a68e', back = 0.006, gilt = false }: { wide?: number; deep?: number; kind?: keyof typeof LINES; tint?: Tone; back?: number; gilt?: boolean } = {}): Hung {
  const all = new Group(), look = skin.photo(), picture = new Mesh(new PlaneGeometry(w, h), look); picture.position.z = back; all.add(mesh(moulding(w, h, wide, deep, kind, tint), gilt ? skin.brass : skin.wood), picture);
  return { all, picture, w, h, show(map, old = false) { look.uniforms.tPicture.value = map; look.uniforms.uHas.value = map ? 1 : 0; look.uniforms.uOld.value = old ? 1 : 0; }, power(k) { look.uniforms.uPower.value = k; } };
}
/** 壁の前に置くものの、向きと場所。left は、左の壁（右が、廊下の奥）、outer は、突き当たりの壁 */
export function onWall(one: Group, wall: 'left' | 'outer', at: Vector3Tuple) { one.rotation.y = wall === 'left' ? Math.PI / 2 : 0; one.position.set(...at); return one; }
