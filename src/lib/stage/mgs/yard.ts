import { BoxGeometry, type BufferGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, type Texture, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { dice, fbm } from '../maths';
import { bit, fuse, slab } from '../parts';
import { lamp } from '../stuff';
import { tint } from '../shades';
import { cone, glows } from './beam';
import { hull } from './container';
import type { Looks } from './looks';
import { place, rod } from './props';
import { field, steps } from './ridge';

/** 荷さばき場の夜。うしろに積まれた貨物の箱と、投光器の柱 */
export async function yard(looks: Looks, rest: () => Promise<void>) {
  const all = new Group(), shape: BufferGeometry = hull(true), HEX = ['#6b2f1d', '#3d4b46', '#49545c', '#6a4a24', '#54422f', '#2f3f4a'], put: [Vector3Tuple, number][] = [[[-5.2, 0, -7.4], 0.05], [[-1.9, 0, -7.6], -0.03], [[-1.7, 2.53, -7.5], 0.06], [[1.6, 0, -8.0], 0.02], [[4.9, 0, -7.2], -0.06], [[5.0, 2.53, -7.3], 0.03], [[-8.6, 0, -6.4], 0.3], [[8.4, 0, -7.8], 0.1], [[-5.0, 2.53, -7.6], -0.05]], stack = new InstancedMesh(shape, looks.steel, put.length), m = new Matrix4(), n = new Matrix4();
  put.forEach(([at, turn], i) => { stack.setMatrixAt(i, m.makeRotationY(turn).setPosition(...at).multiply(n.makeScale(dice(i, 1) > 0.5 ? -1 : 1, 1, 1))); stack.setColorAt(i, tint(HEX[i % HEX.length], 0.8)); }); put.forEach((_, i) => { stack.getMatrixAt(i, m); if (m.determinant() < 0) stack.setMatrixAt(i, m.multiply(n.makeScale(-1, 1, 1))); }); stack.receiveShadow = true; stack.frustumCulled = false; await rest();
  const ground = shadowed(await field(steps(-9, 9, 120), steps(3.2, -14, 90), (x, z) => [(fbm(x * 0.5, z * 0.5, 2, 4) - 0.5) * 0.012, 0], rest), looks.yard); ground.castShadow = false;
  // 投光器の柱：4 灯。画面の右の上で、こちらへ光をこぼす
  const M: Vector3Tuple = [4.15, 0, -5.0], T = 5.2, steel = '#50565a', mast = fuse([bit(new CylinderGeometry(0.055, 0.085, T, 14), steel, { at: [M[0], T / 2, M[2]] }, 0.4, 0.4), bit(slab(1.3, 0.09, 0.09, 0.02), steel, { at: [M[0], T, M[2]] }, 0.4, 0.4), ...[-1.5, -0.5, 0.5, 1.5].flatMap(k => place([bit(slab(0.29, 0.25, 0.13, 0.02), '#2c3134', {}, 0.45, 0.3), bit(slab(0.31, 0.02, 0.19, 0.006), '#2c3134', { at: [0, 0.135, 0.05] }, 0.45, 0.3)], { at: [M[0] + k * 0.34, T + 0.20, M[2] + 0.04], turn: [0.42, -0.35, 0] })), bit(slab(0.6, 0.45, 0.6, 0.03), '#6e6a5e', { at: [M[0], 0.22, M[2]] }, 0.2, 0.3)]), bulbs = new Mesh(fuse([-1.5, -0.5, 0.5, 1.5].map(k => place([bit(new BoxGeometry(0.235, 0.195, 0.01), '#fff', { at: [0, 0, 0.070] })], { at: [M[0] + k * 0.34, T + 0.20, M[2] + 0.04], turn: [0.42, -0.35, 0] })[0])), lamp('#e6f2ff', 6));
  const halo = glows([[[M[0], T + 0.2, M[2] + 0.2], '#cfe4ff', 2.6, 4.2], [[-7.2, 3.6, -9.5], '#ffb765', 1.0, 1.8]]), beam = cone(11, 5.2, 0.5); beam.one.position.set(M[0] - 0.1, T + 0.15, M[2] + 0.2); beam.one.rotation.set(0.50, -0.42, 0, 'YXZ'); beam.own.much.value = 0.20;
  // 床の荷物の目じるしと、ひもをかける杭
  const cleat = fuse([...[3.0].flatMap(x => [bit(slab(0.20, 0.05, 0.10, 0.012), '#c7a233', { at: [x, 0.026, 0.72] }, 0.35, 0.8)]), rod([-6, 0.9, -5.6], [-3, 0.9, -5.6], 0.02, '#c7a233', 0.35, 0.6), ...[-6, -5, -4, -3].map(x => rod([x, 0, -5.6], [x, 0.92, -5.6], 0.024, '#c7a233', 0.35, 0.6))]);
  all.add(ground, stack, shadowed(mast, looks.steel), bulbs, shadowed(cleat, looks.steel), halo.one, beam.one); return { all, light: [M[0], T + 0.2, M[2] + 0.2] as Vector3Tuple, beam };
}
export type Codes = Texture;
