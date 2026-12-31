import { Group, Mesh, Shape } from 'three';
import { lathe, loft, slab } from '../parts';
import { discard, drawn, join, piece } from './ink';
import { ball, hoop, pill, plate, ring, rod } from './shapes';
import type { Toon } from './toon';

/** 口：ラジカセのふた。下が、笑ったように丸い */
const grin = (w: number, up: number, low: number, sag: number) => { const s = new Shape(); s.moveTo(-w, up); s.lineTo(w, up); s.lineTo(w * 0.86, low); s.quadraticCurveTo(0, low - sag, -w * 0.86, low); s.closePath(); return s; };
/** 角の当て金：外の角は丸く、内側は斜めに切る（原点は、頭の外の角） */
const guard = (x: number, y: number) => { const s = new Shape(); s.moveTo(-x * 0.112, 0); s.lineTo(-x * 0.030, 0); s.quadraticCurveTo(0, 0, 0, -y * 0.030); s.lineTo(0, -y * 0.098); s.lineTo(-x * 0.046, -y * 0.070); s.lineTo(-x * 0.078, -y * 0.044); s.closePath(); return s; };
/** 耳：縦に長いラッパ。すぼまった奥（のど）は、下寄りにある。中は赤、縁は黄 */
const bowl = (deep: number, a: number, b: number, back: boolean) => loft(9, 30, (t, k) => { const w = k * Math.PI * 2, f = back ? Math.min(1, 0.10 + t * 0.94) : Math.max(0.02, t), [x, y] = [Math.cos(w) * a * f, Math.sin(w) * b * f - (1 - f) * b * 0.52]; return [x, y, deep * (1 - f ** 1.9) + (back ? 0.012 * (1 - t) : 0)]; });

/** ラジカセの頭と、ラッパの耳。目のスピーカーと耳は、拍に合わせて動かせる */
export function radio(toon: Toon) {
  const head = new Group(), F = -0.118;
  head.add(drawn(join([
    piece(slab(0.700, 0.440, 0.150, 0.045), 'navy', { at: [0, 0.040, 0.055] }, { bold: 1.35 }), piece(slab(0.665, 0.405, 0.200, 0.040), 'cream', { at: [0, 0.040, -0.020] }, { bold: 0.8 }),
    // 角の当て金
    ...[-1, 1].flatMap(x => [-1, 1].flatMap(y => [piece(plate(guard(x, y), 0.232, 0.010), 'yellow', { at: [x * 0.341, 0.040 + y * 0.211, -0.008] }, { bold: 1 }), piece(ball(0.0115, 10, 8), 'cream', { at: [x * 0.312, 0.040 + y * 0.184, F - 0.014], size: [1, 1, 0.6] }, { bold: 0.5, fold: 0 })])),
    // 目の縁・つまみ・ランプ・すきま・取っ手
    ...[-1, 1].flatMap(x => [piece(lathe([[0.090, 0], [0.128, 0], [0.132, 0.010], [0.126, 0.034], [0.108, 0.040], [0.094, 0.026]], 38).rotateX(-Math.PI / 2), 'yellow', { at: [x * 0.170, 0.056, F + 0.006] }, { gloss: 1, bold: 0.95 }), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => piece(ball(0.0085, 8, 6), 'cream', { at: [x * 0.170 + Math.cos(i * 0.785 + 0.39) * 0.117, 0.056 + Math.sin(i * 0.785 + 0.39) * 0.117, F - 0.030], size: [1, 1, 0.6] }, { bold: 0.35, fold: 0 }))]),
    ...[-0.036, -0.012, 0.012, 0.036].map((x, i) => piece(rod(0.0105, 0.030, 0.0105, 14).rotateX(Math.PI / 2), i === 1 ? 'red' : 'navy', { at: [x, 0.196, F - 0.012] }, { gloss: 1, bold: 0.55 })), piece(ball(0.011, 12, 8), 'red', { at: [0, 0.158, F - 0.004] }, { gloss: 1, bold: 0.5, fold: 0 }),
    ...[-1, 1].flatMap(x => [0, 1, 2, 3].map(i => piece(slab(0.0085, 0.056, 0.012, 0.004), 'ink', { at: [x * (0.236 + i * 0.019), -0.108, F - 0.002] }, { bold: 0.2, fold: 0 }))),
    piece(plate(grin(0.176, -0.062, -0.120, 0.034), 0.020, 0.005), 'yellow', { at: [0, 0, F - 0.004] }, { bold: 0.85 }), piece(plate(grin(0.156, -0.074, -0.114, 0.028), 0.012, 0.003), 'ink', { at: [0, 0, F - 0.014] }, { bold: 0.3 }),
    piece(loft(18, 10, (t, k) => { const w = Math.PI * t, v = k * Math.PI * 2, e = Math.min(1, Math.min(t, 1 - t) * 30) || 0.001, x = -Math.cos(w) * 0.112, y = Math.min(0.062, Math.sin(w) * 0.095); return [x + Math.cos(v) * 0.013 * e * Math.sign(x || 1) * Math.abs(Math.cos(w)), 0.256 + y + Math.cos(v) * 0.013 * e, 0.010 + Math.sin(v) * 0.016 * e]; }), 'cream', {}, { bold: 0.8, fold: 0 }), piece(rod(0.050, 0.07, 0.062, 20), 'navy', { at: [0, -0.195, 0.010] }, { bold: 0.8 }),
  ]), toon));
  // 目：打つたびに、前へふくらむ
  const eyes = [-1, 1].map(x => { const eye = new Group(); eye.position.set(x * 0.170, 0.056, F - 0.004); eye.add(drawn(join([piece(lathe([[0.0, 0.010], [0.036, 0.014], [0.060, 0.004], [0.092, -0.022], [0.094, -0.030], [0, -0.032]], 34).rotateX(-Math.PI / 2), 'black', {}, { gloss: 0, bold: 0.4, fold: 0 }), piece(lathe([[0, 0], [0.001, 0], [0.050, 0.0], [0.047, 0.018], [0.030, 0.033], [0.0, 0.038]], 26).rotateX(-Math.PI / 2), 'ink', { at: [0, 0, -0.004] }, { bold: 0.55, fold: 0 }), piece(plate([[-0.012, -0.030], [0.013, -0.018], [0.013, 0.022], [-0.012, 0.034]], 0.003, 0), 'white', { at: [x * 0.004 - 0.026, 0.020, -0.034], turn: [0, -0.42, 0.20] }, { glow: 1, bold: 0, fold: 0 }), piece(ball(0.007, 10, 8), 'white', { at: [0.022, -0.022, -0.030] }, { glow: 1, bold: 0, fold: 0 })]), toon)); head.add(eye); return eye; });
  // 耳：根もとの金具を軸に、しなる
  const [A, B] = [0.102, 0.232], ears = [-1, 1].map(x => {
    const root = new Group(); root.position.set(x * 0.196, 0.236, 0.020);
    const bend = (_: number, y: number) => -0.030 * ((y / B) ** 2);
    root.add(drawn(join([
      piece(bowl(0.118, A * 0.985, B * 0.985, true), 'navy', { at: [0, 0.300, 0.004] }, { bold: 1.3, fold: 0 }), piece(bowl(0.100, A * 0.95, B * 0.95, false), 'red', { at: [0, 0.300, -0.004] }, { bold: 0.1, fold: 0 }), piece(hoop(A, B, 0.0165, 48, () => 0), 'yellow', { at: [0, 0.300, -0.004] }, { gloss: 1, bold: 1.05, fold: 0 }),
      piece(ball(0.030, 16, 12), 'cream', { at: [0, 0.185, 0.050], size: [1, 1.15, 1.2] }, { gloss: 1, bold: 0.6, fold: 0 }), ...[0, 1, 2].map(i => piece(pill(0.0045, 0.12 - i * 0.022), 'wine', { at: [(i - 1) * 0.034, 0.385 - Math.abs(i - 1) * 0.02, 0.034 + Math.abs(i - 1) * 0.004], turn: [-0.24, 0, (i - 1) * -0.16] }, { glow: 1, bold: 0, fold: 0 })),
      piece(lathe([[0.0, -0.020], [0.046, -0.020], [0.050, 0.0], [0.040, 0.012], [0.032, 0.030], [0.036, 0.046], [0.028, 0.066], [0, 0.070]], 22), 'brass', {}, { gloss: 1, bold: 0.9 }), piece(ring(0.040, 0.008).rotateX(Math.PI / 2), 'navy', { at: [0, 0.036, 0] }, { bold: 0.5, fold: 0 }),
    ]), toon)); void bend; root.rotation.set(-0.06, x * -0.12, x * -0.20); head.add(root); return root;
  });
  return { head, eyes, ears, drop: () => discard(head) };
}
export type Radio = ReturnType<typeof radio>;
/** 線の付いた物の、塗りの形だけを取り出す */
export const shapes = (root: Group) => { const all: Mesh[] = []; root.traverse(one => { if (one instanceof Mesh) all.push(one); }); return all; };
