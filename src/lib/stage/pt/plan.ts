import { Matrix4, Vector3, type Vector3Tuple } from 'three';
import raw from './plan.json';

/**
 * 廊下の寸法（m）。L 字：はじめの戸（z = 0）から -z へ進み、突き当たり（FAR）で右へ折れて、+x の先（END）に、うさぎの戸がある。
 * 光を焼くとき（scripts/scenes/pt_light.py）も、同じ plan.json を読む。片方だけ変えない
 */
export const { half: HALF, high: HIGH, far: FAR, near: NEAR, end: END, thick: THICK, mid: MID, table: TABLE, ajar: AJAR, cone: CONE } = raw;
export const BULBS = raw.bulbs as [Vector3Tuple, Vector3Tuple];
export const FACES = ['floorA', 'floorB', 'ceilA', 'ceilB', 'left', 'right', 'outer', 'inner', 'end', 'start'] as const;
export type Face = (typeof FACES)[number];
const { wide, high, scale } = raw.atlas;
/** 面ごとの、光の絵の中の場所（左上と大きさ。0〜1） */
export const SEATS = Object.fromEntries(raw.faces.map((one, i) => [one.name, [raw.seats[i][0] / wide, raw.seats[i][1] / high, (one.u[0] * scale) / wide, (one.u[1] * scale) / high]])) as Record<Face, [number, number, number, number]>;
export const ATLAS = [wide, high];
/** 面の上の場所（0〜1）。壁の縦は、床が 0 */
export const spotOn: Record<Face, (x: number, y: number, z: number) => [number, number]> = {
  floorA: (x, _, z) => [-z / FAR, (x + HALF) / (2 * HALF)], ceilA: (x, _, z) => [-z / FAR, (x + HALF) / (2 * HALF)], floorB: (x, _, z) => [(x - HALF) / (END - HALF), (-z - NEAR) / (FAR - NEAR)], ceilB: (x, _, z) => [(x - HALF) / (END - HALF), (-z - NEAR) / (FAR - NEAR)],
  left: (_, y, z) => [-z / FAR, y / HIGH], right: (_, y, z) => [-z / NEAR, y / HIGH], outer: (x, y) => [(x + HALF) / (END + HALF), y / HIGH], inner: (x, y) => [(x - HALF) / (END - HALF), y / HIGH], end: (_, y, z) => [(-z - NEAR) / (FAR - NEAR), y / HIGH], start: (x, y) => [(x + HALF) / (2 * HALF), y / HIGH],
};
/** 光の絵の中の場所。長くのびた廊下（END より先）では、真ん中あたりの光をくり返す */
export const lightAt = (face: Face, x: number, y: number, z: number): [number, number] => { const [u, v] = spotOn[face](x, y, z), s = SEATS[face], k = (q: number) => Math.min(1, Math.max(0, q)); return [s[0] + k(u) * s[2], s[1] + k(v) * s[3]]; };
/** 突き当たりの戸の先に、次の廊下がつながる：次の廊下の場所を、いまの廊下の場所へ直す（右へ 90 度回る）。long は、廊下がのびている分 */
export const onward = (long = 0, to = new Matrix4()) => to.makeRotationY(-Math.PI / 2).setPosition(new Vector3(END + THICK + long, 0, -MID));
