import { type BufferGeometry, Group, type Vector3Tuple } from 'three';
import { mix } from '../maths';
import { shadowed } from '../doll';
import { fuse, lathe, loft, slab, taper } from '../parts';
import { KIND } from '../weave';
import { eyes } from './eyes';
import { piece, ring, TAU } from './kit';
import type { Dressed } from './looks';

const BLUE = '#0b4c8f', DEEP = '#083560', RED = '#b8160e', CREAM = '#f0e4cb', BRASS = '#b5792a', [W, D, TOP] = [0.98, 0.84, 1.62];
/** 街角の郵便受け：丸い屋根の、青いほうろうの箱。手前へ倒れる口が、そのまま口になる。足の下が y = 0、前は +z */
export function post(looks: Dressed) {
  const all = new Group(), body = new Group(), mouth = new Group(), shell: BufferGeometry[] = [], metal: BufferGeometry[] = [], dark: BufferGeometry[] = [];
  // 胴と、かまぼこ形の屋根（横から見て丸い）
  shell.push(piece(loft(40, 64, (t, a) => {
    const [c, s] = ring(a, 9), y = mix(0.24, TOP, t), round = Math.max(0, (y - 1.18) / (TOP - 1.18)), deep = D / 2 * Math.sqrt(Math.max(0, 1 - round ** 2.3)), end = Math.min(1, t * 22) ** 0.5; return [c * (W / 2 - 0.03 * (1 - end)), y, s * Math.max(0.0005, deep - 0.03 * (1 - end))];
  }), BLUE, {}, 0.62, 0));
  for (const y of [0.285, 1.165]) shell.push(piece(loft(8, 64, (t, a) => { const w = t * TAU, [c, s] = ring(a, 9), o = 0.018 + Math.cos(w) * 0.018; return [c * (W / 2 + o), y + Math.sin(w) * 0.026, s * (D / 2 + o)]; }), DEEP, {}, 0.6, 0));
  // 四つ足
  for (const x of [-1, 1]) for (const z of [-1, 1]) { shell.push(piece(taper([[x * 0.40, 0.30, z * 0.33], [x * 0.415, 0.16, z * 0.345], [x * 0.43, 0.045, z * 0.36]], () => 0.052, 8, 12), DEEP, {}, 0.6, 0), piece(lathe([[0, 0], [0.092, 0], [0.092, 0.022], [0.060, 0.050], [0, 0.056]], 20), DEEP, { at: [x * 0.43, 0, z * 0.36] }, 0.6, 0)); for (const dx of [-0.045, 0.045]) metal.push(piece(lathe([[0, 0], [0.012, 0], [0.012, 0.008], [0, 0.012]], 8), BRASS, { at: [x * 0.43 + dx, 0.03, z * 0.36 + 0.055] }, 0.6, KIND.steel)); }
  // 口の奥の暗がりと、手前へ倒れる板。板の上の縁が、上くちびる
  dark.push(piece(slab(0.70, 0.235, 0.06, 0.03), '#07080c', { at: [0, 0.965, D / 2 - 0.018] }, 0.05, 0));
  shell.push(piece(taper([[-0.40, 0.84, D / 2 + 0.01], [-0.40, 1.095, D / 2 + 0.01], [0.40, 1.095, D / 2 + 0.01], [0.40, 0.84, D / 2 + 0.01]], () => 0.026, 40, 10), BLUE, {}, 0.62, 0));
  const flap = piece(loft(14, 40, (t, a) => { const w = t * Math.PI, k = Math.sin(w) ** 0.32, [c, s] = ring(a, 6); return [c * 0.352 * k, 0.118 + s * 0.118 * k, 0.018 - Math.cos(w) * 0.026]; }), BLUE, {}, 0.62, 0), grip = piece(taper([[-0.17, 0.165, 0.05], [-0.15, 0.165, 0.105], [0, 0.160, 0.122], [0.15, 0.165, 0.105], [0.17, 0.165, 0.05]], () => 0.018, 26, 10), BRASS, {}, 0.65, KIND.steel), tongue = piece(slab(0.60, 0.17, 0.012, 0.005), RED, { at: [0, 0.112, -0.012] }, 0.35, 0);
  mouth.add(shadowed(fuse([flap, tongue]), looks.paint), shadowed(fuse([grip]), looks.kit)); mouth.position.set(0, 0.845, D / 2 + 0.018);
  // 正面の札：クリーム色のほうろうに、封筒の絵
  const plate = [piece(slab(0.50, 0.36, 0.020, 0.012), CREAM, { at: [0, 0.545, D / 2 + 0.006] }, 0.55, 0), piece(slab(0.335, 0.220, 0.016, 0.006), RED, { at: [0, 0.545, D / 2 + 0.012] }, 0.4, 0)];
  for (const s of [-1, 1]) plate.push(piece(taper([[s * 0.155, 0.640, D / 2 + 0.021], [0, 0.530, D / 2 + 0.021]], () => 0.0075, 6, 6), CREAM, {}, 0.3, 0));
  for (const [x, y] of [[-0.215, 0.39], [0.215, 0.39], [-0.215, 0.70], [0.215, 0.70]]) metal.push(piece(lathe([[0, 0], [0.015, 0], [0.013, 0.008], [0, 0.012]], 12), BRASS, { at: [x, y, D / 2 + 0.014], turn: [Math.PI / 2, 0, 0] }, 0.6, KIND.steel));
  const look = eyes(looks, 0.108); look.all.position.set(0, 1.292, D / 2 * 0.955); look.all.rotation.x = -0.20; look.place(0.215);
  body.add(shadowed(fuse(shell), looks.paint), shadowed(fuse([...dark, ...plate]), looks.bead), shadowed(fuse(metal), looks.kit), mouth, look.all); all.add(body);
  return { all, body, look, seat: { at: [0, TOP - 0.035, -0.02] as Vector3Tuple, lean: -0.12 }, /** 口。0 で閉じ、1 で、いっぱいに開く */ speak(k: number) { mouth.rotation.x = k * 1.05; }, size: [W, TOP, D] as const };
}
