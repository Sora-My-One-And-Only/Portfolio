import { type BufferGeometry, Color, CylinderGeometry, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry, type Texture, TorusGeometry, Vector3, type Vector3Tuple } from 'three';
import { dice, mix } from '../maths';
import { bit, lathe, leaf, slab, taper } from '../parts';
import { stuff } from '../stuff';
import { KIND } from '../weave';
import type { Kit } from './kit';
import { tele } from './tele';

const [CREAM, RED, GOLD, MINT, RUBBER, RUST] = ['#efe2c0', '#a63c28', '#d39a30', '#4fae96', '#1b1a19', '#8f7a60'];
const box = (w: number, h: number, d: number, tint: string, at: Vector3Tuple, gloss = 0.2, metal = 0, turn: Vector3Tuple = [0, 0, 0], round = 0.02) => bit(slab(w, h, d, Math.min(round, w / 2.1, h / 2.1, d / 2.1)), tint, { at, turn }, gloss, metal);
/** 路肩の地面の高さ（m） */
export const LOW = -0.045;
/** 腰かける所（兔の足もと）・犬の座る所・テレビの置き場所 */
export const SEAT = { at: [1.00, LOW, -0.42] as Vector3Tuple, turn: Math.PI - 0.10 }, DOG = { at: [0.54, LOW, 0.03] as Vector3Tuple, turn: Math.PI - 0.52 }, SET: Vector3Tuple = [2.72, 0.92, -0.42];

/** 電球の連なった線。灯りの玉だけを、別の、光る材料で描く */
function garland(kit: Kit, all: ReturnType<Kit['both']>, spans: [Vector3Tuple, Vector3Tuple, number, number][]) {
  void kit; const lamps: Vector3[] = []; for (const [a, b, sag, many] of spans) { const on = (t: number): Vector3Tuple => [mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * 4 * t * (1 - t), mix(a[2], b[2], t)]; all.now('plain', bit(taper(Array.from({ length: 9 }, (_, i) => on(i / 8)), () => 0.0075, 40, 6), '#1c1916', {}, 0.2)); for (let i = 0; i < many; i++) { const [x, y, z] = on((i + 0.5) / many); all.now('plain', bit(new CylinderGeometry(0.013, 0.015, 0.040, 10), '#1c1916', { at: [x, y - 0.022, z] }, 0.3)); lamps.push(new Vector3(x, y - 0.066, z)); } }
  const one = new InstancedMesh(new SphereGeometry(0.030, 14, 10).scale(1, 1.2, 1), new MeshBasicMaterial({ color: new Color(5.2, 2.9, 1.05), fog: false, toneMapped: false }), lamps.length), m = new Matrix4(), dim = new Color(); lamps.forEach((at, i) => { one.setMatrixAt(i, m.makeTranslation(at)); one.setColorAt(i, dim.setScalar(i % 7 === 4 ? 0.06 : 0.75 + 0.4 * dice(i, 2, 3))); }); one.frustumCulled = false; return one;
}
/** 看板だった海報を、そのまま壁や屋根にした板。表紙や台所の広告（刷り上がり）を貼る */
function billboard(kit: Kit, map: { value: Texture | null }, w: number, h: number) {
  const look = stuff({ own: { ad: map, ...kit.make.own('wall') }, side: DoubleSide, paint: 'vec3 c = pow(texture2D(ad, vStuff).rgb, vec3(2.2)); float worn = texture2D(wallArt, vStuff * vec2(1.7, 1.1)).g, faded = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(faded), c, 0.80) * (0.66 + 0.42 * worn); c *= 0.72 + 0.28 * smoothstep(0.0, 0.05, min(min(vStuff.x, 1.0 - vStuff.x), min(vStuff.y, 1.0 - vStuff.y))); if (!gl_FrontFacing) c = vec3(0.16, 0.12, 0.085) * (0.6 + 0.6 * worn); diffuseColor.rgb = c; gloss = 0.10; metal = 0.0; kind = 0;' }), shape = new PlaneGeometry(w, h, 1, 1); shape.setAttribute('color', bit(new PlaneGeometry(1, 1), '#ffffff').getAttribute('color')); const one = new Mesh(shape, look); one.castShadow = one.receiveShadow = true; return one;
}

/**
 * 最後の章：表紙と同じ道ばたに、拾った物で建てた家。壁と屋根は、ここまでに見てきた広告の板。長椅子は居間から、テレビは灯りがわり。
 * ads は、刷り上がった広告（表紙・自己紹介・作品・連絡先）の絵
 */
export function camp(kit: Kit, ads: { value: Texture | null }[]) {
  const all = kit.both(), now = new Group(), W = '#8a6b4c', walls: Mesh[] = [];
  // 小屋：柱と梁・波板の屋根・広告の壁
  for (const [x, z, h] of [[0.32, -1.72, 2.62], [3.62, -1.72, 2.42], [0.36, -3.4, 2.36], [3.60, -3.4, 2.16]] as const) all.now('planks', box(0.115, h, 0.115, W, [x, h / 2, z], dice(x, z), 0)); all.now('planks', box(3.62, 0.12, 0.10, W, [1.97, 2.52, -1.70], 0.3, 1, [0, 0, -0.060]), box(3.62, 0.12, 0.10, W, [1.97, 2.24, -3.40], 0.6, 1, [0, 0, -0.060]), ...[0.5, 1.5, 2.5, 3.5].map(x => box(0.07, 0.09, 2.2, W, [x, 2.55 - x * 0.06, -2.52], x * 0.2, 2, [-0.15, 0, 0])));
  const roof = (x: number, w: number, tint: string, k: number, lift: number) => { const waves = Math.round(w / 0.11); return bit(leaf((u, v) => [x + (u - 0.5) * w, 2.70 - x * 0.06 + lift + 0.016 * Math.cos(u * waves * Math.PI * 2) - v * 0.34, -1.36 - v * 2.35] as Vector3Tuple, waves * 6, 6, 0.006), tint, { turn: [0, 0, 0] }, 0.5, k); }; all.now('enamel', roof(0.62, 1.05, '#7d9d92', 0.75, 0.02), roof(1.62, 1.12, '#b9ab8c', 0.85, 0.035), roof(2.64, 1.08, '#a9553d', 0.80, 0.02), roof(3.55, 0.92, '#7d9d92', 0.9, 0.035));
  for (const [i, w, h, at, turn] of [[0, 3.22, 2.02, [1.98, 1.16, -3.32], [0.02, 0, -0.012]], [1, 1.72, 1.98, [3.68, 1.10, -2.52], [0, -Math.PI / 2 + 0.03, 0]], [3, 1.86, 1.16, [-1.62, 0.72, -2.55], [-0.24, 0.22, 0.05]]] as [number, number, number, Vector3Tuple, Vector3Tuple][]) { const one = billboard(kit, ads[i], w, h); one.position.set(...at); one.rotation.set(...turn); now.add(one); walls.push(one); } all.now('planks', box(0.09, 1.55, 0.09, W, [-2.30, 0.62, -2.86], 0.2, 0, [0.35, 0, 0.1]), box(0.09, 1.55, 0.09, W, [-0.95, 0.62, -3.02], 0.7, 0, [0.35, 0, -0.06]));
  // 長椅子：片方の座ぶとんは、別の布。脚が 1 本ないので、煉瓦で支えている
  const [sx, sz] = [1.55, -0.62], cloth = '#8e3524', put = (w: number, h: number, d: number, tint: string, x: number, y: number, z: number, turn: Vector3Tuple = [0, 0, 0], round = 0.08) => bit(slab(w, h, d, Math.min(round, h / 2.1, d / 2.1)), tint, { at: [sx + x, y, sz + z], turn }, 0.12, KIND.wool);
  all.now('plain', put(1.92, 0.20, 0.86, cloth, 0, 0.18, 0), put(1.88, 0.62, 0.24, cloth, 0, 0.58, -0.36, [-0.16, 0, 0], 0.10), ...[-1, 1].map(s => put(0.21, 0.42, 0.88, cloth, s * 0.92, 0.36, 0.01, [0, 0, 0], 0.10)), put(0.80, 0.15, 0.70, '#9c4030', -0.41, 0.315, 0.06, [0.02, 0, 0.012], 0.07), put(0.80, 0.16, 0.70, GOLD, 0.42, 0.325, 0.06, [0.02, 0.03, -0.02], 0.07), put(0.44, 0.40, 0.14, '#3f7f78', 0.62, 0.60, -0.15, [-0.30, -0.22, 0.20], 0.07), bit(leaf((u, v) => [sx + 0.30 + u * 0.62, 0.92 - (v < 0.35 ? 0 : (v - 0.35) * 0.72) + 0.012 * Math.sin(u * 9), sz - 0.52 + Math.min(1, v / 0.35) * 0.30 + (v > 0.35 ? 0.045 : 0)] as Vector3Tuple, 18, 18, 0.018), '#c9b68c', {}, 0.1, KIND.wool)); all.now('stone', box(0.22, 0.075, 0.11, '#a4614a', [sx + 0.80, 0.037, sz + 0.34], 0.1)); all.now('planks', ...[[-0.84, 0.34], [-0.84, -0.34], [0.84, -0.34]].map(([x, z]) => bit(new CylinderGeometry(0.030, 0.022, 0.10, 10), W, { at: [sx + x, 0.05, sz + z] }, 0.4)));
  // 木箱の上のテレビと、びん・本
  const [tx, ty, tz] = SET, crate = (x: number, y: number, z: number, w: number, h: number, d: number, turn: number) => { for (let i = 0; i < 4; i++) all.now('planks', box(w, h * 0.21, 0.022, '#a9835a', [x + Math.sin(turn) * d / 2, y + h * (0.13 + i * 0.247), z + Math.cos(turn) * d / 2], dice(i, x), 1, [0, turn, 0], 0.006), box(0.022, h * 0.21, d, '#a9835a', [x - Math.cos(turn) * w / 2, y + h * (0.13 + i * 0.247), z + Math.sin(turn) * w / 2], dice(i, x, 2), 2, [0, turn, 0], 0.006), box(0.022, h * 0.21, d, '#a9835a', [x + Math.cos(turn) * w / 2, y + h * (0.13 + i * 0.247), z - Math.sin(turn) * w / 2], dice(i, x, 5), 2, [0, turn, 0], 0.006)); all.now('planks', box(w, 0.024, d, '#a9835a', [x, y + h, z], 0.44, 1, [0, turn, 0], 0.006)); };
  crate(tx, 0, tz, 0.70, 0.62, 0.52, -0.18); const set = tele(kit, { wide: 0.78, high: 0.60, deep: 0.40, tube: [0.52, 0.345], lift: 0.055, old: 0.62 }); set.now.position.set(tx, ty, tz); set.now.rotation.y = -0.34; now.add(set.now); all.now('plain', ...[[-0.40, 0.44, 0], [-0.52, 0.52, 1]].flatMap(([x, z, k]) => [bit(lathe([[0, 0], [0.033, 0], [0.037, 0.012], [0.032, 0.060], [0.036, 0.105], [0.031, 0.135], [0.0145, 0.190], [0.0135, 0.225], [0, 0.226]], 26), k ? '#3f6f4a' : '#7a3a20', { at: [tx + x, 0, tz + z] }, 0.9), bit(new CylinderGeometry(0.0165, 0.018, 0.014, 18), RED, { at: [tx + x, 0.230, tz + z] }, 0.75)]), ...[0, 1, 2].map(i => box(0.24, 0.036, 0.17, ['#7a3a2a', '#d9c9a0', '#2f6a66'][i], [tx - 0.62, 0.018 + i * 0.037, tz + 0.34], 0.2, 0, [0, 0.3 + i * 0.25, 0], 0.006)));
  // 古いタイヤの畑。赤い実がなっている
  for (const [x, z, s, seed] of [[-1.22, -0.72, 1, 1], [-2.12, -0.30, 0.9, 2]] as const) {
    all.now('plain', bit(new TorusGeometry(0.30 * s, 0.105 * s, 12, 36).rotateX(Math.PI / 2), RUBBER, { at: [x, 0.10 * s, z], size: [1, 1.12, 1] }, 0.18, KIND.leather), bit(new SphereGeometry(0.27 * s, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.22, 1), '#3d2b1c', { at: [x, 0.13 * s, z] }, 0.05));
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + seed, r = 0.11 * s, bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r, h = (0.46 + 0.22 * dice(i, seed, 3)) * s, lean = 0.10; all.now('plain', bit(taper([[bx, 0.15 * s, bz], [bx + Math.cos(a) * lean * 0.5, 0.15 * s + h * 0.55, bz + Math.sin(a) * lean * 0.5], [bx + Math.cos(a) * lean, 0.15 * s + h, bz + Math.sin(a) * lean]], t => 0.010 * (1 - 0.5 * t), 14, 7), '#4c5a24', {}, 0.2), ...Array.from({ length: 6 }, (_, k) => { const t = 0.35 + k * 0.12, b = a + k * 2.2, long = (0.17 - 0.07 * t) * s; return bit(leaf((u, v) => { const w = 0.055 * Math.sin(Math.PI * Math.min(1, 0.10 + v * 0.92)) * s; return [bx + Math.cos(a) * lean * t + Math.cos(b) * v * long - Math.sin(b) * (u - 0.5) * w * 2, 0.15 * s + h * t + v * 0.06 - v * v * 0.09, bz + Math.sin(a) * lean * t + Math.sin(b) * v * long + Math.cos(b) * (u - 0.5) * w * 2] as Vector3Tuple; }, 5, 8, 0.004), k % 2 ? '#5b7a2e' : '#6d8a34', {}, 0.25); }), ...(i % 2 ? [] : [bit(new SphereGeometry(0.036 * s, 16, 12), '#b8301c', { at: [bx + Math.cos(a) * 0.13, 0.15 * s + h * 0.62, bz + Math.sin(a) * 0.13] }, 0.75)])); }
  }
  // 犬の宝箱
  const [bx, bz] = [DOG.at[0] - 0.34, DOG.at[2] + 0.46]; all.now('planks', ...[[0, 0.20, 0.44, 0.02], [0, -0.20, 0.44, 0.02]].map(([, z, w, d], i) => box(w, 0.22, d, '#a9835a', [bx, 0.12, bz + z], 0.2 + i * 0.3, 1, [0, 0, 0], 0.006)), ...[-0.21, 0.21].map((x, i) => box(0.02, 0.22, 0.40, '#a9835a', [bx + x, 0.12, bz], 0.6 + i * 0.2, 2, [0, 0, 0], 0.006))); all.now('plain', box(0.40, 0.02, 0.38, '#2a2018', [bx, 0.03, bz], 0.1), bit(new SphereGeometry(0.055, 18, 12), MINT, { at: [bx - 0.10, 0.17, bz + 0.05] }, 0.6), bit(new CylinderGeometry(0.030, 0.030, 0.30, 18), CREAM, { at: [bx + 0.09, 0.20, bz - 0.06], turn: [0.3, 0, -0.5] }, 0.1), bit(new TorusGeometry(0.052, 0.014, 8, 24), RED, { at: [bx + 0.02, 0.225, bz + 0.09], turn: [1.1, 0.4, 0] }, 0.5));
  // 灯りの線を渡す柱
  all.now('planks', bit(new CylinderGeometry(0.045, 0.058, 3.1, 10), RUST, { at: [-2.72, 1.5, -1.62], turn: [0, 0, 0.05] }, 0.27));
  const lamps = garland(kit, all, [[[-2.78, 2.98, -1.62], [0.34, 2.74, -1.30], 0.30, 9], [[0.34, 2.74, -1.30], [3.90, 2.56, -1.30], 0.22, 10]]); now.add(all.done().now, lamps);
  now.position.y = LOW; return { now, face: set.face, lamps, drop() { set.drop(); walls.forEach(one => { one.geometry.dispose(); (one.material as { dispose(): void }).dispose(); }); (lamps.geometry as BufferGeometry).dispose(); (lamps.material as MeshBasicMaterial).dispose(); lamps.dispose(); } };
}
export type Camp = ReturnType<typeof camp>;

/** お礼の文章を書いた、板の看板。画面の文章の場所（m）に合わせて組む */
export function signboard(kit: Kit, { x0, x1, y0, y1 }: { x0: number; x1: number; y0: number; y1: number }, z: number) {
  const all = kit.both(), [w, h] = [x1 - x0, y1 - y0], many = Math.max(2, Math.round(h / 0.27)), each = h / many, paint = ['#d9b27c', '#c9a06c', '#dfba86', '#c4965f'];
  for (let i = 0; i < many; i++) all.now('planks', box(w * (0.955 + 0.07 * dice(i, 4, 6)), each * 0.95, 0.045, paint[i % 4], [(x0 + x1) / 2 + (dice(i, 1, 6) - 0.5) * 0.10, y0 + each * (i + 0.5), z], dice(i, 9, 6), 1, [0, 0, (dice(i, 2, 6) - 0.5) * 0.022], 0.008)); for (const s of [0.13, 0.87]) all.now('planks', box(0.09, y1 + 0.55, 0.08, '#7a5a3c', [mix(x0, x1, s), (y1 + 0.18) / 2 - 0.09, z - 0.065], s, 0)); all.now('shine', ...Array.from({ length: many * 2 }, (_, i) => bit(new SphereGeometry(0.013, 10, 8), '#5a4a3a', { at: [mix(x0, x1, i % 2 ? 0.87 : 0.13), y0 + each * (Math.floor(i / 2) + 0.5), z + 0.026] }, 0.6, 0.92 + KIND.steel))); return all.done().now;
}
