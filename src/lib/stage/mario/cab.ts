import { type BufferGeometry, Group, type Vector3Tuple } from 'three';
import { mix } from '../maths';
import { shadowed } from '../doll';
import { fuse, lathe, loft, slab, taper } from '../parts';
import { KIND } from '../weave';
import { eyes } from './eyes';
import { piece, ring, TAU } from './kit';
import type { Dressed } from './looks';

const YELLOW = '#ef9400', CREAM = '#f1e4c8', RUBBER = '#141519', CHROME = '#dfe3e6';
/** おもちゃのように寸の詰まった、黄色い車。前は +z、車輪の下が y = 0。目は、前の灯りに出る */
export function cab(looks: Dressed) {
  const all = new Group(), shell: BufferGeometry[] = [], bright: BufferGeometry[] = [], rest: BufferGeometry[] = [], wheels: Group[] = [];
  // 車体：前の鼻先は低く、後ろは丸い。metal の 1 は、市松の帯と扉の筋を描く印
  shell.push(piece(loft(48, 48, (t, a) => {
    const u = 2 * t - 1, z = u * 1.22, k = Math.max(0, 1 - Math.abs(u) ** 7) ** 0.42, [c, s] = ring(a, 3.4), top = z > 0.35 ? mix(0.80, 0.70, (z - 0.35) / 0.87) : z < -0.6 ? mix(0.80, 0.74, (-0.6 - z) / 0.62) : 0.80, low = 0.20, w = 0.60 - 0.05 * u * u;
    return [c * w * k, (top + low) / 2 + s * (top - low) / 2 * k, z];
  }).rotateY(0), YELLOW, {}, 0.72, 1));
  // 前後の泥よけ：車輪を包む、丸いふくらみ
  for (const x of [-1, 1]) for (const z of [-0.74, 0.74]) shell.push(piece(loft(26, 20, (t, a) => { const w = mix(-0.22, Math.PI + 0.22, t), r = 0.315, k = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.35, [c, s] = [Math.cos(a * TAU), Math.sin(a * TAU)], o = r + c * 0.062 * k; return [x * (0.525 + s * 0.135 * k), 0.27 + Math.sin(w) * o, z + Math.cos(w) * o * x * -1]; }), YELLOW, {}, 0.72, 0));
  // 屋根と、窓の柱
  const deck = (y: number, grow = 0) => { const k = (y - 0.76) / 0.44; return { l: mix(0.66, 0.47, k) + grow, w: mix(0.55, 0.42, k) + grow, z: mix(-0.10, -0.16, k) }; };
  const pane = piece(loft(12, 44, (t, a) => { const y = mix(0.74, 1.20, t), { l, w, z } = deck(y), [c, s] = ring(a, 4.2); return [c * w, y, z - s * l]; }), '#0d2a33', {}, 0.95, 0);
  shell.push(piece(loft(16, 44, (t, a) => { const u = Math.sin(t * Math.PI), y = 1.20 - 0.045 * Math.cos(t * Math.PI) - 0.01, { l, w, z } = deck(1.18, 0.035), [c, s] = ring(a, 3.8), k = u ** 0.34; return [c * w * k, y + (t > 0.5 ? 0.045 * (1 - k * k) : 0), z - s * l * k]; }), YELLOW, {}, 0.72, 0));
  for (const x of [-1, 1]) for (const [z, thick] of [[1, 0.034], [-1, 0.040], [0.06, 0.028]] as const) { const [low, top] = [deck(0.76, 0.006), deck(1.20, 0.004)], at = (d: ReturnType<typeof deck>, y: number): Vector3Tuple => { const side = Math.abs(z) > 0.5 ? 0.86 : 1; return [x * d.w * side, y, d.z + z * d.l * (Math.abs(z) > 0.5 ? 0.88 : 1)]; }; shell.push(piece(taper([at(low, 0.74), at(deck(0.98, 0.008), 0.98), at(top, 1.19)], () => thick, 10, 10), YELLOW, {}, 0.72, 0)); }
  // めっき：前の格子・前後の棒・窓の縁・取っ手
  bright.push(piece(loft(18, 40, (t, a) => { const w = t * Math.PI, [c, s] = ring(a, 2.8), k = Math.sin(w) ** 0.5; return [c * 0.27 * k, 0.45 + s * 0.115 * k, 1.20 - Math.cos(w) * 0.05]; }), CHROME, {}, 0.9, 1));
  for (let i = -5; i <= 5; i++) rest.push(piece(slab(0.013, 0.16 * Math.sqrt(1 - (i / 6.2) ** 2), 0.02, 0.004), '#1a1c20', { at: [i * 0.040, 0.45, 1.250] }, 0.4, 0));
  for (const z of [1, -1]) {
    bright.push(piece(taper([[-0.64, 0.25, z * 1.02], [-0.50, 0.25, z * 1.26], [0, 0.25, z * 1.36], [0.50, 0.25, z * 1.26], [0.64, 0.25, z * 1.02]], t => 0.052 * Math.min(1, Math.sin(Math.PI * Math.min(0.995, Math.max(0.005, t))) * 7) ** 0.5, 40, 14), CHROME, {}, 0.9, 1));
    for (const x of [-0.27, 0.27]) bright.push(piece(loft(10, 14, (t, a) => { const r = 0.045 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 4)); return [x + Math.cos(a * TAU) * r, 0.14 + 0.24 * t, z * 1.37 - Math.sin(a * TAU) * r]; }), CHROME, {}, 0.9, 1));
  }
  for (const x of [-1, 1]) { bright.push(piece(taper([[x * 0.60, 0.70, 0.36], [x * 0.607, 0.70, -0.1], [x * 0.60, 0.70, -0.56]], () => 0.010, 14, 8), CHROME, {}, 0.9, 1)); for (const z of [0.16, -0.32]) bright.push(piece(slab(0.022, 0.024, 0.11, 0.009), CHROME, { at: [x * 0.612, 0.655, z] }, 0.9, 1)); }
  // 灯り：前は、めっきの輪と白い硝子。目は、この手前へ出る
  const lamp = (x: number, y: number, z: number, r: number, hex: string, back = 1) => { const turn: Vector3Tuple = [back * Math.PI / 2, 0, 0]; bright.push(piece(lathe([[0, -0.10], [r * 1.10, -0.10], [r * 1.22, 0.0], [r * 1.18, 0.035], [r, 0.045], [r * 0.96, 0.02]], 32), CHROME, { at: [x, y, z], turn }, 0.9, 1)); rest.push(piece(lathe([[r, 0.015], [r * 0.9, 0.034], [r * 0.5, 0.050], [0, 0.056]], 28), hex, { at: [x, y, z], turn }, 0.85, 0)); };
  for (const x of [-0.40, 0.40]) { lamp(x, 0.64, 1.13, 0.135, CREAM); lamp(x, 0.56, -1.14, 0.062, '#c9150c', -1); }
  // 車輪：白い輪のある、丸いタイヤ
  const parts = (x: number) => { const one = new Group(), tyre = shadowed(fuse([piece(lathe([[0.13, -0.095], [0.225, -0.095], [0.252, -0.055], [0.252, 0.055], [0.225, 0.095], [0.13, 0.095]], 40), RUBBER, {}, 0.18, 0), ...[-1, 1].map(s => piece(lathe(s > 0 ? [[0.205, 0.0965], [0.190, 0.103], [0.150, 0.103], [0.135, 0.097]] : [[0.135, -0.097], [0.150, -0.103], [0.190, -0.103], [0.205, -0.0965]], 40), CREAM, {}, 0.25, 0)), piece(lathe([[0, -0.08], [0.135, -0.08], [0.135, 0.08], [0, 0.08]], 32), YELLOW, {}, 0.6, 0)]), looks.bead), cap = shadowed(fuse([-1, 1].map(s => piece(lathe(s > 0 ? [[0.092, 0.080], [0.092, 0.100], [0.060, 0.122], [0, 0.130]] : [[0, -0.130], [0.060, -0.122], [0.092, -0.100], [0.092, -0.080]], 32), CHROME, {}, 0.9, 1))), looks.chrome); one.add(tyre, cap); one.rotation.z = Math.PI / 2; const hub = new Group(); hub.add(one); hub.position.x = x; return hub; };
  for (const x of [-0.545, 0.545]) for (const z of [-0.74, 0.74]) { const one = parts(x); one.position.set(x, 0.252, z); wheels.push(one); all.add(one); }
  // 床下の暗がり
  rest.push(piece(slab(0.96, 0.16, 2.1, 0.04), '#0b0b0e', { at: [0, 0.22, 0] }, 0.1, 0));
  const body = new Group(), look = eyes(looks, 0.130); look.all.position.set(0, 0.64, 1.180); body.add(shadowed(fuse(shell), looks.cab), shadowed(pane, looks.glass), shadowed(fuse(bright), looks.chrome), shadowed(fuse(rest), looks.bead), look.all); all.add(body); look.place(0.40);
  return { all, body, wheels, look, /** 帽子の載る所（車の中の座標） */ seat: { at: [0, 1.225, -0.14] as Vector3Tuple, lean: -0.12 }, kind: KIND.plain };
}
