import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { bit, slab } from '../parts';
import { KIND } from '../weave';

/** 部品箱：どの場面の物も使う、色と、材質の番号と、小さな金具 */

/** 布の色の印。ほんとうの色は、うさぎごとに、材料（looks）の側で染める。明るさだけは、印の明るさが残る */
export const [SUIT, VEST] = ['#ff0000', '#00ff00'];
export const [HIDE, DARK, WEB, BRASS, STEEL, RUBBER, CREAM, ORANGE, RUST, TEAL, INK] = ['#8a4f2a', '#38211a', '#b58a4e', '#c99a45', '#aab2bb', '#191619', '#efe4cc', '#e2691b', '#b34a22', '#2f8088', '#160d1c'];
/** 生地と、金物（地の鉄・塗った鉄。塗った鉄は、ところどころ、はげて地が見える） */
export const [SKIN, CLOTH, WOOL, KNIT, FUR, METAL, PAINT] = [KIND.leather, KIND.canvas, KIND.wool, KIND.knit, KIND.fur, 0.92 + KIND.steel, 0.06 + KIND.steel];
/** 木の部品。目の向き（上下・左右・奥行き）ごとに分けてある。照りを部品ごとに少し変えると、木目の場所がずれる */
export const WOOD = { up: 16, across: 18, deep: 20 } as const;

const QUARTER = Math.PI / 4;
/** 帯を締める、四角い金具と、つく棒 */
export const buckle = (at: Vector3Tuple, turn: Vector3Tuple = [0, 0, 0], size = 1, tint = STEEL) => [bit(new TorusGeometry(0.0260 * size, 0.0042 * size, 8, 4).rotateZ(QUARTER), tint, { at, turn, size: [1.25, 1, 1] }, 0.66, METAL), bit(new BoxGeometry(0.0055 * size, 0.040 * size, 0.0060 * size).translate(0, 0, -0.0045 * size), tint, { at, turn }, 0.66, METAL)];
/** 丸い鋲 */
export const rivet = (at: Vector3Tuple, r = 0.006, tint = STEEL) => bit(new SphereGeometry(r, 10, 8), tint, { at, size: [1, 1, 0.7] }, 0.62, METAL);
/** 留めぼたん：受けの輪と、頭 */
export const snap = (at: Vector3Tuple, turn: Vector3Tuple = [0, 0, 0], r = 0.0085) => [bit(new CylinderGeometry(r, r * 1.1, 0.004, 18).rotateX(Math.PI / 2), BRASS, { at, turn }, 0.66, METAL), bit(new SphereGeometry(r * 0.62, 12, 8), BRASS, { at, turn, size: [1, 1, 0.75] }, 0.72, METAL)];
/** 小物入れ：ふくろと、かぶせのふたと、留めぼたん。前は -z */
export function pouch(at: Vector3Tuple, turn: Vector3Tuple, [w, h, d]: Vector3Tuple, tint: string, lid: string, kind: number) {
  const [x, y, z] = at, [c, s] = [Math.cos(turn[1]), Math.sin(turn[1])], out = (dy: number, far: number): Vector3Tuple => [x - s * far, y + dy, z - c * far];
  return [bit(slab(w, h, d, Math.min(h, d) * 0.30), tint, { at, turn }, 0.26, kind), bit(slab(w * 1.07, h * 0.42, d * 1.12, Math.min(h * 0.42, d) * 0.34), lid, { at: out(h * 0.32, 0.001), turn }, 0.28, kind), ...snap(out(h * 0.20, d * 0.575), turn, 0.0075)];
}
/** 正面から見て、角の丸い板。縁は、細く面取りしてある。前は +z */
export function plate(w: number, h: number, d: number, r = 0.05, edge = 0.010) {
  const s = new Shape(), [x, y] = [w / 2 - edge, h / 2 - edge], k = Math.max(0.001, r - edge); s.moveTo(-x + k, -y); s.lineTo(x - k, -y); s.quadraticCurveTo(x, -y, x, -y + k); s.lineTo(x, y - k); s.quadraticCurveTo(x, y, x - k, y); s.lineTo(-x + k, y); s.quadraticCurveTo(-x, y, -x, y - k); s.lineTo(-x, -y + k); s.quadraticCurveTo(-x, -y, -x + k, -y);
  return new ExtrudeGeometry(s, { depth: Math.max(0.0001, d - edge * 2), bevelEnabled: true, bevelSize: edge, bevelThickness: edge, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -d / 2 + edge);
}
/** 型抜きした、薄い板（星・歯車・破片）。前は +z、厚みの真ん中が原点 */
export const stamp = (shape: Shape, d: number, edge = 0.004) => new ExtrudeGeometry(shape, { depth: Math.max(0.0001, d - edge * 2), bevelEnabled: true, bevelSize: edge, bevelThickness: edge, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, -d / 2 + edge);
/** 星・日輪：r は外の半径、n は角の数、dip は谷の深さ */
export const star = (r: number, n: number, dip: number) => { const s = new Shape(); for (let i = 0; i <= n * 2; i++) { const a = (i / n + 0.5) * Math.PI, k = i % 2 ? r * dip : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } return s; };
