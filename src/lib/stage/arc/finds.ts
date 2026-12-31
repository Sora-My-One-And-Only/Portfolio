import { type BufferGeometry, CapsuleGeometry, CylinderGeometry, Group, IcosahedronGeometry, Quaternion, Shape, SphereGeometry, TorusGeometry, Vector3, type Vector3Tuple } from 'three';
import { LANES } from '../../arc/deck';
import { dice, mix } from '../maths';
import { band, bit, fuse, lathe, loft, slab, strap, taper } from '../parts';
import type { Looks } from './looks';
import { oddments } from './oddments';
import { BRASS, buckle, CLOTH, HIDE, INK, METAL, PAINT, plate, SKIN, stamp, star, STEEL, WOOD } from './stock';
import { gel, halos, solid } from './tone';

const TAU = Math.PI * 2, HALF = Math.PI / 2, GOLD = '#e8b04a';
type Turn = Vector3Tuple;
/** 1 つの拾いもの。kit は道具の材料、glow は灯り、glass はガラス、mist はにじむ光、peel は皮のある果物 */
export interface Made { kit: BufferGeometry[]; glow?: BufferGeometry[]; glass?: BufferGeometry[]; mist?: Parameters<typeof halos>[0]; lean?: Turn; part?: number }

/** 魔法の本：革の表紙に、金の角・枠・星の飾りと、光る石。小口には、紙の重なりが見える */
function book(): Made {
  const LEATHER = '#3a51b4', frame = (w: number, h: number, t: number) => [-1, 1].flatMap(s => [bit(slab(w, t, 0.006, 0.002), GOLD, { at: [0.02, s * h / 2, 0.1175] }, 0.74, METAL), bit(slab(t, h, 0.006, 0.002), GOLD, { at: [0.02 + s * w / 2, 0, 0.1175] }, 0.74, METAL)]);
  const corner = () => { const s = new Shape(); s.moveTo(0, 0); s.lineTo(-0.170, 0); s.quadraticCurveTo(-0.125, -0.060, -0.095, -0.095); s.quadraticCurveTo(-0.060, -0.125, 0, -0.170); s.closePath(); return stamp(s, 0.018, 0.005); };
  return { lean: [-0.10, 0.32, 0.10], kit: [
    ...[-1, 1].map(s => bit(slab(0.70, 0.95, 0.034, 0.013), LEATHER, { at: [0.01, 0, s * 0.098] }, 0.34, SKIN)), bit(lathe([[0.001, -0.475], [0.104, -0.475], [0.113, -0.466], [0.113, 0.466], [0.104, 0.475], [0.001, 0.475]], 22, Math.PI, Math.PI), '#2f4298', { at: [-0.338, 0, 0], size: [0.72, 1, 1] }, 0.34, SKIN),
    ...Array.from({ length: 27 }, (_, i) => bit(slab(0.625 + 0.012 * dice(i, 4), 0.895 + 0.008 * dice(i, 5), 0.0050, 0.0012), i % 5 ? '#efe2c4' : '#d9c7a0', { at: [0.012, 0, -0.078 + i * 0.0060] }, 0.12)), ...[-0.345, -0.150, 0.150, 0.345].map(y => bit(new TorusGeometry(0.112, 0.0135, 10, 22, Math.PI).rotateX(HALF).rotateY(HALF), '#263680', { at: [-0.338, y, 0], size: [0.74, 1, 1] }, 0.36, SKIN)), ...[-0.250, 0, 0.250].map(y => bit(new TorusGeometry(0.1145, 0.0030, 6, 22, Math.PI).rotateX(HALF).rotateY(HALF), GOLD, { at: [-0.338, y, 0], size: [0.73, 1, 1] }, 0.74, METAL)),
    ...frame(0.500, 0.750, 0.0085), ...frame(0.455, 0.705, 0.0040), ...[[1, 1, 0], [-1, 1, HALF], [-1, -1, Math.PI], [1, -1, -HALF]].flatMap(([x, y, a]) => [bit(corner(), GOLD, { at: [0.01 + x * 0.357, y * 0.482, 0.1140], turn: [0, 0, a] }, 0.74, METAL), bit(new SphereGeometry(0.012, 12, 8), BRASS, { at: [0.01 + x * 0.314, y * 0.440, 0.1250], size: [1, 1, 0.7] }, 0.76, METAL)]),
    bit(lathe([[0.165, 0], [0.171, 0.010], [0.187, 0.017], [0.203, 0.010], [0.209, 0]], 56).rotateX(HALF), GOLD, { at: [0.02, 0.01, 0.112] }, 0.76, METAL), bit(stamp(star(0.160, 8, 0.44), 0.014), GOLD, { at: [0.02, 0.01, 0.1200] }, 0.76, METAL), ...Array.from({ length: 16 }, (_, i) => bit(new SphereGeometry(0.0062, 8, 6), GOLD, { at: [0.02 + Math.cos(i / 16 * TAU) * 0.187, 0.01 + Math.sin(i / 16 * TAU) * 0.187, 0.130] }, 0.8, METAL)), bit(lathe([[0.050, 0], [0.054, 0.012], [0.064, 0.016], [0.072, 0.006], [0.072, 0]], 34).rotateX(HALF), BRASS, { at: [0.02, 0.01, 0.124] }, 0.78, METAL), bit(new IcosahedronGeometry(0.054, 1), '#1fb7c4', { at: [0.02, 0.01, 0.132], size: [1, 1, 0.55] }, 0.95, 0.2),
    // 留め具と、しおりの細い布
    ...[-0.235, 0.235].flatMap(y => [bit(strap([[0.300, y, -0.119], [0.362, y, -0.075], [0.372, y, 0], [0.362, y, 0.080], [0.290, y, 0.1225]], 0.056, 0.010, (p, to) => to.set(p.x - 0.24, 0, p.z * 1.4), 26), HIDE, {}, 0.34, SKIN), ...buckle([0.288, y, 0.1300], [0, Math.PI, 0], 1.0, GOLD)]), bit(strap([[0.110, -0.43, -0.010], [0.112, -0.500, 0.000], [0.126, -0.555, 0.016], [0.122, -0.605, 0.020]], 0.046, 0.006, (_, to) => to.set(0, 0, 1), 14), LANES[3], {}, 0.2, CLOTH)],
    glow: [bit(new SphereGeometry(0.022, 14, 10), '#dffcff', { at: [0.02, 0.01, 0.150] })], mist: [{ at: [0.02, 0.01, 0.20], size: 0.24, hue: LANES[0], power: 0.62 }] };
}

/** 割れた盾と剣：ひびの奥が、熱く光っている */
function shield(): Made {
  // 真ん中のまわりを、ぎざぎざの線で 6 つに割る。隣り合う破片は、同じ線を使う
  const cuts = [0.35, 1.30, 2.55, 3.45, 4.60, 5.55].map((a, i) => [0.095, 0.20, 0.30, 0.402].map((r, k): [number, number] => { const b = a + (k ? 0.20 * (dice(i, k, 3) - 0.5) * (k % 2 ? 1.9 : 1.2) : 0); return [Math.cos(b) * r, Math.sin(b) * r]; }));
  const shard = (i: number) => { const [a, b] = [cuts[i], cuts[(i + 1) % 6]], s = new Shape(), from = Math.atan2(a[3][1], a[3][0]); let to = Math.atan2(b[3][1], b[3][0]); if (to < from) to += TAU; s.moveTo(...a[0]); a.slice(1).forEach(p => s.lineTo(...p)); for (let k = 1; k <= 12; k++) { const c = mix(from, to, k / 12); s.lineTo(Math.cos(c) * 0.402, Math.sin(c) * 0.402); } [...b].reverse().slice(1).forEach(p => s.lineTo(...p)); s.closePath(); const mid = (from + to) / 2; return { shape: stamp(s, 0.040, 0.009), mid }; };
  const face = cuts.map((_, i) => { const { shape, mid } = shard(i); shape.scale(0.955, 0.955, 1); shape.translate(Math.cos(mid) * 0.010, Math.sin(mid) * 0.010, 0); const k = 0.004 + 0.012 * dice(i, 9); return bit(shape, ['#5d7596', '#6a84a6', '#52698a'][i % 3], { at: [Math.cos(mid) * k, Math.sin(mid) * k, 0.012 + 0.018 * dice(i, 6)], turn: [0.10 * Math.sin(mid) + 0.10 * (dice(i, 7) - 0.5), -0.10 * Math.cos(mid) + 0.10 * (dice(i, 8) - 0.5), 0.05 * (dice(i, 2) - 0.5)] }, 0.44, PAINT); });
  const blade = loft(26, 8, (t, a) => { const y = mix(-0.44, 0.60, t), end = Math.min(1, (1 - t) * 6.5) * Math.min(1, t * 60 + 0.01), w = [1, 0.42, 0, -0.42, -1, -0.42, 0, 0.42][Math.round(a * 8) % 8], z = [0, 0.017, 0.007, 0.017, 0, -0.017, -0.007, -0.017][Math.round(a * 8) % 8]; return [w * 0.062 * (1 - 0.22 * t) * end, y, z * end]; }), lie: Turn = [0, 0, -0.98], along = (y: number): Vector3Tuple => [Math.sin(0.98) * y, Math.cos(0.98) * y + 0.02, -0.095];
  return { lean: [-0.10, -0.26, 0], kit: [bit(blade, '#dfe6ee', { at: along(0.02), turn: lie }, 0.80, METAL), bit(slab(0.300, 0.042, 0.050, 0.016), GOLD, { at: along(-0.435), turn: lie }, 0.74, METAL), ...[-1, 1].map(s => bit(new SphereGeometry(0.031, 16, 12), GOLD, { at: [along(-0.435)[0] + s * 0.150 * Math.cos(0.98), along(-0.435)[1] - s * 0.150 * Math.sin(0.98), -0.095] }, 0.76, METAL)), bit(new CylinderGeometry(0.023, 0.025, 0.150, 18), '#6b2c22', { at: along(-0.525), turn: lie }, 0.32, SKIN), ...[0, 1, 2, 3, 4].map(i => bit(new TorusGeometry(0.0245, 0.0034, 6, 20).rotateX(HALF), GOLD, { at: along(-0.470 - i * 0.028), turn: lie }, 0.76, METAL)), bit(new SphereGeometry(0.037, 18, 14), GOLD, { at: along(-0.625), turn: lie, size: [1, 0.86, 1] }, 0.76, METAL),
    ...face, bit(new CylinderGeometry(0.405, 0.405, 0.020, 60).rotateX(HALF), '#2a1410', { at: [0, 0, -0.034] }, 0.2), bit(lathe([[0.392, -0.030], [0.398, 0.024], [0.415, 0.044], [0.446, 0.044], [0.464, 0.022], [0.462, -0.030], [0.440, -0.044], [0.410, -0.044]], 72).rotateX(HALF), STEEL, {}, 0.70, METAL), ...Array.from({ length: 12 }, (_, i) => bit(new SphereGeometry(0.0145, 12, 8), GOLD, { at: [Math.cos((i + 0.5) / 12 * TAU) * 0.430, Math.sin((i + 0.5) / 12 * TAU) * 0.430, 0.044], size: [1, 1, 0.7] }, 0.76, METAL)), bit(lathe([[0.142, 0], [0.150, 0.018], [0.136, 0.034], [0.112, 0.038], [0.100, 0.050], [0.078, 0.082], [0.040, 0.104], [0.0005, 0.110]], 44).rotateX(HALF), STEEL, { at: [0, 0, 0.030] }, 0.74, METAL), bit(stamp(star(0.066, 4, 0.34), 0.014), GOLD, { at: [0, 0, 0.138], size: [1, 1, 1] }, 0.76, METAL)],
    // 破片のすき間からのぞく、熱い光
    glow: [bit(lathe([[0.140, 0], [0.388, 0]], 60).rotateX(HALF), '#ff9a35', { at: [0, 0, -0.022] }), bit(lathe([[0.388, 0], [0.140, 0]], 60).rotateX(HALF), '#ff9a35', { at: [0, 0, -0.022] })], mist: [{ at: [0, 0, 0.10], size: 0.50, hue: '#ff8a2c', power: 0.34 }] };
}

/** 占い札と、二十面のサイコロ */
function cards(): Made {
  const card = (at: Vector3Tuple, turn: number, paper: string, back: boolean) => {
    const [c, s] = [Math.cos(turn), Math.sin(turn)], on = (x: number, y: number, z: number): Vector3Tuple => [at[0] + x * c - y * s, at[1] + x * s + y * c, at[2] + z], put = (shape: BufferGeometry, x: number, y: number, tint = GOLD, a = 0, gloss = 0.74, metal: number = METAL) => bit(shape, tint, { at: on(x, y, 0.0130), turn: [0, 0, turn + a] }, gloss, metal), rail = (w: number, h: number, t: number) => [-1, 1].flatMap(k => [put(slab(w, t, 0.004, 0.0012), 0, k * h / 2), put(slab(t, h, 0.004, 0.0012), k * w / 2, 0)]);
    return [bit(plate(0.560, 0.900, 0.020, 0.050, 0.005), '#efe4c8', { at, turn: [0, 0, turn] }, 0.30), bit(plate(0.505, 0.845, 0.022, 0.036, 0.003), paper, { at, turn: [0, 0, turn] }, 0.34), ...rail(0.470, 0.810, 0.0075), ...rail(0.440, 0.780, 0.0035),
      ...(back ? Array.from({ length: 5 }, (_, i) => put(stamp(star(0.050 + 0.010 * (i % 2), 4, 0.36), 0.006, 0.0015), 0, -0.290 + i * 0.145)) : [
        // 表：日輪・三日月・星と、下へのびる道
        put(stamp(star(0.172, 16, 0.70), 0.006, 0.0015), 0, 0.165), put(lathe([[0.001, 0.006], [0.086, 0.004], [0.090, 0]], 44).rotateX(HALF), 0, 0.165, '#ffd66e', 0, 0.80), put(new TorusGeometry(0.1000, 0.0042, 8, 48), 0, 0.165), ...[-1, 1].map(k => put(lathe([[0.001, 0.006], [0.0100, 0.004], [0.0115, 0]], 16).rotateX(HALF), k * 0.030, 0.178, INK, 0, 0.5, 0)), put(new TorusGeometry(0.030, 0.0050, 6, 16, Math.PI), 0, 0.152, INK, Math.PI, 0.5, 0),
        put(stamp(crescent(0.070), 0.006, 0.0015), -0.140, -0.110), ...[[0.130, -0.060, 0.030], [0.060, -0.150, 0.020], [0.165, -0.175, 0.024], [-0.175, 0.330, 0.020], [0.170, 0.335, 0.024], [-0.030, -0.075, 0.016]].map(([x, y, r]) => put(stamp(star(r, 4, 0.36), 0.006, 0.0015), x, y)), ...LANES.map((lane, i) => put(slab(0.420, 0.0145, 0.005, 0.0015), 0, -0.262 - i * 0.0235, lane, 0, 0.35, 0))])];
  };
  const die = new IcosahedronGeometry(0.215, 0), spot = die.getAttribute('position'), at: Vector3Tuple = [0.200, -0.290, 0.200], corners: Vector3[] = [], rims: BufferGeometry[] = [], marks: BufferGeometry[] = [], turn = new Quaternion().setFromAxisAngle(new Vector3(0.5, 0.8, 0.2).normalize(), 0.9), v = (i: number) => new Vector3().fromBufferAttribute(spot, i).applyQuaternion(turn), UP = new Vector3(0, 1, 0), FRONT = new Vector3(0, 0, 1);
  for (let i = 0; i < spot.count; i += 3) { const tri = [v(i), v(i + 1), v(i + 2)], mid = tri[0].clone().add(tri[1]).add(tri[2]).divideScalar(3), q = new Quaternion().setFromUnitVectors(FRONT, mid.clone().normalize()); marks.push(bit(stamp(star(0.036, 3 + (i / 3) % 4, 0.52), 0.006, 0.0015).applyQuaternion(q).translate(mid.x * 1.014, mid.y * 1.014, mid.z * 1.014), GOLD, { at }, 0.76, METAL)); tri.forEach((a, k) => { const b = tri[(k + 1) % 3]; if (corners.some((c, j) => j % 2 === 0 && ((c.distanceTo(a) < 0.001 && corners[j + 1].distanceTo(b) < 0.001) || (c.distanceTo(b) < 0.001 && corners[j + 1].distanceTo(a) < 0.001)))) return; corners.push(a, b); const m = a.clone().add(b).multiplyScalar(0.5 * 0.975); rims.push(bit(new CapsuleGeometry(0.0115, a.distanceTo(b) * 0.955, 4, 10).applyQuaternion(new Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize())).translate(m.x, m.y, m.z), '#7a3fd0', { at }, 0.90, 0.10)); }); }
  return { lean: [-0.12, 0.24, 0], kit: [...card([-0.115, 0.030, -0.045], 0.27, '#8a2450', true), ...card([-0.045, 0.045, -0.016], 0.11, '#1f5560', true), ...card([0.035, 0.050, 0.012], -0.07, '#2c1c5c', false), bit(die.applyQuaternion(turn), '#5a28ac', { at }, 0.88, 0.10), ...rims, ...marks] };
}
/** 三日月の形 */
const crescent = (r: number) => { const s = new Shape(); s.absarc(0, 0, r, 0.7, TAU - 0.7, false); s.absarc(r * 0.42, 0, r * 0.78, TAU - 0.98, 0.98, true); return s; };

/** 積み木：色を塗った木の、段・坂・柱・球。方眼を引いた板に載っている */
function blocks(): Made {
  const box = (w: number, h: number, d: number, tint: string, at: Vector3Tuple, gloss: number, way: number = WOOD.up) => bit(slab(w, h, d, 0.014), tint, { at }, gloss, way), wedge = new Shape(); wedge.moveTo(-0.130, 0); wedge.lineTo(0.130, 0); wedge.lineTo(0.130, 0.215); wedge.closePath();
  return { lean: [0.62, -0.62, 0], kit: [bit(slab(1.10, 0.052, 0.74, 0.014), '#e8dcc0', { at: [0, -0.026, 0] }, 0.10, WOOD.across), ...Array.from({ length: 9 }, (_, i) => bit(slab(0.0050, 0.003, 0.70, 0.001), '#6a5a86', { at: [-0.480 + i * 0.120, 0.0015, 0] }, 0.15)), ...Array.from({ length: 6 }, (_, i) => bit(slab(1.06, 0.003, 0.0050, 0.001), '#6a5a86', { at: [0, 0.0015, -0.300 + i * 0.120] }, 0.15)),
    ...[0, 1, 2].map(i => box(0.128, 0.115 * (i + 1), 0.25, '#7fe3ea', [-0.415 + i * 0.130, 0.0575 * (i + 1), -0.165], 0.15 + i * 0.07)), box(0.25, 0.36, 0.25, '#f7cf1c', [0.005, 0.18, -0.165], 0.23), box(0.24, 0.045, 0.27, '#f7ead0', [0.005, 0.383, -0.165], 0.33, WOOD.across), box(0.235, 0.205, 0.235, '#f2562c', [0.365, 0.103, 0.165], 0.40), bit(stamp(wedge, 0.24, 0.010), '#2fd07c', { at: [0.030, 0.006, 0.165] }, 0.19, WOOD.across), bit(lathe([[0.001, 0], [0.074, 0], [0.084, 0.010], [0.084, 0.420], [0.074, 0.430], [0.001, 0.430]], 30), '#b38cf0', { at: [0.385, 0, -0.180] }, 0.28, WOOD.up), bit(new SphereGeometry(0.084, 28, 20), LANES[3], { at: [-0.330, 0.084, 0.200] }, 0.36, WOOD.up), bit(new CylinderGeometry(0.0085, 0.0085, 0.290, 10), '#d8b078', { at: [0.005, 0.545, -0.165] }, 0.2, WOOD.up), bit(strap([[0.012, 0.655, -0.165], [0.060, 0.652, -0.150], [0.115, 0.640, -0.168], [0.165, 0.636, -0.155]], 0.105, 0.005, (_, to) => to.set(0, 0, 1), 16), LANES[0], {}, 0.2, CLOTH), bit(new SphereGeometry(0.015, 12, 10), GOLD, { at: [0.005, 0.693, -0.165] }, 0.76, METAL)] };
}

/** 粒の入ったびん：ガラスの中で渦を巻く光の粒が、口からあふれている */
function jar(): Made {
  const dots = Array.from({ length: 46 }, (_, i) => { const k = i / 46, a = i * 2.4, wide = k < 0.50 ? 0.185 * Math.sqrt(dice(i, 3)) : 0.075 + 0.36 * (k - 0.50), y = -0.375 + k * 1.02; return { at: [Math.cos(a) * wide, y, Math.sin(a) * wide * 0.7] as Vector3Tuple, r: 0.011 + 0.015 * dice(i, 1), hue: [...LANES, '#ff9ed6'][i % 5] }; });
  const body: [number, number][] = [[0.001, -0.462], [0.222, -0.462], [0.252, -0.448], [0.264, -0.410], [0.264, -0.030], [0.250, 0.020], [0.214, 0.055], [0.206, 0.080], [0.210, 0.105], [0.234, 0.112], [0.240, 0.124], [0.234, 0.136], [0.204, 0.134], [0.194, 0.110], [0.194, 0.070], [0.236, 0.016], [0.248, -0.030], [0.248, -0.400], [0.236, -0.436], [0.001, -0.444]];
  return { lean: [0.10, 0, 0.06], glass: [bit(lathe(body, 60), '#a8dcea', {}, 0.96, 0.1)], glow: dots.map(({ at, r, hue }) => bit(new SphereGeometry(r, 12, 8), hue, { at })), mist: dots.map(({ at, r, hue }) => ({ at, size: r * 4.6, hue, power: 0.55 })),
    kit: [bit(band(0.2655, 0.170, 0.0035, 60, -1.25, 2.5), '#efe2c4', { at: [0, -0.225, 0] }, 0.14), ...LANES.map((lane, i) => bit(band(0.2685, 0.0185, 0.0020, 60, -1.12, 2.24), lane, { at: [0, -0.185 - i * 0.0265, 0] }, 0.3)), ...[0, 1, 2].map(i => bit(new TorusGeometry(0.2135 + 0.003 * (i % 2), 0.0095, 8, 60).rotateX(HALF), '#c9a468', { at: [0, 0.066 + i * 0.0155, 0] }, 0.1, CLOTH)), bit(taper([[0.10, 0.080, 0.195], [0.150, 0.010, 0.235], [0.135, -0.050, 0.275]], () => 0.0055, 16, 8), '#c9a468', {}, 0.1, CLOTH), bit(plate(0.085, 0.115, 0.010, 0.020, 0.003), '#d8b078', { at: [0.128, -0.110, 0.282], turn: [0.05, 0.40, 0.14] }, 0.2, SKIN), bit(lathe([[0.001, -0.070], [0.176, -0.070], [0.198, 0.045], [0.190, 0.058], [0.001, 0.060]], 40), '#c08a52', { at: [0.310, -0.385, 0.140], turn: [0.55, 0, -0.95], size: [0.56, 0.56, 0.56] }, 0.16, SKIN)] };
}

/** 背包の中身。どれも、縦か横の長いほうが 1 に収まる大きさで、正面を向いている */
export async function finds(looks: Looks, rest: () => Promise<void>) {
  const print = { chapter: 2 }, tool = looks.tool(print), lit = gel({ ...print, lamp: true }), clear = looks.glass(print), list: Record<string, Group> = {};
  const all = { book, shield, cards, blocks, jar, ...(await oddments(rest)) };
  for (const [name, make] of Object.entries(all)) {
    const { kit, glow, glass, mist, lean = [0, 0, 0], part } = make(), inner = new Group(), one = new Group(); inner.add(solid(fuse(kit), part ? looks.tool(print, part) : tool)); if (glow) inner.add(solid(fuse(glow), lit));
    if (mist) inner.add(halos(mist, print)); if (glass) { const shell = solid(fuse(glass), clear); shell.castShadow = false; shell.renderOrder = 6; inner.add(shell); } inner.rotation.set(...lean); one.add(inner); list[name] = one; await rest();
  }
  return list as Record<keyof typeof all, Group>;
}
export type Finds = Awaited<ReturnType<typeof finds>>;
