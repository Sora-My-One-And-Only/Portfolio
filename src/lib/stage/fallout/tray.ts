import { CapsuleGeometry, ExtrudeGeometry, type Group, Path, Shape, SphereGeometry, TubeGeometry, CatmullRomCurve3, Vector3 } from 'three';
import { dice } from '../maths';
import { bit, lathe, leaf, slab } from '../parts';
import { INK } from './print';
import type { Kit } from './kit';
import { rounded } from './tele';

/** 奥行き z の面の上の、四角（m） */
export interface Rect { x0: number; x1: number; y0: number; y1: number }
/**
 * テレビの前で食べる、仕切り付きの夕食の皿。広告の絵にだけある、大きな皿で、真上から見た所。
 * 仕切りは、画面のボタンの場所（cells）に合わせて組む：にんじん・グリーンピース・マッシュポテト・小さなケーキ
 */
export function tray(kit: Kit, whole: Rect, cells: Rect[], z: number): Group {
  const all = kit.both(), size = (r: Rect) => [r.x1 - r.x0, r.y1 - r.y0] as const, mid = (r: Rect) => [(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2] as const, [w, h] = size(whole), [cx, cy] = mid(whole), s = h / 1.05, TIN = '#cfcdbd', put = all.ad;
  const top = rounded(new Shape(), w, h, 0.13 * s); for (const one of cells) { const [a, b] = size(one), [x, y] = mid(one), hole = rounded(new Path(), a, b, 0.075 * s).getPoints(10).map(p => p.clone().add({ x: x - cx, y: y - cy } as never)); top.holes.push(new Path(hole)); }
  put.push(bit(slab(w * 0.985, h * 0.98, 0.05 * s, 0.13 * s), '#a9a797', { at: [cx, cy, z - 0.075 * s] }, 0.1), bit(new ExtrudeGeometry(top, { depth: 0.05 * s, bevelEnabled: true, bevelThickness: 0.012 * s, bevelSize: 0.010 * s, bevelSegments: 2, curveSegments: 10 }), TIN, { at: [cx, cy, z - 0.05 * s] }, 0.1), bit(new TubeGeometry(new CatmullRomCurve3(rounded(new Path(), w, h, 0.13 * s).getSpacedPoints(120).slice(0, -1).map(p => new Vector3(p.x, p.y, 0)), true), 150, 0.026 * s, 10, true), '#e4e2d2', { at: [cx, cy, z + 0.01 * s] }, 0.1));
  const back = z - 0.045 * s, [carrots, peas, mash, cakes] = cells, tint = [INK.sky, '#c8d6b0', '#e8c27a', INK.pink]; cells.forEach((one, i) => { const [a, b] = size(one), [x, y] = mid(one); put.push(bit(slab(a * 0.995, b * 0.99, 0.01 * s, 0.07 * s), tint[i], { at: [x, y, back] }, 0.1)); });
  { // にんじん：葉のほうが右上
    const [a, b] = size(carrots), [x, y] = mid(carrots), long = Math.min(b * 0.78, a * 1.15), k = long / 0.62; [-1, 0, 1].forEach(i => { const at: [number, number, number] = [x + i * a * 0.235 - 0.02 * k, y - long * 0.40 + b * 0.05 + (i ? 0 : b * 0.045), back + 0.055 * k], turn: [number, number, number] = [0, 0, -0.16 - i * 0.10]; put.push(bit(lathe([[0, 0], [0.012 * k, 0.012 * k], [0.036 * k, 0.15 * k], [0.060 * k, 0.33 * k], [0.068 * k, 0.43 * k], [0.054 * k, 0.468 * k], [0.02 * k, 0.474 * k], [0, 0.472 * k]], 24), i ? '#df7430' : '#e8843a', { at, turn }, 0.1));
      for (let n = 0; n < 5; n++) put.push(bit(leaf((u, v) => [((u - 0.5) * 0.075 * Math.sin(Math.PI * (0.10 + v * 0.88)) + (n - 2) * 0.052 * v * (0.7 + 0.5 * v)) * k, (0.462 + v * (0.20 - 0.018 * Math.abs(n - 2))) * k, (0.02 * v + 0.004 * n) * k], 5, 9, 0.006 * k), n % 2 ? '#5f9a4c' : '#79ae58', { at, turn }, 0.1)); });
  }
  { const [a, b] = size(peas), [x, y] = mid(peas), r = Math.min(a, b) * 0.085; let n = 0; for (let row = 0; row < 7; row++) for (let col = 0; col < 12; col++) { const px = -a / 2 + r * 1.5 + (col + (row % 2) * 0.5) * r * 1.98, py = -b / 2 + r * 1.4 + row * r * 1.78, d = Math.hypot((px - a * 0.08) / (a * 0.40), (py - b * 0.05) / (b * 0.40)); n++; if (d > 1 + (dice(n, 3) - 0.5) * 0.24) continue; put.push(bit(new SphereGeometry(r * (0.94 + 0.12 * dice(n, 1)), 16, 12), dice(n, 2) > 0.6 ? '#8fc05a' : '#74a94c', { at: [x + px + (dice(n, 5) - 0.5) * r * 0.3, y + py, back + r * (0.8 + 0.9 * (1 - d))] }, 0.1)); } }
  { const [a, b] = size(mash), [x, y] = mid(mash), k = Math.min(a, b); put.push(...([[0.02, 0.04, 0.38, 0.24], [-0.22, -0.02, 0.24, 0.15], [0.26, -0.04, 0.23, 0.14], [0.10, 0.17, 0.22, 0.17]] as const).map(([dx, dy, r, up]) => bit(new SphereGeometry(r * k, 26, 16).scale(1.12, 0.92, up / r), INK.white, { at: [x + dx * k * 1.2 + a * 0.13, y + dy * k + 0.04 * k, back + 0.01] }, 0.1)), bit(slab(0.26 * k, 0.17 * k, 0.075 * k, 0.02 * k), '#f0bb3c', { at: [x + 0.02 * k + a * 0.13, y + 0.12 * k, back + 0.30 * k], turn: [-0.2, 0.15, 0.32] }, 0.1), bit(new SphereGeometry(0.08 * k, 14, 10).scale(1.5, 0.8, 0.4), '#f6cf62', { at: [x + 0.14 * k + a * 0.13, y - 0.02 * k, back + 0.25 * k], turn: [0, 0, 0.3] }, 0.1)); }
  { const [a, b] = size(cakes), [x, y] = mid(cakes), k = Math.min(b, a / 3.1); [-1, 0, 1].forEach(i => { const at = (dz: number, dy = 0): [number, number, number] => [x + i * a * 0.27 + a * 0.10, y + b * 0.07 + dy * k + (i ? 0 : b * 0.03), back + dz * k]; put.push(bit(lathe([[0, 0], [0.33 * k, 0], [0.37 * k, 0.05 * k], [0.37 * k, 0.17 * k], [0.33 * k, 0.21 * k], [0, 0.21 * k]], 34).rotateX(Math.PI / 2), '#8a5030', { at: at(0) }, 0.1), bit(lathe([[0, 0], [0.27 * k, 0], [0.30 * k, 0.03 * k], [0.24 * k, 0.09 * k], [0.10 * k, 0.12 * k], [0, 0.12 * k]], 34).rotateX(Math.PI / 2), i ? '#f6d9b8' : INK.white, { at: at(0.20) }, 0.1), bit(new SphereGeometry(0.125 * k, 18, 14), INK.tomato, { at: at(0.36) }, 0.1), bit(new CapsuleGeometry(0.012 * k, 0.13 * k, 3, 6).rotateZ(-0.5), INK.dark, { at: at(0.42, 0.17) }, 0.1)); }); }
  return all.done().ad;
}
