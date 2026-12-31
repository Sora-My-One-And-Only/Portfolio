import { Group, PlaneGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { fbm } from '../maths';
import { bit, fuse, taper } from '../parts';
import { cone } from './beam';
import type { Looks } from './looks';
import { sheet } from './picture';
import { chest, coil, place, rod } from './props';
import { field, steps } from './ridge';
import { SCREEN } from './tones';

/** 映写の光の出る所（画面の外） */
const LENS: Vector3Tuple = [2.9, 2.1, 4.4];
/** 布 1 枚。folds は、ひだの深さ */
function drape(wide: number, high: number, folds: (x: number, y: number) => number) { const one = new PlaneGeometry(wide, high, Math.round(wide * 26), Math.round(high * 16)), at = one.getAttribute('position'); for (let i = 0; i < at.count; i++) at.setZ(i, folds(at.getX(i), at.getY(i))); one.computeVertexNormals(); return one; }

/** 天幕の中の映写会。記事の絵を、張った布に映す */
export async function tent(looks: Looks, rest: () => Promise<void>) {
  const all = new Group(), ground = shadowed(await field(steps(-5, 5, 110), steps(3, -2.6, 60), (x, z) => [(fbm(x * 1.1 + 7, z * 1.1, 3, 5) - 0.5) * 0.045 + (fbm(x * 6, z * 6, 2, 3) - 0.5) * 0.010, 0], rest), looks.land), hung = (x: number, y: number) => 0.055 * Math.sin(x * 3.1 + 0.6 * Math.sin(x * 1.3)) * (0.45 + 0.55 * (0.5 - y / 3.2)) + 0.030 * Math.sin(x * 7.7 + y * 0.8) + (fbm(x * 1.6, y * 1.6, 2, 3) - 0.5) * 0.10;
  const back = shadowed(bit(drape(10.4, 3.4, hung), '#4d4d38', { at: [0, 1.62, -2.35] }, 0.10, 4), looks.tarp), seams = fuse([-3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9].map(x => bit(taper([0, 0.25, 0.5, 0.75, 1].map(k => { const y = -1.65 + 3.3 * k; return [x, y + 1.62, -2.35 + hung(x, y) + 0.006] as Vector3Tuple; }), () => 0.013, 30, 6, 0.5), '#3a3a29', {}, 0.1, 4))); back.castShadow = false; await rest();
  // 映す布：綱に、輪で下げてある。光は、まわりへ少しはみ出して当たる
  const S = SCREEN, cloth = shadowed(bit(drape(4.86, 2.12, (x, y) => 0.016 * Math.sin(x * 2.3 + 1) * (0.5 - y / 2.1) + 0.006 * Math.sin(x * 6 + y)), '#ffffff', { at: [S.x, S.y - 0.02, S.z] }, 0.08, 4), looks.linen), top = S.y + 1.04, P = 2.62;
  const poles = fuse([-1, 1].flatMap(s => [bit(taper([[s * P, -0.05, S.z], [s * (P + 0.02), 1.3, S.z + 0.01], [s * P, 2.9, S.z]], t => 0.044 - 0.010 * t, 30, 14), '#5a4229', {}, 0.1, 0.5), bit(new TorusGeometry(0.046, 0.010, 8, 24).rotateX(Math.PI / 2), '#8a7350', { at: [s * P, top + 0.03, S.z] }, 0.1), bit(new TorusGeometry(0.046, 0.010, 8, 24).rotateX(Math.PI / 2), '#8a7350', { at: [s * P, top + 0.05, S.z] }, 0.1)])), lines = fuse([bit(taper([[-P, top + 0.04, S.z], [0, top + 0.005, S.z], [P, top + 0.04, S.z]], () => 0.0075, 40, 7), '#a08a62', {}, 0.1), ...Array.from({ length: 9 }, (_, i) => { const x = -2.34 + i * 0.585; return bit(new TorusGeometry(0.022, 0.0042, 7, 18).rotateY(Math.PI / 2), '#8c8f8c', { at: [x, top - 0.002, S.z] }, 0.6, 10.9); }), ...[-1, 1].map(s => rod([s * (2.43), S.y - 1.05, S.z], [s * P, S.y - 1.22, S.z], 0.0055, '#a08a62', 0.1))]);
  const film = sheet(S.art, 0); film.all.position.set(S.x, S.y + 0.02, S.z + 0.045); film.fit(1920 / 620);
  // 映写の光：画面の右の手前から、煙った空気を通って、布までのびる
  const beam = cone(6.4, 1.45, 0.10); beam.one.position.set(...LENS); beam.one.lookAt(S.x + 0.2, S.y, S.z); beam.own.tint.value.set('#cfdcf2'); const mat = fuse([...place(chest('#54563b', 0.62, 0.30, 0.36), { at: [-2.42, 0, 0.10], turn: [0, 0.62, 0] }), ...place(chest('#5e5f42', 0.46, 0.22, 0.30, 0.7), { at: [-2.46, 0.302, 0.08], turn: [0, 0.40, 0] }), ...place(coil(0.12, 4), { at: [-1.86, 0, -0.55] })]);
  all.add(ground, back, shadowed(seams, looks.kit), cloth, shadowed(poles, looks.wood), shadowed(lines, looks.metal), film.all, shadowed(mat, looks.steel), beam.one);
  return { all, film, cloth, /** on：映写の光の強さ */ set(on: number) { beam.own.much.value = 0.20 * on; looks.gate.value[2] = on; } };
}
