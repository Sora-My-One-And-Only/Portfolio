import { Group, type Vector3Tuple } from 'three';
import outline from './door.json';
import { heap } from './heap';
import { mesh } from './kit';
import { AJAR, END, type Face, FAR, HALF, HIGH, lightAt, MID, NEAR } from './plan';
import type { Skins } from './skins';

type Two = [number, number];
/** 飾り縁の断面（壁からの出、高さ）：幅木と、天井ぎわ */
const SKIRT: Two[] = [[0.026, 0], [0.026, 0.158], [0.022, 0.168], [0.022, 0.180], [0.015, 0.194], [0.011, 0.214], [0.005, 0.228], [0, 0.232]];
const CROWN: Two[] = [[0, 2.736], [0.007, 2.738], [0.012, 2.748], [0.013, 2.764], [0.026, 2.776], [0.046, 2.800], [0.058, 2.834], [0.061, 2.850], [0.078, 2.858], [0.080, 2.874], [0.092, 2.880], [0.094, HIGH]];
/** うさぎの戸の穴（枠の下に隠れるよう、少し広げる）。x は、戸の真ん中から */
const HOLE: Two[] = (outline as Two[]).map(([x, y]) => { const [a, b] = [x, y - 1.15], l = Math.hypot(a, b * 0.7) || 1; return [x + (a / l) * 0.035, y < 0.03 ? 0 : y + (b / l) * 0.02]; });
const FOOT = 1.04;

/** 廊下の、壁・床・天井・飾り縁 */
export function hall(skin: Skins) {
  const all = new Group(), walls = heap(), roof = heap(), floor = heap(), trim = heap(), wall = (face: Face, line: Two[], put: (u: number, v: number) => Vector3Tuple, to: Vector3Tuple, from: number) => walls.flat(line, [], (u, v) => { const at = put(u, v); return { at, uv: [u + from, v], glim: lightAt(face, ...at) }; }, to);
  wall('left', [[0, 0], [FAR, 0], [FAR, HIGH], [0, HIGH]], (u, v) => [-HALF, v, -u], [1, 0, 0], 0);
  wall('right', [[0, 0], [NEAR, 0], [NEAR, HIGH], [0, HIGH]], (u, v) => [HALF, v, -u], [-1, 0, 0], 4.1);
  const [a, b] = [AJAR.x - AJAR.wide / 2, AJAR.x + AJAR.wide / 2]; wall('outer', [[-HALF, 0], [a, 0], [a, AJAR.high], [b, AJAR.high], [b, 0], [END, 0], [END, HIGH], [-HALF, HIGH]], (u, v) => [u, v, -FAR], [0, 0, 1], FAR + HALF);
  wall('inner', [[HALF, 0], [END, 0], [END, HIGH], [HALF, HIGH]], (u, v) => [u, v, -NEAR], [0, 0, -1], 7.7);
  const gate: Two[] = [[-HALF, 0], ...HOLE, [HALF, 0], [HALF, HIGH], [-HALF, HIGH]]; wall('end', gate, (u, v) => [END, v, u - MID], [-1, 0, 0], 2.9); wall('start', gate, (u, v) => [u, v, 0], [0, 0, -1], 5.3);
  for (const [heap_, y, up, faces] of [[floor, 0, 1, ['floorA', 'floorB']], [roof, HIGH, -1, ['ceilA', 'ceilB']]] as const) {
    const put = (face: Face) => (u: number, v: number) => { const at: Vector3Tuple = [u, y, v]; return { at, uv: [u + 1.7, v + 40] as Two, glim: lightAt(face, ...at) }; };
    heap_.flat([[-HALF, 0], [HALF, 0], [HALF, -FAR], [-HALF, -FAR]], [], put(faces[0]), [0, up, 0]); heap_.flat([[HALF, -NEAR], [END, -NEAR], [END, -FAR], [HALF, -FAR]], [], put(faces[1]), [0, up, 0]);
  }
  const on = (faces: Face[]) => (x: number, y: number, z: number, step: number) => lightAt(faces[step], x, y, z), edge = AJAR.wide / 2 + 0.115;
  trim.run([[-FOOT, 0], [-HALF, 0], [-HALF, -FAR], [AJAR.x - edge, -FAR]], -1, SKIRT, on(['start', 'left', 'outer'])); trim.run([[AJAR.x + edge, -FAR], [END, -FAR], [END, -MID - FOOT]], -1, SKIRT, on(['outer', 'end'])); trim.run([[FOOT, 0], [HALF, 0], [HALF, -NEAR], [END, -NEAR], [END, -MID + FOOT]], 1, SKIRT, on(['start', 'right', 'inner', 'end']));
  trim.run([[HALF, 0], [-HALF, 0], [-HALF, -FAR], [END, -FAR], [END, -NEAR], [HALF, -NEAR], [HALF, 0]], -1, CROWN, on(['start', 'left', 'outer', 'end', 'inner', 'right']));
  all.add(mesh(walls.shape(), skin.wall, false), mesh(roof.shape(), skin.roof, false), mesh(floor.shape(), skin.floor, false), mesh(trim.shape(), skin.trim, false)); all.children.forEach(one => { one.frustumCulled = false; }); return all;
}
