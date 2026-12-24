import { Vector3, type Object3D, type Vector3Tuple } from 'three';

/** 世界の中の、平らな板。左上・右上・左下の角。動く板なら、いまの角を返す関数（onto で作る） */
export type Board = [Vector3Tuple, Vector3Tuple, Vector3Tuple];
export type Sheet = Board | (() => Board);

/** 動く物の表面（その物の座標で、真ん中が原点、正面が +z）に貼る、幅 w・高さ h（m）の板 */
export function onto(one: Object3D, w: number, h: number, [x, y, z]: Vector3Tuple = [0, 0, 0]): Sheet {
  const spots = [[-w / 2, h / 2], [w / 2, h / 2], [-w / 2, -h / 2]].map(([u, v]) => new Vector3(x + u, y + v, z));
  return () => { one.updateWorldMatrix(true, false); return spots.map(spot => spot.clone().applyMatrix4(one.matrixWorld).toArray()) as unknown as Board; };
}

/** 左上・右上・右下・左下 */
export function corners(sheet: Sheet): Vector3Tuple[] {
  const [a, b, d] = typeof sheet === 'function' ? sheet() : sheet;
  return [a, b, [b[0] + d[0] - a[0], b[1] + d[1] - a[1], b[2] + d[2] - a[2]], d];
}

/** 幅 w・高さ h の要素の四隅を、画面の 4 点（左上から時計回り）へ運ぶ matrix3d */
export function plank(w: number, h: number, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]: number[][]) {
  const [ax, ay, bx, by] = [x1 - x2, y1 - y2, x3 - x2, y3 - y2];
  const [sx, sy, whole] = [x0 - x1 + x2 - x3, y0 - y1 + y2 - y3, ax * by - bx * ay];
  const [g, k] = [(sx * by - bx * sy) / whole, (ax * sy - sx * ay) / whole];
  const cells = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${cells.map(v => +v.toPrecision(7)).join(',')})`;
}
