import { Group, type Texture, Vector3, type Vector3Tuple } from 'three';
import type { Egg } from '../../control/link';
import { ramp } from '../maths';
import type { Director, Makings, Stance } from './director';
import type { Looks } from './props';
import type { Rect } from './tiles';
import type { Wall } from './wall';

/** 毎コマ渡すもの。at は、彩蛋の時計（始まっていなければ -1）、look は、指されている強さ、thud は、石がぶつかった所に、ほこりと揺れを起こす */
export interface Beat { time: number; dt: number; calm: boolean; slim: boolean; wall: Wall; at(egg: Egg): number; look(egg: Egg): number; thud(x: number, y: number, z: number, many?: number): void }
/** 章 1 つの、置いてあるものと、うさぎ */
export interface Room {
  group: Group; egg: Egg; /** 彩蛋を押せる所と大きさ（m） */ spot: Vector3; r: number; /** 話すものの頭の上 */ mouth: Vector3;
  /** 石の割り付けが決まったとき（窓の大きさが変わったとき）に呼ばれる */ place?(rects: Record<string, Rect>, slim: boolean): void;
  tick(beat: Beat): void; /** 壁ごと消えている間 */ hide?(): void; drop?(): void;
}
export interface Stock { looks: Looks; edge: Makings['edge']; me: [Director, Director]; pictures(i: number): Texture | null; covers(i: number): Texture | null }

/** 部屋の物は、乗っている石と一緒に、奥から出てきて、一緒に引っこむ。base は、その石が落ち着く所 */
export function ride(group: Group, wall: Wall, name: string | null, base = 0) { if (name === null) { const k = wall.risen; group.visible = k > 0.03; group.position.z = -9 * (1 - k * k); return; } const z = wall.height(name); group.visible = z > -30; group.position.z = z - base; }
const spot = new Vector3();
/** 場面の中の点を、うさぎから見た場所に直す（手を、物の上に置くとき） */
export function own(me: Director, at: Vector3Tuple | Vector3): Vector3Tuple { me.all.updateWorldMatrix(true, false); if (Array.isArray(at)) spot.set(...at); else spot.copy(at); me.all.worldToLocal(spot); return [spot.x, spot.y, spot.z]; }
/** うさぎを、その章に立たせる */
export function stand(me: Director, group: Group, at: Vector3Tuple, turn: number, size: number) { if (me.all.parent !== group) group.add(me.all); me.all.position.set(...at); me.all.rotation.set(0, turn, 0); me.all.scale.setScalar(size); me.all.visible = true; }
/** a から b の間だけ 1。両端を、w 秒でなじませる */
export const span = (t: number, a: number, b: number, w = 0.25) => ramp(a, a + w, t) * (1 - ramp(b - w, b, t));
/** 重く動き出して、ぴたりと止まる */
export const slam = (t: number, a: number, b: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (0.3 + 0.7 * k); };
export const shift = (p: Stance, more: Partial<Stance>): Stance => ({ ...p, ...more });
