import { LinearMipmapLinearFilter, type Texture, WebGLRenderTarget } from 'three';
import type { Doll } from './doll';
import { aim } from './laps';
import { light } from './light';
import { LIT } from './look';
import { put } from './path';
import type { Theatre } from './theatre';

/** 1 匹ずつの、立つ所（x・z・大きさ・体の向き・首のかしげ・耳） */
const FAMILY: [number, number, number, number, number, number][] = [[-0.29, 0.10, 1, 0.20, -0.05, 0.1], [0.30, 0.12, 0.93, -0.24, 0.07, 0.5], [0.02, 0.46, 0.60, 0.04, 0.10, 0]];
const WIDE = 560, HIGH = 660, BACK = -3.1;
/**
 * 家族写真：自分たちのぬいぐるみを、立つ所を替えながら、同じ 1 枚に、続けて写す。はじめの 1 度だけ描いて、あとは絵として使う。
 * 2 枚めは、子どもだけが、いない
 */
export function portraits(th: Theatre, doll: Doll, only: (on: boolean) => void): { maps: Texture[]; drop(): void } {
  const eye = th.eye, shots = [3, 2].map(many => {
    const to = new WebGLRenderTarget(WIDE, HIGH, { generateMipmaps: true, minFilter: LinearMipmapLinearFilter }); to.texture.anisotropy = 8; th.sized(WIDE, HIGH, 1); only(true); put(eye, { x: 0, z: -0.42, yaw: 0, y: 0.66, rise: 0.10, pan: 0, fov: 27 }, WIDE / HIGH); eye.rotation.x = 0;
    light({ one: ['#ffffff', 0], two: ['#ffffff', 0], day: ['#fff1d8', 0.02], air: ['#e9dcc0', 0.34], eyes: 0, haze: 0 }); LIT.uDamp.value.forEach(one => { one.w = 0; }); aim({ from: [-1.0, 2.1, -0.7], to: [0.05, 0.62, BACK + 0.5], tint: '#fff0d6', power: 6.5, wide: 40, core: 14 }); th.wipe();
    for (const [x, z, size, turn, tilt, ears] of FAMILY.slice(0, many)) { doll.all.position.set(x, 0, BACK + z); doll.all.scale.setScalar(size); doll.all.rotation.y = turn; doll.set({ turn: -turn * 0.6, tilt, ears, nod: 0.04, arms: [0.12, 0.12], reach: [0, 0], lean: 0 }); th.shoot(eye); }
    th.done(1.05, 0.02, to); return to;
  });
  doll.all.scale.setScalar(1); only(false); return { maps: shots.map(one => one.texture), drop() { shots.forEach(one => one.dispose()); } };
}
