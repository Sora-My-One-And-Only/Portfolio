import { BoxGeometry, BufferAttribute, type BufferGeometry, CylinderGeometry, ExtrudeGeometry, Group, IcosahedronGeometry, LatheGeometry, Shape, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { LANES } from '../../arc/deck';
import { clay } from '../clay';
import { part, weld } from '../forge';
import { dice } from '../maths';
import { gel, solid } from './tone';

const deep = Math.PI / 2, [GOLD, INK, CREAM, STEEL] = ['#e0a93c', '#1a1022', '#f3ead6', '#9aa7ba'];
/** 角の丸い板。前は +z */
export function slab(w: number, h: number, d: number, r = 0.05, edge = 0.014) {
  const s = new Shape(), [x, y] = [w / 2 - edge, h / 2 - edge], k = Math.max(0.001, r - edge); s.moveTo(-x + k, -y); s.lineTo(x - k, -y); s.quadraticCurveTo(x, -y, x, -y + k); s.lineTo(x, y - k); s.quadraticCurveTo(x, y, x - k, y); s.lineTo(-x + k, y); s.quadraticCurveTo(-x, y, -x, y - k); s.lineTo(-x, -y + k); s.quadraticCurveTo(-x, -y, -x + k, -y);
  return new ExtrudeGeometry(s, { depth: d - edge * 2, bevelEnabled: true, bevelSize: edge, bevelThickness: edge, bevelSegments: 2, curveSegments: 5 }).translate(0, 0, -d / 2 + edge);
}
const star = (r: number, n: number, dip: number, d: number) => { const s = new Shape(); for (let i = 0; i <= n * 2; i++) { const a = i / n * Math.PI + deep, k = i % 2 ? r * dip : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } return new ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); };
const disc = (r: number, d: number, n = 40) => new CylinderGeometry(r, r, d, n).rotateX(deep);

/** 粘土の形も、ほかの部品と 1 つにまとめられるように、頂点の持ち方をそろえる */
const loose = (shape: BufferGeometry) => { const one = shape.toNonIndexed(); one.setAttribute('uv', new BufferAttribute(new Float32Array(one.getAttribute('position').count * 2), 2)); shape.dispose(); return one; };

/** 背包の中身。どれも、縦か横の長いほうが 1 に収まる大きさで、正面を向いている */
export async function finds(rest: () => Promise<void>) {
  const skin = gel({ chapter: 2 }), gloss = gel({ chapter: 2, rough: 0.30 }), lit = gel({ chapter: 2, lamp: true });
  const made = (matt: BufferGeometry[], shiny: BufferGeometry[] = [], glow: BufferGeometry[] = [], lean: [number, number, number] = [0, 0, 0]) => { const inner = new Group(), one = new Group(); if (matt.length) inner.add(solid(weld(matt), skin)); if (shiny.length) inner.add(solid(weld(shiny), gloss)); if (glow.length) inner.add(solid(weld(glow), lit)); inner.rotation.set(...lean); one.add(inner); return one; };
  // 魔法の本
  const book = made([part(slab(0.70, 0.94, 0.030, 0.05), '#33459f', { at: [0, 0, 0.090] }), part(slab(0.70, 0.94, 0.030, 0.05), '#33459f', { at: [0, 0, -0.090] }), part(slab(0.64, 0.88, 0.150, 0.02), CREAM, { at: [0.012, 0, 0] }), part(slab(0.085, 0.94, 0.205, 0.035), '#263680', { at: [-0.330, 0, 0] }), part(new BoxGeometry(0.050, 0.16, 0.010), LANES[3], { at: [0.12, -0.52, 0.02] })],
    [...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, y]) => part(star(0.105, 4, 0.52, 0.016), GOLD, { at: [x * 0.285 + 0.01, y * 0.405, 0.106] })), part(new TorusGeometry(0.200, 0.016, 10, 48), GOLD, { at: [0.015, 0.02, 0.112] }), part(star(0.185, 8, 0.46, 0.014), GOLD, { at: [0.015, 0.02, 0.106] })], [part(new SphereGeometry(0.058, 20, 14), LANES[0], { at: [0.015, 0.02, 0.125], size: [1, 1, 0.6] })], [-0.10, 0.30, 0.10]);
  // 割れた盾と剣
  const crack = [[0.02, 0.36, 0.16, 0.3], [0.07, 0.22, 0.17, -0.55], [0.01, 0.09, 0.18, 0.62], [0.085, -0.035, 0.15, -0.35], [0.16, 0.15, 0.15, -1.1]];
  const shield = made([part(disc(0.44, 0.060), '#5f7089'), ...crack.map(([x, y, l, a]) => part(new BoxGeometry(0.018, l, 0.020), INK, { at: [x, y, 0.036], turn: [0, 0, a] }))], [part(new TorusGeometry(0.425, 0.036, 10, 60), GOLD), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => part(new SphereGeometry(0.022, 10, 8), CREAM, { at: [Math.cos(i * deep / 2) * 0.350, Math.sin(i * deep / 2) * 0.350, 0.034] })), part(new SphereGeometry(0.135, 26, 18), STEEL, { at: [0, 0, 0.012], size: [1, 1, 0.75] }), part(star(0.090, 4, 0.30, 0.02), GOLD, { at: [0, 0, 0.106] }),
    part(slab(0.105, 1.02, 0.030, 0.03), '#cfd8e2', { at: [0, 0.14, -0.085], turn: [0, 0, -0.98] }), part(slab(0.34, 0.062, 0.06, 0.025), GOLD, { at: [-0.335, -0.205, -0.085], turn: [0, 0, -0.98] }), part(new CylinderGeometry(0.027, 0.027, 0.20, 12), '#6b2c22', { at: [-0.430, -0.268, -0.085], turn: [0, 0, -0.98] }), part(new SphereGeometry(0.046, 14, 10), GOLD, { at: [-0.525, -0.332, -0.085] })], [], [-0.10, -0.26, 0]);
  // 占い札とサイコロ
  const die = new IcosahedronGeometry(0.27, 0), edges = [part(die, '#5a2a9c', { at: [0.13, -0.25, 0.20], turn: [0.3, 0.5, 0.2] })];
  const cards = made([part(slab(0.56, 0.90, 0.020, 0.045), '#7a2147', { at: [-0.10, 0.02, -0.03], turn: [0, 0, 0.24] }), part(slab(0.56, 0.90, 0.020, 0.045), CREAM, { at: [0.02, 0.04, 0], turn: [0, 0, -0.06] }), part(slab(0.485, 0.825, 0.012, 0.03), '#2a1a52', { at: [0.02, 0.04, 0.008], turn: [0, 0, -0.06] })], [part(star(0.19, 12, 0.60, 0.010), GOLD, { at: [0.030, 0.195, 0.016] }), part(disc(0.090, 0.03), '#ffcf5e', { at: [0.030, 0.195, 0.022] }), ...edges], [], [-0.12, 0.24, 0]);
  // 積み木（関卡の白箱）
  const box = (w: number, h: number, d: number, c: string, at: [number, number, number]) => part(slab(w, h, d, 0.018, 0.010), c, { at });
  const ramp = new Shape(); ramp.moveTo(-0.13, 0); ramp.lineTo(0.13, 0); ramp.lineTo(0.13, 0.22); ramp.closePath();
  const blocks = made([box(1.10, 0.040, 0.72, CREAM, [0, -0.02, 0]), ...[0, 1, 2].map(i => box(0.13, 0.12 * (i + 1), 0.26, '#8fdcf0', [-0.40 + i * 0.13, 0.06 * (i + 1), -0.16])), box(0.26, 0.36, 0.26, '#f9cf05', [0.02, 0.18, -0.16]), box(0.24, 0.20, 0.24, '#f0582f', [0.36, 0.10, 0.16]), part(new ExtrudeGeometry(ramp, { depth: 0.24, bevelEnabled: false }), '#27cf78', { at: [0.02, 0, 0.05] }), part(new CylinderGeometry(0.085, 0.085, 0.44, 24), '#b892ea', { at: [0.39, 0.22, -0.18] }), part(new SphereGeometry(0.085, 18, 14), LANES[3], { at: [-0.32, 0.085, 0.20] })], [], [], [0.62, -0.62, 0]);
  // 粒の入ったびん
  const dots = Array.from({ length: 58 }, (_, i) => { const k = i / 58, a = i * 2.4, wide = k < 0.45 ? 0.17 * Math.sqrt(dice(i, 3)) : 0.10 + 0.26 * (k - 0.45), y = -0.36 + k * 0.98; return part(new SphereGeometry(1, 10, 8), [...LANES, '#ff9ed6'][i % 5], { at: [Math.cos(a) * wide, y, Math.sin(a) * wide * 0.7], turn: [0, 0, a], size: [0.030 + 0.022 * dice(i, 1), 0.020 + 0.012 * dice(i, 2), 0.020] }); });
  const jar = made([part(new CylinderGeometry(0.262, 0.262, 0.20, 36, 1, true), CREAM, { at: [0, -0.24, 0] }), ...LANES.map((lane, i) => part(new CylinderGeometry(0.265, 0.265, 0.022, 36, 1, true), lane, { at: [0, -0.285 + i * 0.030, 0] }))], [part(new LatheGeometry([[0, -0.46], [0.24, -0.46], [0.262, -0.42], [0.262, -0.02], [0.235, 0.05], [0.235, 0.09], [0.258, 0.09], [0.258, 0.055]].map(([x, y]) => new Vector2(x, y)), 40), '#6fa8c0')], dots, [0.10, 0, 0.06]);
  // ゴムのアヒル
  const duckling = loose(await clay([{ a: [0, -0.18, 0], r: 0.36, size: [1.08, 0.72, 0.86], color: '#ffcb1f' }, { a: [-0.30, -0.02, 0], r: 0.12, size: [1.2, 0.8, 0.8], color: '#ffcb1f', k: 0.10 }, { a: [0.14, 0.20, 0], r: 0.225, color: '#ffcb1f', k: 0.06 }, { a: [-0.02, -0.14, 0.30], r: 0.17, size: [1.25, 0.72, 0.34], color: '#f7b80a', k: 0.03 }, { a: [0.355, 0.165, 0.02], r: 0.095, size: [1.15, 0.42, 1.15], color: '#ff6a1c', k: 0.012 }], 0.022, rest));
  const duck = made([], [duckling, ...[-1, 1].map(s => part(new SphereGeometry(0.030, 12, 10), INK, { at: [0.24, 0.265, s * 0.165] }))], [part(new SphereGeometry(0.010, 8, 6), '#ffffff', { at: [0.252, 0.280, 0.188] })], [0.10, -0.52, 0]);
  // 小さな拾いもの
  const cog = new Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = i % 4 < 2 ? 0.46 : 0.36; cog[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const hole = new Shape(); hole.absarc(0, 0, 0.15, 0, Math.PI * 2); cog.holes.push(hole);
  const lemon = loose(await clay([{ a: [0, 0, 0], r: 0.30, size: [1.22, 0.94, 0.94], color: '#ffd92b' }, { a: [0.36, 0, 0], r: 0.075, color: '#ffd92b', k: 0.08 }, { a: [-0.35, 0.10, 0.02], r: 0.17, size: [1, 0.42, 0.16], turn: [0, 0, 0.7], color: '#3f9b47', k: 0.01 }], 0.024, rest));
  const cell = made([part(new CylinderGeometry(0.17, 0.17, 0.80, 28), '#3a2b4a')], [part(new CylinderGeometry(0.185, 0.185, 0.10, 28), STEEL, { at: [0, 0.40, 0] }), part(new CylinderGeometry(0.185, 0.185, 0.10, 28), STEEL, { at: [0, -0.40, 0] }), part(new CylinderGeometry(0.07, 0.07, 0.06, 18), GOLD, { at: [0, 0.47, 0] })], [part(new CylinderGeometry(0.176, 0.176, 0.18, 28), LANES[0], { at: [0, 0.02, 0] })], [0.35, 0, 0.18]);
  const gear = made([], [part(new ExtrudeGeometry(cog, { depth: 0.12, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 1 }), '#c9763a', { at: [0, 0, -0.06] })], [], [-0.32, 0.36, 0.2]), fruit = made([], [lemon], [], [0.2, 0.3, -0.35]);
  const tape = made([part(slab(0.98, 0.62, 0.10, 0.05), '#f0e4cc'), part(slab(0.80, 0.27, 0.112, 0.03), '#2a1a3a', { at: [0, 0.02, 0] }), ...LANES.map((lane, i) => part(new BoxGeometry(0.80, 0.022, 0.012), lane, { at: [0, 0.262 - i * 0.026, 0.050] })), ...[-1, 1].flatMap(s => [part(disc(0.078, 0.02), CREAM, { at: [s * 0.215, 0.02, 0.056] }), part(star(0.040, 6, 0.55, 0.012), INK, { at: [s * 0.215, 0.02, 0.064] })])], [], [], [-0.24, 0.32, -0.08]);
  return { book, shield, cards, blocks, jar, duck, cell, gear, lemon: fruit, tape };
}
export type Finds = Awaited<ReturnType<typeof finds>>;
