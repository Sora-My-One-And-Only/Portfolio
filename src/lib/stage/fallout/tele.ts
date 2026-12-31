import { CatmullRomCurve3, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Mesh, Path, PlaneGeometry, Shape, SphereGeometry, TubeGeometry, Vector3, type Vector3Tuple } from 'three';
import { mix } from '../maths';
import { bit, lathe, slab, taper } from '../parts';
import { KIND } from '../weave';
import { tubeLook } from './face';
import type { Kit } from './kit';

const [MINT, CREAM, CHROME, BLACK, RED, GOLD, WOOD] = ['#4fae96', '#efe2c0', '#dfe5e4', '#171615', '#c23a26', '#dc9a2c', '#8a5a34'], STEEL = 0.92 + KIND.steel;
/** 角の丸い四角の道すじ */
export function rounded<T extends Path>(path: T, w: number, h: number, r: number, y = 0): T { const [x, t] = [w / 2, h / 2]; path.moveTo(-x + r, y - t); path.lineTo(x - r, y - t); path.quadraticCurveTo(x, y - t, x, y - t + r); path.lineTo(x, y + t - r); path.quadraticCurveTo(x, y + t, x - r, y + t); path.lineTo(-x + r, y + t); path.quadraticCurveTo(-x, y + t, -x, y + t - r); path.lineTo(-x, y - t + r); path.quadraticCurveTo(-x, y - t, -x + r, y - t); return path; }
/** 角の丸い四角の、めっきの縁 */
const rim = (w: number, h: number, r: number, y: number, z: number, thick: number) => new TubeGeometry(new CatmullRomCurve3(rounded(new Path(), w, h, r, y).getSpacedPoints(120).slice(0, -1).map(p => new Vector3(p.x, p.y, z)), true), 150, thick, 10, true);
/** 蛇腹の輪が続く、曲がるめっきの管（耳・腕） */
export const hose = (points: Vector3Tuple[], r: number, rings: number, rows = 70) => bit(taper(points, t => r * (1 + 0.13 * Math.sin(t * rings * Math.PI * 2)), rows, 12), CHROME, {}, 0.84, STEEL);
/** びんの王冠と、ひだの付いた蝶ねくたい。真ん中が原点、前は +z */
export function bow(s: number) {
  const wing = (side: number) => { const one = new SphereGeometry(1, 26, 18), p = one.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], k = (x + 1) / 2; p.setXYZ(i, side * (0.05 + k * 0.25) * s, y * mix(0.055, 0.145, k ** 0.8) * s * (1 + 0.05 * Math.sin(k * 5)), (z * 0.045 + 0.016 * Math.sin(y * 15) * k * Math.sign(z)) * s); } one.computeVertexNormals(); return bit(one, RED, {}, 0.72, 0.62); };
  const cap = lathe(([[0, 0.060], [0.062, 0.058], [0.078, 0.048], [0.090, 0.018], [0.094, 0]] as [number, number][]).map(([r, y]) => [r * s, y * s] as [number, number]).reverse(), 42), p = cap.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], r = Math.hypot(x, z), a = Math.atan2(z, x), k = 1 + 0.075 * Math.cos(a * 21) * (y < 0.03 * s ? 1 : 0); if (r > 0.05 * s) p.setXYZ(i, x * k, y, z * k); } cap.computeVertexNormals();
  const star = new Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = (i % 2 ? 0.019 : 0.046) * s; if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r); else star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  return { wings: [wing(-1), wing(1)], cap: bit(cap.rotateX(Math.PI / 2), '#f1ece0', { at: [0, 0, 0.03 * s] }, 0.74, 0.3), star: bit(new ExtrudeGeometry(star, { depth: 0.006 * s, bevelEnabled: false }), RED, { at: [0, 0, 0.089 * s] }, 0.5) };
}

/** 薄荷色のほうろうのテレビ（標志のテレビと同じ形）。真ん中が原点、前は +z。tube は、画面の幅と高さ、lift は、その真ん中の高さ */
export function tele(kit: Kit, { wide, high, deep, tube: [tw, th], lift, big = false, old = 0.5 }: { wide: number; high: number; deep: number; tube: [number, number]; lift: number; big?: boolean; old?: number }) {
  const all = kit.both(), r = high * 0.17, s = high, front = deep / 2, mask = rounded(new Shape(), wide * 0.955, high * 0.945, r * 0.9); mask.holes.push(rounded(new Path(), tw, th, th * 0.17, lift)); const low = -high / 2 + high * 0.125;
  all.add('enamel', bit(slab(wide, high, deep, r), MINT, {}, 0.80, old), bit(new ExtrudeGeometry(mask, { depth: 0.012 * s, bevelEnabled: true, bevelThickness: 0.014 * s, bevelSize: 0.010 * s, bevelSegments: 3, curveSegments: 14 }), MINT, { at: [0, 0, front - 0.004 * s] }, 0.80, old), bit(slab(wide * 0.90, high * 0.155, 0.040 * s, 0.02 * s), CREAM, { at: [0, low, front + 0.012 * s] }, 0.74, old * 0.8));
  all.add('shine', bit(rim(tw + 0.030 * s, th + 0.030 * s, th * 0.19, lift, front + 0.028 * s, 0.019 * s), CHROME, {}, 0.88, STEEL), bit(rim(tw + 0.120 * s, th + 0.120 * s, th * 0.24, lift, front + 0.022 * s, 0.010 * s), CHROME, {}, 0.88, STEEL), bit(slab(wide * 0.90, 0.014 * s, 0.030 * s, 0.005 * s), CHROME, { at: [0, low + high * 0.085, front + 0.022 * s] }, 0.88, STEEL));
  all.add('plain', bit(slab(tw + 0.02 * s, th + 0.02 * s, 0.02 * s, 0.006 * s), BLACK, { at: [0, lift, front - 0.020 * s] }, 0.2));
  // つまみ 2 つと、音の出る細い口
  for (const x of [-1, 1]) { const at: Vector3Tuple = [x * wide * 0.365, low, front + 0.030 * s]; all.add('shine', bit(lathe(([[0.070, 0], [0.072, 0.012], [0.060, 0.022], [0.050, 0.022]] as [number, number][]).map(([a, b]) => [a * s, b * s] as [number, number]), 34).rotateX(Math.PI / 2), CHROME, { at }, 0.88, STEEL)); all.add('plain', bit(lathe(([[0.052, 0], [0.050, 0.050], [0.042, 0.056], [0, 0.057]] as [number, number][]).map(([a, b]) => [a * s, b * s] as [number, number]), 30).rotateX(Math.PI / 2), BLACK, { at }, 0.62), bit(slab(0.008 * s, 0.040 * s, 0.006 * s, 0.002 * s), CREAM, { at: [at[0] + 0.012 * s * x, at[1] + 0.018 * s, at[2] + 0.057 * s], turn: [0, 0, -x * 0.6] }, 0.4)); }
  if (big) for (let i = 0; i < 4; i++) all.add('plain', bit(slab(wide * 0.40, 0.010 * s, 0.012 * s, 0.003 * s), '#5a4a38', { at: [0, low + (i - 1.5) * 0.026 * s, front + 0.034 * s] }, 0.2));
  // 耳の形の、輪になった受信線
  const top = high / 2, ear = (side: number): Vector3Tuple[] => side < 0 ? [[-0.05, 0, 0], [-0.13, 0.17, 0], [-0.27, 0.40, 0], [-0.42, 0.52, 0], [-0.50, 0.42, 0], [-0.41, 0.27, 0], [-0.22, 0.12, 0], [-0.08, 0.0, 0]] : [[0.05, 0, 0], [0.12, 0.20, 0], [0.24, 0.46, 0], [0.43, 0.55, 0], [0.57, 0.36, 0], [0.58, 0.14, 0], [0.48, 0.17, 0], [0.36, 0.28, 0], [0.18, 0.14, 0], [0.09, 0, 0]];
  all.add('shine', ...[-1, 1].map(side => hose(ear(side).map(([x, y, z]) => [x * s, top + y * s * 0.86, z * s] as Vector3Tuple), 0.020 * s, 5, 90))); all.add('plain', bit(new SphereGeometry(0.115 * s, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), BLACK, { at: [0, top - 0.012 * s, 0], size: [1.1, 0.62, 0.9] }, 0.6));
  if (big) { all.add('planks', ...[-1, 1].flatMap(x => [-1, 1].map(z => bit(new CylinderGeometry(0.034, 0.016, 0.46, 14), WOOD, { at: [x * wide * 0.38, -high / 2 - 0.20, z * deep * 0.30], turn: [z * -0.16, 0, x * 0.18] }, 0.3 + x * 0.1)))); all.add('shine', ...[-1, 1].flatMap(x => [-1, 1].map(z => bit(new CylinderGeometry(0.019, 0.017, 0.055, 12), GOLD, { at: [x * (wide * 0.38 + 0.038), -high / 2 - 0.405, z * (deep * 0.30 + 0.034)], turn: [z * -0.16, 0, x * 0.18] }, 0.8, STEEL)))); }
  const out = all.done(), look = tubeLook(tw / th), pane = new PlaneGeometry(tw / th, 1, 24, 16), p = pane.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [u, v] = [p.getX(i) / (tw / th) * 2, p.getY(i) * 2]; p.setZ(i, 0.045 * (1 - u * u) * (1 - v * v)); } pane.computeVertexNormals(); pane.setAttribute('color', bit(pane.clone(), '#ffffff').getAttribute('color')); for (let i = 0; i < p.count; i++) pane.getAttribute('uv').setXY(i, 0.9, 0);
  for (const [home, one] of [[out.ad, look.ad], [out.now, look.now]] as const) { const glass = new Mesh(pane, one); glass.position.set(0, lift, front - 0.006 * s); glass.scale.set(th, th, 1); home.add(glass); }
  return { ...out, face: look.own, drop() { pane.dispose(); look.now.dispose(); look.ad.dispose(); } };
}
/** 放射に尖った飾り（時計・看板・標志のうしろ） */
export const spikes = (many: number, r: number, thick: number, tint: (i: number) => string, at: Vector3Tuple, balls = true) => Array.from({ length: many }, (_, i) => { const a = i / many * Math.PI * 2, long = r * (i % 2 ? 0.72 : 1); return [bit(new ConeGeometry(thick, long, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.45).translate(0, long / 2, 0), tint(i), { at, turn: [0, 0, -a] }, 0.72, 0.4), ...(balls && i % 2 === 0 ? [bit(new SphereGeometry(thick * 0.72, 14, 10), CREAM, { at: [at[0] + Math.sin(a) * long, at[1] + Math.cos(a) * long, at[2]] }, 0.7, 0.2)] : [])]; }).flat();
