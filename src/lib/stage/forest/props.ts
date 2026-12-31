import { AdditiveBlending, type BufferGeometry, CanvasTexture, Color, Group, type Material, Mesh, MeshBasicMaterial, type Object3D, Sprite, SpriteMaterial, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { piece } from '../kirby/kit';
import { dice } from '../maths';
import { fuse, lathe, leaf, loft, slab, taper } from '../parts';
import { BARE, LIT, OLD, STONE } from './looks';
import { board, pole } from './wood';

/** 作った形を覚えておいて、まとめて捨てる */
export function shelf() {
  const kept: { dispose(): void }[] = [];
  return {
    keep<T extends { dispose(): void }>(one: T) { kept.push(one); return one; },
    /** 部品をまとめて、1 つの物として置く */
    put(home: Object3D, parts: BufferGeometry | BufferGeometry[], look: Material, at?: Vector3Tuple) { const shape = Array.isArray(parts) ? fuse(parts) : parts, one = shadowed(shape, look); kept.push(shape); if (at) one.position.set(...at); home.add(one); return one; },
    drop() { kept.forEach(one => one.dispose()); kept.length = 0; },
  };
}
export type Shelf = ReturnType<typeof shelf>;

/** 丸みのある石。r は大きさ */
export const stone = (seed: number, r: number, at: Vector3Tuple, squash = 0.72, tint = '#b9b6ad') => { const d = (k: number) => dice(seed, k, 1) * 6.283, fine = r > 0.3; return piece(loft(fine ? 26 : 10, fine ? 36 : 14, (t, a) => { const f = (t - 0.5) * Math.PI, u = a * Math.PI * 2, [x, y, z] = [Math.cos(f) * Math.cos(u), Math.sin(f), Math.cos(f) * Math.sin(u)], /* かどの丸い、いくつかの平らな面に切った石 */ flat = [0, 1, 2, 3, 4].reduce((m, i) => { const [p, q] = [d(i), (d(i + 7) / 6.283 - 0.35) * 1.3], k = x * Math.cos(p) * Math.cos(q) + y * Math.sin(q) + z * Math.sin(p) * Math.cos(q); return Math.min(m, k > 0.2 ? 0.86 / k : 9); }, 9), g = r * (0.94 - Math.log(Math.exp(-14 * Math.min(flat, 2)) + Math.exp(-14)) / -14 * -0.06 + (Math.min(1, flat) - 1) * 0.55); return [x * g, y * g * squash, z * g]; }), tint, { at }, 0.16, STONE); };
/** 木の柵 1 スパン：2 本の柱と、2 本の横木 */
export const fence = (long: number, x: number, z: number, turn = 0, hex = '#e9d9ba') => { const at = (a: number, y: number): Vector3Tuple => [x + Math.cos(turn) * a, y, z - Math.sin(turn) * a], flat = { turn: [0, turn, 0] as Vector3Tuple, gloss: 0.34 }; return [-0.5, 0.5].map(k => board(0.13, 0.86, 0.13, hex, at(k * long, 0.40), 'y', flat)).concat([0.30, 0.58].map(y => board(long + 0.10, 0.11, 0.07, hex, at(0, y), 'x', flat))); };
/** 手さげの灯り：枠と、光る玉。原点は、つり下げる輪 */
export const lantern = (at: Vector3Tuple, size = 1, hex = '#3f5c57') => { const k = size, p = (y: number): Vector3Tuple => [at[0], at[1] + y * k, at[2]]; return [
  piece(lathe([[0.001, 0], [0.030 * k, 0.004 * k], [0.030 * k, -0.02 * k], [0.095 * k, -0.075 * k], [0.110 * k, -0.095 * k], [0.001, -0.095 * k]], 18), hex, { at }, 0.55), piece(lathe([[0.001, 0], [0.098 * k, 0], [0.105 * k, 0.03 * k], [0.001, 0.03 * k]], 18), hex, { at: p(-0.33) }, 0.55),
  piece(lathe([[0.001, 0], [0.060 * k, 0.015 * k], [0.078 * k, 0.08 * k], [0.070 * k, 0.16 * k], [0.040 * k, 0.20 * k], [0.001, 0.205 * k]], 18), '#ffd58a', { at: p(-0.30) }, 0.42, LIT), ...[0, 1, 2, 3].map(i => piece(taper([[0, -0.31 * k, 0], [0, -0.08 * k, 0]], () => 0.007 * k, 3, 5), hex, { at: [at[0] + Math.sin(i * 1.571 + 0.785) * 0.094 * k, at[1], at[2] + Math.cos(i * 1.571 + 0.785) * 0.094 * k] }, 0.55))]; };
/** 道ばたの灯り：木の柱と、腕木からさがる灯り */
export const lamppost = (x: number, z: number, side = 1) => [pole(0.062, 2.05, '#a8754a', [x, -0.05, z]), board(0.62, 0.075, 0.075, '#a8754a', [x + side * 0.24, 1.90, z], 'x'), pole(0.022, 0.42, '#a8754a', [x + side * 0.30, 1.88, z], { turn: [0, 0, side * 2.36] }), ...lantern([x + side * 0.46, 1.86, z], 1.15), stone(5, 0.14, [x - 0.10, 0.02, z + 0.10]), stone(8, 0.11, [x + 0.12, 0.02, z + 0.06])];
/** 木箱 */
export const crate = (size: number, at: Vector3Tuple, turn = 0, hex = '#c89a63') => { const s = size, [c, n] = [Math.cos(turn), Math.sin(turn)], p = (x: number, y: number, z: number): Vector3Tuple => [at[0] + c * x + n * z, at[1] + y, at[2] - n * x + c * z], o = { turn: [0, turn, 0] as Vector3Tuple }; return [
  piece(slab(s * 0.92, s * 0.92, s * 0.92, 0.02), '#8f6a42', { at: p(0, s / 2, 0), turn: [0, turn, 0] }, 0.12, OLD.x), ...[0.14, 0.38, 0.62, 0.86].map(k => board(s, s * 0.20, 0.035, hex, p(0, s * k, s * 0.485), 'x', o)), ...[0.14, 0.38, 0.62, 0.86].map(k => board(0.035, s * 0.20, s * 0.96, hex, p(s * 0.485, s * k, 0), 'z', o)), ...[0.14, 0.38, 0.62, 0.86].map(k => board(0.035, s * 0.20, s * 0.96, hex, p(-s * 0.485, s * k, 0), 'z', o)),
  ...[-1, 1].map(k => board(s * 0.15, s * 1.0, 0.04, hex, p(k * s * 0.43, s / 2, s * 0.515), 'y', o)), ...[0.2, 0.5, 0.8].map(k => board(s, 0.035, s * 0.29, hex, p(0, s * 0.985, (k - 0.5) * s), 'x', o))]; };
/** 三角の旗をつないだ、ひも */
export function flags(from: Vector3Tuple, to: Vector3Tuple, drop: number, many: number, hues: string[], size = 0.24) {
  const at = (t: number): Vector3Tuple => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - drop * 4 * t * (1 - t), from[2] + (to[2] - from[2]) * t], long = Math.hypot(to[0] - from[0], to[2] - from[2]), [cx, cz] = [(to[0] - from[0]) / long, (to[2] - from[2]) / long];
  return [piece(taper([0, 0.25, 0.5, 0.75, 1].map(at), () => 0.011, 34, 6), '#efe2c4', {}, 0.1, 4), ...Array.from({ length: many }, (_, i) => { const [x, y, z] = at((i + 0.5) / many); return piece(leaf((u, v) => { const w = (u - 0.5) * size * 0.92 * (1 - v * 0.98); return [x + cx * w, y - size * 1.05 * v, z + cz * w + 0.03 * Math.sin(v * 3 + i)]; }, 4, 5, 0.012), hues[i % hues.length], {}, 0.1, 4); })];
}
/** 貝・ひとで */
export const shell = (at: Vector3Tuple, turn: number, size: number, hex: string) => piece(leaf((u, v) => { const a = (u - 0.5) * 2.2, r = v * (1 + 0.05 * Math.cos(u * 6 * Math.PI)); return [Math.sin(a) * r * size, size * (0.26 * Math.sin(v * Math.PI) + 0.05 * v * Math.cos(u * 12 * Math.PI)) + 0.012, Math.cos(a) * r * size]; }, 24, 8, 0.02), hex, { at, turn: [0, turn, 0] }, 0.5, BARE);
export const starfish = (at: Vector3Tuple, turn: number, size: number, hex = '#ee8a5a') => piece(leaf((u, v) => { const a = u * Math.PI * 2, r = v * size * (0.62 + 0.38 * Math.cos(a * 5)); return [Math.sin(a) * r, size * 0.20 * (1 - v ** 2) + 0.01, Math.cos(a) * r]; }, 50, 7, 0.02), hex, { at, turn: [0, turn, 0] }, 0.3, BARE);

/** ぼんやりした光の輪（灯りの、にじみ） */
let halo: CanvasTexture | null = null;
const round = () => { if (halo) return halo; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [0.12, 0.62], [0.3, 0.26], [0.6, 0.06], [1, 0]].forEach(([t, a]) => r.addColorStop(t, `rgba(255,255,255,${a})`)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return (halo = new CanvasTexture(c)); };
export function bloom(hex: string, size: number) { const look = new SpriteMaterial({ map: round(), color: new Color(hex), blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, fog: false }), one = new Sprite(look); one.scale.setScalar(size); one.renderOrder = 6; return { one, set(a: number) { look.opacity = a; one.visible = a > 0.004; }, drop() { look.dispose(); } }; }

/** たき火の炎：先のとがった、ひとまとまりの火を、何枚か重ねる。色は、下が明るい黄、先が赤い */
export function flame(size = 1) {
  const all = new Group(), look = new MeshBasicMaterial({ vertexColors: true, fog: true }), shapes: BufferGeometry[] = [], cone = (r: number, h: number, low: Color, high: Color) => { const one = lathe([[0.002, 0], [r * 0.72, h * 0.05], [r, h * 0.20], [r * 0.90, h * 0.40], [r * 0.58, h * 0.64], [r * 0.24, h * 0.85], [0.002, h]], 14), p = one.getAttribute('position'), paint = new Float32Array(p.count * 3), c = new Color(); for (let i = 0; i < p.count; i++) { c.copy(low).lerp(high, Math.min(1, p.getY(i) / h * 1.1)); paint.set([c.r, c.g, c.b], i * 3); } one.setAttribute('color', new (p.constructor as typeof import('three').BufferAttribute)(paint, 3)); shapes.push(one); return one; };
  const [gold, red, pale, amber] = [new Color(5.2, 1.9, 0.22), new Color(2.4, 0.26, 0.05), new Color(9, 6.2, 1.9), new Color(6, 2.6, 0.30)], tongues = ([[0, 0, 0.21, 0.78], [-0.15, 0.03, 0.14, 0.50], [0.16, 0.02, 0.145, 0.56], [0.04, 0.13, 0.13, 0.42], [-0.05, -0.12, 0.13, 0.46]] as const).map(([x, z, r, h], i) => { const one = new Mesh(cone(r, h, gold, red), look), core = new Mesh(cone(r * 0.55, h * 0.56, pale, amber), look); core.position.set(0, 0.015, 0.075); one.add(core); one.position.set(x, 0.05, z); all.add(one); return { one, i }; });
  const glow = bloom('#ff9a3c', 3.4); glow.one.position.y = 0.45; all.add(glow.one); all.scale.setScalar(size);
  return { all, set(time: number, night: number) { tongues.forEach(({ one, i }) => { const a = Math.sin(time * (7.1 + i * 1.3) + i * 2), b = Math.sin(time * (4.3 + i * 0.9) + i * 5); one.scale.set(1 - 0.06 * a, 1 + 0.10 * a + 0.09 * b, 1 - 0.06 * a); one.rotation.z = 0.10 * b + 0.05 * a; one.rotation.x = 0.06 * a; }); glow.set((0.16 + 0.34 * night) * (1 + 0.06 * Math.sin(time * 9.7) + 0.05 * Math.sin(time * 5.3))); }, drop() { shapes.forEach(one => one.dispose()); look.dispose(); glow.drop(); } };
}
