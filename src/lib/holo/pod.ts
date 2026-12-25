import { BOW, EAR, EYES, HEAD, KNOT, MARK } from '../mark-shape';
import { inflate, type Grid, type Part } from './shapes';

/**
 * 赤ちゃんを運ぶ、水の入ったカプセル。中で、小さなうさぎが眠っている。
 * あやすと（pleased）、目をさまして、親指を立てる
 */
const SMALL = 0.56;
/** 小さなうさぎの場所へ、マークの升目を移す */
const inside = (c: CanvasRenderingContext2D) => { c.translate(60 - MARK / 2 * SMALL, 60 - MARK / 2 * SMALL); c.scale(SMALL, SMALL); };

const partsOf = (pleased: boolean): Part[] => [
  // 水とガラス
  { z: 0, thick: 0.46, warm: true, clear: 0.6, draw: c => { c.beginPath(); c.roundRect(23, 13, 74, 94, 34); c.fill(); } },
  { z: 0.02, thick: 0.06, warm: true, clear: 1.5, draw: c => { c.lineWidth = 2.2; c.beginPath(); c.roundRect(23, 13, 74, 94, 34); c.stroke(); } },
  // 上下のふたと、へその緒をつなぐ口
  { z: 0, thick: 0.24, draw: c => { for (const y of [6, 101]) { c.beginPath(); c.roundRect(33, y, 54, 13, 5); c.fill(); } } },
  { z: 0, thick: 0.1, draw: c => { c.beginPath(); c.roundRect(54, 0, 12, 8, 3); c.fill(); } },
  // うさぎ
  { z: 0.02, thick: 0.07, inner: true, draw: c => { inside(c); const ear = new Path2D(EAR); c.fill(ear); c.translate(MARK, 0); c.scale(-1, 1); c.fill(ear); } },
  { z: 0.06, thick: 0.2, inner: true, draw: c => { inside(c); c.beginPath(); c.ellipse(HEAD.x, HEAD.y, HEAD.rx * 1.08, HEAD.ry * 1.08, 0, 0, 7); c.fill(); } },
  { z: 0.12, thick: 0.05, inner: true, draw: c => { inside(c); for (const loop of BOW) { c.beginPath(); loop.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); } c.beginPath(); c.arc(KNOT.x, KNOT.y, KNOT.r, 0, 7); c.fill(); } },
  { z: 0.26, thick: 0.04, warm: true, front: true, draw: c => {
    inside(c);
    c.lineWidth = 5;
    for (const { x, y } of EYES) {
      c.beginPath();
      // 眠っている間は、閉じた目。あやすと、笑う
      if (pleased) c.arc(x, y + 4, 7.5, Math.PI * 1.1, Math.PI * 1.9); else c.arc(x, y - 4, 7.5, Math.PI * 0.12, Math.PI * 0.88);
      c.stroke();
    }
  } },
  ...(pleased ? [{ z: 0.34, thick: 0.06, warm: true, front: true, draw: (c: CanvasRenderingContext2D) => {
    // 立てた親指
    c.translate(79, 84); c.scale(1.05, 1.05);
    c.beginPath(); c.roundRect(-7, 0, 13, 11, 4); c.fill();
    c.lineWidth = 5; c.beginPath(); c.moveTo(-3.5, 1); c.lineTo(-2, -8); c.stroke();
  } }] : []),
];
export function pod(pleased: boolean) {
  const parts = partsOf(pleased);
  return Object.assign((grid: Grid) => inflate(grid, parts), { parts });
}
