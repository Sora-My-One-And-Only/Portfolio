import { type BufferGeometry, Group, type Vector3Tuple } from 'three';
import { ramp } from '../maths';
import { band, lathe, taper } from '../parts';
import { piece, stitch } from './kit';
import { IRON, LIT, type Looks } from './looks';
import { CHROME, TURN } from './rides';
import { drape } from './skin';
import { box, type Bulk, display, hull, put, type Thing, word } from './thing';

const CREAM = '#f6eeda', INK = '#1a2126';
/** 玉 1 つ */
const ball = (r: number, tint: string, at: Vector3Tuple, gloss = 0.4, metal = 0, flat = 1) => piece(lathe([[0, -r * flat], [r * 0.38, -r * 0.92 * flat], [r * 0.71, -r * 0.71 * flat], [r * 0.92, -r * 0.38 * flat], [r, 0], [r * 0.92, r * 0.38 * flat], [r * 0.71, r * 0.71 * flat], [r * 0.38, r * 0.92 * flat], [0, r * flat]], 24), tint, { at }, gloss, metal);
/** 自動販売機に並ぶ 4 つの品：うさぎの人形・ふきだしの箱・ゲームの手もと・鉛筆立て */
const goods = (): BufferGeometry[][] => [
  [ball(0.105, '#f3dcc0', [0, 0.20, 0], 0.3), ball(0.088, '#f3dcc0', [0, 0.075, 0], 0.3, 0, 0.92), ...[-1, 1].flatMap(s => [piece(taper([[s * 0.05, 0.29, 0], [s * 0.115, 0.325, 0], [s * 0.145, 0.24, 0.01], [s * 0.138, 0.16, 0.02]], t => 0.030 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 4)) + 0.004, 14, 10, 0.6), '#f3dcc0', {}, 0.3), ball(0.017, '#0c0b10', [s * 0.040, 0.215, 0.096], 0.9)]), box(0.10, 0.035, 0.03, '#e2533c', [0, 0.115, 0.082], { round: 0.012, gloss: 0.3 })],
  [box(0.29, 0.21, 0.10, '#49b08d', [0, 0.195, 0], { round: 0.048, gloss: 0.55 }), piece(taper([[-0.03, 0.12, 0], [-0.06, 0.06, 0], [-0.10, 0.012, 0]], t => 0.044 * (1 - t) + 0.004, 8, 10), '#49b08d', {}, 0.55), ...[-0.075, 0, 0.075].map(x => ball(0.022, '#fffaf0', [x, 0.195, 0.048], 0.5, 0, 0.8))],
  [box(0.30, 0.155, 0.075, '#7a6bd6', [0, 0.165, 0], { round: 0.036, gloss: 0.6 }), ...[-1, 1].map(s => box(0.085, 0.13, 0.085, '#7a6bd6', [s * 0.115, 0.095, 0.004], { round: 0.040, gloss: 0.6, turn: [0, 0, s * 0.35] })), box(0.075, 0.026, 0.03, '#fffaf0', [-0.085, 0.175, 0.032], { round: 0.008 }), box(0.026, 0.075, 0.03, '#fffaf0', [-0.085, 0.175, 0.032], { round: 0.008 }), ...([[0.075, 0.150, '#f2b430'], [0.110, 0.182, '#e2533c'], [0.068, 0.205, '#49b08d']] as const).map(([x, y, c]) => ball(0.018, c, [x, y, 0.034], 0.7, 0, 0.8))],
  [piece(lathe([[0, 0], [0.080, 0], [0.090, 0.012], [0.098, 0.165], [0.090, 0.170], [0.082, 0.150], [0, 0.10]], 28), '#e8903a', {}, 0.5), ...([[-0.045, '#f2c230', 0.10], [0.012, '#3f8fd0', -0.03], [0.055, '#e2533c', -0.16]] as const).flatMap(([x, c, lean]) => [piece(stitch([x, 0.05, 0], [x - lean * 0.9, 0.30, 0], 0.017), c, {}, 0.5), piece(lathe([[0.017, 0], [0.004, 0.034], [0, 0.036]], 10), '#f0d3a4', { at: [x - lean * 0.9, 0.295, 0], turn: [0, 0, lean * 0.9] }, 0.3)])],
];
/** 自動販売機：灯りのついた棚に、4 つの品。下に、お金を入れる所と、取り出し口 */
export async function vending(looks: Looks): Promise<Thing> {
  const all = new Group(), red = '#dc3d24', shell: Bulk[] = [{ at: [0, 1.09, -0.02], half: [0.63, 1.02, 0.42], round: 0.11, color: red }];
  put(all, [await hull([...shell, { at: [0, 1.50, 0.52], half: [0.515, 0.475, 0.30], round: 0.05, color: CREAM, dent: true, melt: 0.02 }, { at: [-0.10, 0.36, 0.48], half: [0.36, 0.125, 0.20], round: 0.04, color: INK, dent: true, melt: 0.02 }], 0.032, 0.82, IRON)], looks.paint);
  put(all, [
    box(1.05, 0.96, 0.03, CREAM, [0, 1.50, 0.226], { gloss: 0.4 }), ...[1.61, 1.11].map(y => box(1.03, 0.030, 0.17, CHROME, [0, y, 0.31], { gloss: 0.8, metal: 1 })), ...[1.575, 1.075].map(y => box(1.03, 0.078, 0.022, '#fffaf0', [0, y, 0.394], { round: 0.008, gloss: 0.5 })), box(0.94, 0.040, 0.05, '#fff4d6', [0, 1.945, 0.33], { round: 0.018, gloss: 0.55, metal: LIT }),
    // 値札の押しボタン・お金を入れる所・返却のつまみ
    ...[1.575, 1.075].flatMap(y => [-0.26, 0.26].flatMap(x => [box(0.15, 0.044, 0.02, '#8fe0c4', [x + 0.05, y, 0.405], { round: 0.009, gloss: 0.22, metal: LIT }), ball(0.017, red, [x - 0.085, y, 0.405], 0.6, 0, 0.6)])),
    box(0.22, 0.40, 0.03, '#c9ced2', [0.44, 0.78, 0.405], { round: 0.014, gloss: 0.72, metal: 1 }), box(0.10, 0.013, 0.02, INK, [0.44, 0.91, 0.419]), box(0.013, 0.055, 0.02, INK, [0.40, 0.82, 0.419]), ball(0.030, CHROME, [0.47, 0.81, 0.425], 0.85, 1, 0.7), box(0.12, 0.055, 0.02, '#2b3a3d', [0.44, 0.70, 0.416], { round: 0.008 }), box(0.10, 0.034, 0.02, '#ffb347', [0.44, 0.70, 0.421], { gloss: 0.10, metal: LIT }),
    ...word([3, 1, 5, 7], 0.19, CREAM, [-0.13, 0.80, 0.408], 0.017), ...[-0.48, 0.48].flatMap(x => [0.26, -0.30].map(z => box(0.13, 0.10, 0.13, INK, [x, 0.05, z], { round: 0.02 }))),
  ], looks.kit);
  const line = goods().map((parts, i) => { const one = new Group(); put(one, parts, looks.kit); const x = i % 2 ? 0.26 : -0.26, y = i < 2 ? 1.628 : 1.128; one.position.set(x, y, 0.305); all.add(one); return { one, x, y }; });
  const flap = new Group(); put(flap, [box(0.66, 0.20, 0.018, '#b8c4c8', [0, -0.10, 0], { round: 0.008, gloss: 0.8, metal: 1 }), box(0.30, 0.020, 0.03, CHROME, [0, -0.175, 0.012], { gloss: 0.85, metal: 1 })], looks.kit); flap.position.set(-0.10, 0.462, 0.392); all.add(flap);
  put(all, [box(1.02, 0.94, 0.010, '#dff4f4', [0, 1.50, 0.415], { round: 0.004 })], looks.glass).castShadow = false;
  const lift = [0, 0, 0, 0]; let flip = 0;
  return {
    all, face: { y: 1.10, w: 1.24, h: 2.05, z: 0.4 },
    poke(name, much) { if (name === 'flap') flip = much; else lift[Number(name.slice(4))] = much; },
    live(_alive, time) { line.forEach(({ one, y }, i) => { const k = lift[i]; one.position.y = y + k * (0.030 + 0.030 * Math.abs(Math.sin(time * 6))); one.rotation.set(0, k * Math.sin(time * 3) * 0.5, 0); one.scale.setScalar(1 + 0.16 * k); }); flap.rotation.x = -flip * 1.1; },
    spots: { good0: { at: [-0.26, 1.76, 0.4], r: 0.21 }, good1: { at: [0.26, 1.76, 0.4], r: 0.21 }, good2: { at: [-0.26, 1.27, 0.4], r: 0.21 }, good3: { at: [0.26, 1.27, 0.4], r: 0.21 }, drop: { at: [-0.10, 0.37, 0.4], r: 0.16 } },
    wrap: { lumps: [{ at: [0, 1.11, -0.03], half: [0.76, 1.08, 0.52], round: 0.24 }, { at: [0, 2.24, -0.02], half: [0.54, 0.38, 0.46], round: 0.36 }], melt: 0.08, heart: [0, 1.045, -0.02], open: 'front', mouth: { at: [0, 1.045], half: [0.60, 1.00], round: 0.13 }, lip: 0.062, eyes: [[0.20, 2.30, 0.42], 0.095], ears: [[0.36, 2.52, 0.04], 1.05], under: red },
  };
}
/** 荷物入れの扉の、割り付け（横 2・縦 3。world-kirby-sections.css の並びとそろえる）。絵は、記事の絵と同じ横長の形 */
export const DOORS = { across: 2, down: 3, wide: 0.9975, high: 0.4467, art: [0.944, 0.944 * 620 / 1920] as [number, number], foot: 0.31 };
export const doorAt = (i: number): [number, number] => [((i % DOORS.across) - (DOORS.across - 1) / 2) * DOORS.wide, DOORS.foot + (DOORS.down - 0.5 - Math.floor(i / DOORS.across)) * DOORS.high];
/** 荷物入れ：扉に、記事の絵を 1 枚ずつ。いちばん下の段に、番号のない小さな扉（もちの口は、この段まで開けて、扉を隠さない） */
export async function lockers(looks: Looks, count: number): Promise<Thing> {
  const all = new Group(), { across, down, wide, high, art, foot } = DOORS, W = across * wide + 0.10, H = down * high, top = foot + H, blue = '#3f8fd0', tags = ['#f2b430', '#e2533c', '#49b08d', '#7a6bd6'];
  put(all, [await hull([{ at: [0, (top + 0.10) / 2 + 0.02, -0.05], half: [W / 2 + 0.05, (top + 0.10) / 2 - 0.02, 0.36], round: 0.075, color: CREAM }, { at: [0, foot + H / 2, 0.42], half: [W / 2 - 0.035, H / 2 + 0.012, 0.18], round: 0.02, color: INK, dent: true, melt: 0.01 }], 0.036, 0.6, IRON)], looks.paint);
  put(all, [...Array.from({ length: across - 1 }, (_, i) => box(0.030, H, 0.05, '#dfe3e2', [(i - (across - 2) / 2) * wide, foot + H / 2, 0.285], { gloss: 0.6 })), ...Array.from({ length: down - 1 }, (_, i) => box(W - 0.07, 0.024, 0.05, '#dfe3e2', [0, foot + (i + 1) * high, 0.285], { gloss: 0.6 })), ...[-1, 1].flatMap(s => [0.16, -0.26].map(z => box(0.13, 0.09, 0.13, INK, [s * 0.85, 0.045, z], { round: 0.02 }))), ...word([4, 0, 3, 6, 2], 0.080, '#1f5a86', [0.62, foot - 0.093, 0.312], 0.0085)], looks.kit);
  const map = display(art[0], art[1], [0, 0, 0], 0, true), plain = map.mesh.geometry, leaf = [box(wide - 0.045, high - 0.040, 0.030, blue, [(wide - 0.045) / 2, 0, 0], { round: 0.012, gloss: 0.72 })], face = put(new Group(), leaf, looks.paint);
  const doors = Array.from({ length: count }, (_, i) => {
    const [x, y] = doorAt(i), one = new Group(), door = i ? face.clone() : face, seen = i ? map.mesh.clone() : map.mesh; seen.geometry = plain.clone(); const uv = seen.geometry.getAttribute('uv'); for (let k = 0; k < uv.count; k++) uv.setXY(k, (uv.getX(k) + (i % across)) / across, (uv.getY(k) + down - 1 - Math.floor(i / across)) / down);
    seen.position.set((wide - 0.045) / 2, high / 2 - 0.026 - art[1] / 2 - 0.010, 0.0165); one.add(door, seen);
    // 鍵と、色の札
    put(one, [ball(0.019, CHROME, [wide - 0.115, -high / 2 + 0.062, 0.018], 0.85, 1, 0.6), box(0.012, 0.030, 0.020, '#e9c46a', [wide - 0.115, -high / 2 + 0.060, 0.032], { gloss: 0.8, metal: 1 }), box(0.052, 0.036, 0.010, tags[(i * 3 + Math.floor(i / 3)) % 4], [wide - 0.160, -high / 2 + 0.052, 0.024], { round: 0.004, gloss: 0.5 }), ...word([(i * 3 + 1) % 8, (i * 5 + 2) % 8], 0.036, CREAM, [0.075, -high / 2 + 0.060, 0.018], 0.0042)], looks.kit);
    one.position.set(x - wide / 2 + 0.0225, y, 0.300); all.add(one); return { one, x, y, much: 0 };
  });
  plain.dispose(); map.mesh.material.envMapIntensity = 0; const nap = new Group(); put(nap, [box(0.30, 0.125, 0.020, '#49b08d', [0.15, 0, 0], { round: 0.008, gloss: 0.7 }), ball(0.012, CHROME, [0.27, 0, 0.014], 0.85, 1, 0.6)], looks.kit); nap.position.set(-0.93, foot - 0.093, 0.316); all.add(nap);
  return {
    all, face: { y: foot + H / 2, w: across * wide, h: H, z: 0.33 }, show: map.show,
    poke(name, much) { if (name === 'nap') nap.rotation.y = -much * 1.9; else doors[Number(name.slice(4))].much = much; },
    live() { doors.forEach(({ one, much }) => { one.position.z = 0.300 + much * 0.055; one.rotation.y = -much * 0.11; }); },
    spots: { ...Object.fromEntries(doors.map(({ x, y }, i) => [`door${i}`, { at: [x, y, 0.34] as Vector3Tuple, r: high / 2 }])), nap: { at: [-0.78, foot - 0.093, 0.34], r: 0.13 } },
    wrap: { lumps: [{ at: [0, 0.97, -0.06], half: [1.24, 0.98, 0.48], round: 0.26 }, { at: [0, 2.09, -0.03], half: [0.62, 0.42, 0.44], round: 0.36 }], melt: 0.07, heart: [0, foot + H / 2 - 0.09, -0.06], open: 'front', mouth: { at: [0, foot + H / 2 - 0.09], half: [W / 2 + 0.02, H / 2 + 0.145], round: 0.085 }, lip: 0.062, eyes: [[0.21, 2.13, 0.40], 0.100], ears: [[0.40, 2.37, 0.06], 1.08], drape: drape([0.40, 2.37, 0.06], 1.265, 1.93, 0.5, 0.66), under: '#d9d2bf' },
  };
}
/** 電話ボックス：赤い枠と、ガラス。中に、大きな公衆電話 */
export async function phone(looks: Looks): Promise<Thing> {
  const all = new Group(), red = '#d2341c', w = 0.50, tall = 2.24, bar = (x: number, z: number) => box(0.10, tall, 0.10, red, [x, tall / 2, z], { round: 0.03, gloss: 0.75, metal: IRON });
  put(all, [await hull([{ at: [0, tall + 0.10, 0], half: [0.60, 0.16, 0.60], round: 0.08, color: red }, { at: [0, tall + 0.24, 0], half: [0.42, 0.14, 0.42], round: 0.12, color: red, melt: 0.12 }, { at: [0, 0.05, 0], half: [0.58, 0.07, 0.58], round: 0.035, color: '#b8b6a8', melt: 0.01 }], 0.036, 0.78, IRON), ...[-w, w].flatMap(x => [w, -w].map(z => bar(x, z)))], looks.paint);
  put(all, [
    // 奥の壁と、横の桟
    box(0.94, tall, 0.04, '#efe3c8', [0, tall / 2, -w + 0.01], { gloss: 0.4 }), ...[0.62, 1.16, 1.70].flatMap(y => [-w, w].map(x => box(0.05, 0.05, 0.92, red, [x, y, 0], { round: 0.015, gloss: 0.7, metal: IRON }))), box(1.0, 0.20, 0.05, '#fff6de', [0, tall - 0.02, w + 0.055], { round: 0.02, gloss: 0.12, metal: LIT }), ...word([5, 1, 3, 0], 0.115, red, [0, tall - 0.02, w + 0.084], 0.011), piece(lathe([[0.20, 0], [0.19, -0.03], [0, -0.045]], 28), '#fff1cf', { at: [0, tall - 0.12, 0] }, 0.6, LIT),
    // 棚と、電話帳
    box(0.84, 0.05, 0.42, '#c98d52', [0, 0.90, -0.24], { round: 0.016, gloss: 0.5, metal: 4 }), ...[0, 1, 2].map(i => box(0.055, 0.25, 0.19, ['#f2b430', '#49b08d', '#7a6bd6'][i], [-0.33 + i * 0.062, 1.05, -0.24], { round: 0.010, gloss: 0.3, turn: [0, 0, i === 2 ? -0.14 : 0] })),
    // 電話の本体：ボタンと、灯る窓、お金の返る口
    box(0.46, 0.62, 0.20, '#2f9a77', [0.12, 1.32, -0.33], { round: 0.055, gloss: 0.7 }), box(0.20, 0.27, 0.03, '#dfe9df', [0.21, 1.30, -0.226], { round: 0.02, gloss: 0.5 }), ...Array.from({ length: 12 }, (_, i) => box(0.044, 0.044, 0.028, i === 9 ? '#e2533c' : i === 11 ? '#f2b430' : '#fffaf0', [0.153 + (i % 3) * 0.057, 1.395 - Math.floor(i / 3) * 0.062, -0.208], { round: 0.010, gloss: 0.6 })), box(0.22, 0.066, 0.02, '#ffd27a', [0.20, 1.525, -0.228], { gloss: 0.10, metal: LIT }), box(0.055, 0.010, 0.02, INK, [0.02, 1.565, -0.226]), box(0.16, 0.095, 0.03, INK, [0.20, 1.085, -0.228], { round: 0.02 }), ...[1.47, 1.16].map(y => box(0.125, 0.055, 0.075, '#26805f', [-0.02, y, -0.21], { round: 0.02, gloss: 0.6 })),
  ], looks.kit);
  put(all, [...[-w, w].map(x => box(0.012, 1.92, 0.86, '#cfeef2', [x, 1.14, 0], { round: 0.004 }))], looks.glass).castShadow = false;
  const hand = new Group(); put(hand, [piece(taper([[0, -0.165, 0], [0, -0.09, 0.028], [0, 0.09, 0.028], [0, 0.165, 0]], () => 0.034, 14, 14, 0.8), '#20262b', {}, 0.6), ...[-0.165, 0.165].map(y => piece(lathe([[0, -0.03], [0.050, -0.03], [0.060, -0.01], [0.056, 0.024], [0, 0.034]], 24), '#20262b', { at: [0, y, 0.002], turn: TURN }, 0.6))], looks.kit); all.add(hand);
  const cord = Array.from({ length: 90 }, (_, i): Vector3Tuple => { const t = i / 89, a = i * 0.85; return [-0.02 - 0.14 * Math.sin(Math.PI * t) + 0.018 * Math.cos(a), 1.13 - 0.34 * Math.sin(Math.PI * t) + 0.018 * Math.sin(a) * 0.4 - 0.02 * t, -0.17 + 0.018 * Math.sin(a)]; }); put(all, [piece(taper(cord, () => 0.0065, 360, 6), '#20262b', {}, 0.5)], looks.kit);
  let ring = 0, lift = 0;
  return {
    all, face: { y: 1.12, w: 1.0, h: 2.2, z: 0.5 },
    poke(name, much) { if (name === 'ring') ring = much; else if (name === 'lift') lift = much; },
    live(_alive, time) { const beat = ring * ramp(0, 0.08, (time % 1.15) / 1.15) * ramp(0.62, 0.5, (time % 1.15) / 1.15); hand.position.set(-0.02 - 0.10 * lift, 1.315 + 0.012 * beat * Math.sin(time * 74) + 0.16 * lift, -0.155 + 0.05 * beat + 0.12 * lift); hand.rotation.set(0, 0, 0.05 * beat * Math.sin(time * 61) + 0.7 * lift); },
    spots: { ring: { at: [-0.02, 1.32, -0.15], r: 0.20 }, coin: { at: [0.20, 1.085, -0.2], r: 0.10 } },
    wrap: { lumps: [{ at: [0, 1.24, -0.02], half: [0.76, 1.24, 0.75], round: 0.22 }, { at: [0, 2.54, 0.04], half: [0.58, 0.44, 0.58], round: 0.40 }], melt: 0.08, heart: [0, 1.10, 0], open: 'front', mouth: { at: [0, 1.10], half: [0.455, 0.98], round: 0.14 }, lip: 0.066, eyes: [[0.21, 2.62, 0.55], 0.100], ears: [[0.38, 2.88, 0.12], 1.10], under: red },
  };
}
/** 街灯：鉄の柱の先の、丸い灯り。もちは、上からかぶさって、下に口を開ける */
export async function lamppost(looks: Looks): Promise<Thing> {
  const all = new Group(), iron = '#2d6a70', Y = 2.36;
  put(all, [piece(lathe([[0, 0], [0.24, 0], [0.25, 0.04], [0.21, 0.09], [0.15, 0.12], [0.13, 0.30], [0.105, 0.36], [0.115, 0.40], [0.075, 0.46], [0.058, 1.30], [0.078, 1.33], [0.078, 1.38], [0.052, 1.41], [0.046, 2.02], [0.085, 2.06], [0.115, 2.12], [0.120, 2.16], [0, 2.16]], 32), iron, {}, 0.6), ...[-1, 1].flatMap(s => [piece(taper([[0, 1.72, 0], [s * 0.16, 1.80, 0], [s * 0.25, 1.76, 0]], t => 0.016 * (1 - 0.4 * t), 12, 8), iron, {}, 0.6, IRON), ball(0.026, iron, [s * 0.262, 1.745, 0], 0.6, IRON)]), ...[0, 1, 2, 3].map(i => piece(band(0.118, 0.012, 0.006), iron, { at: [0, 0.16 + i * 0.03, 0] }, 0.6, IRON))], looks.kit);
  const bulb = new Group(); put(bulb, [ball(0.245, '#ffe2a6', [0, 0, 0], 0.30, LIT)], looks.kit).castShadow = false; bulb.position.set(0, Y, 0); all.add(bulb);
  return {
    all, face: { y: 1.45, w: 1.3, h: 2.9, z: 0 }, /** 灯りの玉は、もちが浮かぶと、一緒に付いていく */ poke(name, much) { if (name === 'x') bulb.position.x = much; else bulb.position.y = Y + much; }, spots: { float: { at: [0, 2.42, 0.4], r: 0.42 } },
    wrap: { lumps: [{ at: [0, 2.50, 0], half: [0.47, 0.42, 0.46], round: 0.41 }], melt: 0.02, heart: [0, 2.42, 0], open: 'down', mouth: { at: [0, 0], half: [0.19, 0.19], round: 0.185 }, lip: 0.045, eyes: [[0.155, 2.50, 0.44], 0.068], ears: [[0.22, 2.86, 0.04], 0.78], under: '#ffd48a' },
  };
}
