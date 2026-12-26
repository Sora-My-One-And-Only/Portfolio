import { type Ink, ink, type Pen } from '../pen';

export { framed, type Pen, stencil, strokes } from '../pen';
export const INKS = { black: ink('#14161c'), grey: ink('#9aa3b1'), red: ink('#e0211b'), deep: ink('#8c1218'), ember: ink('#ff7a1c'), hot: ink('#ffe0a0'), white: ink('#ffffff'), violet: ink('#8f4bff'), haze: ink('#eef2f7') };

/** 60 度の線の、砕けた端（標志と同じ）。x, y：線の端、way：上なら -1、下なら 1 */
export function splinter(pen: Pen, x: number, y: number, way: number, w: number, c: Ink, a = 1) {
  const put = (points: [number, number][]) => pen.fill(points.map(([along, over]) => ({ x: x - way * along * w * 0.5 + over * w * 0.86, y: y + way * along * w * 0.86 + over * w * 0.5 })), c, a);
  put([[0, -0.5], [1.25, -0.5], [0.7, 0.5], [0, 0.5]]); put([[1.55, -0.5], [2.45, -0.2], [2.05, 0.5], [1, 0.5]]); put([[2.75, -0.52], [3.75, -0.62], [3.2, -0.12], [2.6, -0.1]]); put([[2.3, 0.58], [2.72, 0.05], [3.5, 0.2], [3.62, 0.72]]);
}
