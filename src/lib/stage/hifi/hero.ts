import { Group, MeshBasicMaterial, Shape, Vector3, type Vector3Tuple } from 'three';
import { doll, type Stance } from '../doll';
import { limb } from '../limb';
import { clamp, mix } from '../maths';
import { loft, slab, sole } from '../parts';
import { strip } from '../strip';
import { guitar } from './guitar';
import { radio } from './head';
import { discard, drawn, join, outline, piece } from './ink';
import { PAINT, type Hue } from './paint';
import { ball, pill, plate, sleeve } from './shapes';
import type { Toon } from './toon';

const [THIGH, SHIN, UPPER, FORE] = [0.33, 0.33, 0.235, 0.225];
/** ギターの持ち方。at：胴の真ん中（腰から見た場所）、tilt・yaw：棹の上がり方と向き。fret：左手の場所、strum：右手の振り下ろし（0 で上、1 で下）、swing：右手を頭の上まで振り上げる強さ */
export interface Grip { at: Vector3Tuple; tilt: number; yaw: number; fret: number; strum: number; swing?: number }
export const GRIP: Grip = { at: [0.055, 0.045, -0.185], tilt: 0.36, yaw: 0.16, fret: 0.35, strum: 0.4 };

/** 布の帯（首巻きの端）に、塗りと線のための値を足す */
function ribbon(hue: Hue, toon: Toon) {
  const one = strip(16, 5), many = one.shape.getAttribute('position').count, [lit, dark] = PAINT[hue], fill = (v: number[]) => { const list = new Float32Array(many * 3); for (let i = 0; i < many; i++) list.set(v, i * 3); return list; }, attr = one.shape.getAttribute('position').clone();
  attr.array = fill(lit); one.shape.setAttribute('color', attr); for (const [name, v] of [['dark', dark], ['feel', [0, 0, 1]]] as const) { const next = attr.clone(); next.array = fill([...v]); one.shape.setAttribute(name, next); } one.shape.setAttribute('soft', one.shape.getAttribute('normal') ?? attr); return { one, mesh: drawn(one.shape, toon) };
}

/** ラジカセの頭の兔。赤いラッパの耳と、赤い首巻き。背は 1.6 m（耳は別）、前は -z、足もとが原点 */
export function hero(toon: Toon) {
  const body = new Group(), { head, eyes, ears } = radio(toon), quiet = new MeshBasicMaterial({ visible: false });
  // 上着：短くて、裾に黄色い線。前は開いて、中は白い
  const trunk = (rows: [number, number, number][], hue: Hue, bold = 1.15) => piece(loft(rows.length - 1, 26, (t, a) => { const [r, y, flat] = rows[Math.round(t * (rows.length - 1))], w = a * Math.PI * 2; return [Math.cos(w) * r, y, -Math.sin(w) * r * flat]; }), hue, {}, { bold, fold: 0 });
  body.add(drawn(join([
    trunk([[0.001, 0.420, 1], [0.090, 0.415, 0.86], [0.158, 0.385, 0.78], [0.182, 0.330, 0.76], [0.176, 0.250, 0.78], [0.170, 0.170, 0.80], [0.180, 0.105, 0.82], [0.170, 0.100, 0.82], [0.10, 0.11, 0.82]], 'navy'), trunk([[0.150, 0.150, 0.82], [0.148, 0.070, 0.84], [0.152, 0.000, 0.88], [0.138, -0.070, 0.90], [0.070, -0.110, 0.9], [0.001, -0.115, 0.9]], 'dusk'),
    trunk([[0.178, 0.132, 0.82], [0.187, 0.128, 0.82], [0.188, 0.106, 0.82], [0.178, 0.102, 0.82]], 'yellow', 0.6), trunk([[0.150, 0.066, 0.86], [0.159, 0.062, 0.86], [0.160, 0.034, 0.87], [0.150, 0.030, 0.87]], 'orange', 0.6), piece(slab(0.052, 0.044, 0.016, 0.006), 'yellow', { at: [0, 0.048, -0.140] }, { gloss: 1, bold: 0.6 }),
    piece(plate([[-0.050, 0.100], [0.050, 0.100], [0.066, 0.330], [-0.066, 0.330]], 0.010, 0.002), 'cream', { at: [0, 0.006, -0.142], turn: [-0.03, 0, 0] }, { bold: 0.6 }), ...[-1, 1].map(s => piece(plate([[s * 0.052, 0.100], [s * 0.094, 0.102], [s * 0.128, 0.352], [s * 0.066, 0.336]], 0.012, 0.003), 'navy', { at: [0, 0.006, -0.146], turn: [-0.03, s * -0.10, 0] }, { bold: 0.8 })),
    // 首巻きの輪と、結び目のピック
    piece(loft(30, 12, (t, a) => { const w = t * Math.PI * 2, v = a * Math.PI * 2, r = 0.128 + 0.036 * Math.cos(v) + 0.006 * Math.sin(w * 5); return [Math.cos(w) * r * 1.06, 0.432 + 0.040 * Math.sin(v) - 0.030 * Math.sin(w) * -1 * 0.8 + 0.006 * Math.sin(w * 4 + 1), -Math.sin(w) * r * 0.98]; }), 'red', {}, { bold: 1.1, fold: 0 }), piece(loft(30, 10, (t, a) => { const w = t * Math.PI * 2, v = a * Math.PI * 2, r = 0.118 + 0.028 * Math.cos(v); return [Math.cos(w) * r * 1.06, 0.476 + 0.026 * Math.sin(v) - 0.018 * Math.cos(w * 2 + 0.6), -Math.sin(w) * r]; }), 'red', {}, { bold: 0.9, fold: 0 }),
    piece(plate(pick(0.052), 0.018, 0.004), 'pink', { at: [0.012, 0.404, -0.182], turn: [-0.16, 0, 0.10] }, { gloss: 1, bold: 0.8 }), piece(plate(mini(0.030), 0.004, 0), 'cream', { at: [0.012, 0.402, -0.194], turn: [-0.16, 0, 0.10] }, { glow: 1, bold: 0, fold: 0 }),
  ]), toon)); 
  const band = (r: number, y: number, hue: Hue, high = 0.022) => piece(sleeve([[r - 0.012, y], [r, y - 0.002], [r + 0.001, y - high], [r - 0.012, y - high - 0.002]], 18), hue, {}, { bold: 0.7, fold: 0 });
  const upper = () => join([piece(sleeve([[0.001, 0.070], [0.040, 0.062], [0.066, 0.036], [0.076, -0.010], [0.070, -0.09], [0.066, -UPPER - 0.02]], 18), 'navy', {}, { bold: 1.1, fold: 0 })]), fore = () => join([piece(ball(0.066, 18, 12), 'navy', {}, { bold: 1.0, fold: 0 }), piece(sleeve([[0.064, 0.01], [0.068, -0.06], [0.076, -0.120], [0.060, -0.124]], 18), 'navy', {}, { bold: 1.1, fold: 0 }), band(0.079, -0.104, 'yellow'), piece(sleeve([[0.040, -0.10], [0.036, -0.16], [0.040, -FORE - 0.01]], 14), 'cream', {}, { bold: 0.9, fold: 0 })]);
  // 手袋：太い指が 3 本と、親指。甲に 3 本の縫い目
  const hand = (s: number, grip: boolean) => join([piece(ball(0.058, 18, 14), 'cream', { at: [0, -0.040, 0], size: [1.0, 1.08, 0.72] }, { bold: 1.05, fold: 0 }), band(0.050, 0.012, 'cream', 0.026), ...[-1, 0, 1].map(i => piece(pill(0.0205, grip ? 0.030 : 0.044), 'cream', { at: [i * 0.034, grip ? -0.090 : -0.106 + Math.abs(i) * 0.008, grip ? -0.022 : -0.004], turn: [grip ? 0.9 : 0.1, 0, i * 0.16] }, { bold: 0.95, fold: 0 })), piece(pill(0.0205, 0.034), 'cream', { at: [s * -0.058, -0.052, -0.016], turn: [0.3, 0, s * -0.75] }, { bold: 0.95, fold: 0 }), ...[-1, 0, 1].map(i => piece(slab(0.0055, 0.034, 0.004, 0.002), 'ink', { at: [i * 0.020, -0.040, 0.041] }, { bold: 0, fold: 0 })), ...(grip && s > 0 ? [piece(plate(pick(0.030), 0.008, 0.002), 'yellow', { at: [-0.052, -0.098, -0.036], turn: [0, 0.5, 0.4] }, { bold: 0.7 })] : [])]);
  const arms = [-1, 1].map(s => limb(UPPER, FORE, upper(), fore(), hand(s, true).scale(1.18, 1.18, 1.18), toon.fill)) as Pair;
  const shoe = () => join([
    piece(loft(14, 18, (t, a) => { const w = a * Math.PI * 2, k = Math.sin(Math.PI * clamp(0.04 + t * 0.92)) ** 0.42, wide = (0.060 + 0.018 * Math.min(1, t * 1.6)) * k, high = (0.074 - 0.022 * t) * k, y = Math.sin(w); return [Math.cos(w) * wide, y > 0 ? y * high : y * 0.022, 0.066 - t * 0.262]; }), 'red', { at: [0, 0.006, 0] }, { bold: 1.15, fold: 0 }), piece(sleeve([[0.050, 0.108], [0.066, 0.104], [0.068, 0.050], [0.060, 0.02]], 18), 'red', { at: [0, 0, 0.004] }, { bold: 1, fold: 0 }), band(0.070, 0.112, 'yellow', 0.018),
    piece(loft(9, 20, (t, a) => { const w = a * Math.PI * 2, k = Math.sqrt(Math.max(0.0001, 1 - t * t)), y = Math.sin(w); return [Math.cos(w) * 0.0855 * k, 0.004 + (y > 0 ? y * 0.066 : y * 0.022) * k, -0.128 - t * 0.092]; }), 'cream', {}, { bold: 1, fold: 0 }), piece(sole(0.310, 0.176, 0.040), 'cream', { at: [0, -0.006, -0.066] }, { bold: 1.1 }), piece(sole(0.316, 0.182, 0.014), 'red', { at: [0, -0.034, -0.066] }, { bold: 0.8 }), ...[0, 1, 2].map(i => piece(pill(0.0078, 0.058), 'yellow', { at: [0, 0.080 - i * 0.017, -0.046 - i * 0.026], turn: [0, 0, Math.PI / 2 + (i % 2 ? 0.22 : -0.22)] }, { bold: 0.5, fold: 0 })), ...[-1, 1].map(s => piece(plate([[0, 0.03], [0.018, 0], [0, -0.03], [-0.018, 0]], 0.004, 0), 'yellow', { at: [s * 0.0655, 0.050, 0.000], turn: [0, Math.PI / 2, 0.5] }, { glow: 0, bold: 0.4 })),
  ]);
  const leg = () => limb(THIGH, SHIN, join([piece(sleeve([[0.080, 0.05], [0.088, -0.03], [0.079, -0.15], [0.062, -THIGH - 0.01]], 18), 'dusk', {}, { bold: 1.1, fold: 0 })]), join([piece(ball(0.062, 18, 12), 'dusk', {}, { bold: 1, fold: 0 }), piece(slab(0.080, 0.074, 0.018, 0.010), 'yellow', { at: [0, -0.004, -0.058] }, { bold: 0.7 }), piece(sleeve([[0.061, 0.01], [0.057, -0.10], [0.053, -0.20], [0.066, -0.246], [0.044, -0.252]], 18), 'dusk', {}, { bold: 1.1, fold: 0 }), piece(sleeve([[0.046, -0.24], [0.044, -SHIN - 0.02]], 14), 'cream', {}, { bold: 0.9, fold: 0 })]), shoe().scale(1.16, 1.12, 1.16), toon.fill);
  const legs = [leg(), leg()] as Pair, base = doll({ body, head, arms, legs, ear: quiet, shoulder: [0.168, 0.330, 0], hang() {} }), axe = guitar(toon); for (const one of [...arms, ...legs]) outline(one.root, toon); body.add(axe.all);
  const tails = [ribbon('red', toon), ribbon('red', toon)]; tails.forEach(one => { one.mesh.frustumCulled = false; one.mesh.traverse(o => (o.frustumCulled = false)); body.add(one.mesh); });
  const [w, inv] = [new Vector3(), new Vector3()];
  return {
    all: base.all, body, head, axe, hands: arms.map(one => one.tip) as [Group, Group],
    /** 姿勢と、ギターの持ち方。beat は、いまの拍（目と耳と首巻きが、これに合わせて動く） */
    pose(p: Stance, g: Grip | null, beat: number, time: number) {
      axe.all.visible = !!g;
      if (g) {
        axe.all.position.set(...g.at); axe.all.rotation.set(0, g.yaw, Math.PI - g.tilt, 'YXZ'); axe.all.updateMatrix(); body.position.set(...p.hip); body.rotation.set(-p.lean, -p.twist, -p.roll, 'YXZ'); body.updateMatrix();
        const put = (at: Vector3Tuple, up: number, near: number): Vector3Tuple => { w.set(...at).applyMatrix4(axe.all.matrix); w.y += up; w.z += near; w.applyMatrix4(body.matrix); return [w.x, w.y, w.z]; };
        const pluck = put(axe.pluck(g.strum), 0.02, 0.0), k = g.swing ?? 0; if (k) { w.set(0.40, 0.70, -0.06).applyMatrix4(body.matrix); const arc = Math.sin(Math.PI * k); for (let i = 0; i < 3; i++) pluck[i] = mix(pluck[i], w.getComponent(i), k); pluck[0] += 0.16 * arc; pluck[2] -= 0.10 * arc; }
        p = { ...p, hands: [put(axe.fret(g.fret), -0.012, 0.012), pluck] };
      }
      base.pose(p, time); const f = beat - Math.floor(beat), punch = Math.min(1, f / 0.07) * Math.exp(-f * 5);
      eyes.forEach(one => { one.scale.setScalar(1 + 0.10 * punch); one.position.z = -0.122 - 0.016 * punch; });
      ears.forEach((one, i) => { const s = i ? 1 : -1; one.rotation.set(-0.06 + p.wind[2] * 0.5 + 0.10 * punch, s * -0.12, s * -(0.20 + 0.07 * punch) - p.wind[0] * 0.35 + 0.05 * Math.sin(time * 2.1 + i)); one.scale.set(1 + 0.05 * punch, 1 + 0.07 * punch, 1); });
      // 首巻きの端は、後ろの結び目から、風のほうへ流れる
      inv.set(...p.wind).applyQuaternion(body.quaternion.clone().invert()); tails.forEach(({ one }, i) => { const s = i ? 1 : -1; one.bend([0.030 * s, 0.440, 0.128], 0.62 + 0.10 * i, (t, out) => out.set(inv.x * (1 + 0.2 * i) + 0.16 * Math.sin(time * 5.2 - t * 5.6 + i * 1.4), mix(-0.10, -0.42, t) + inv.y + 0.26 * Math.sin(time * 6.1 - t * 6.4 + i), 0.42 + inv.z), (_, out) => out.set(0.24 * s, 1, 0.1), t => 0.074 + 0.070 * t, t => 0.012 * Math.sin(t * 7 + i * 2 - time * 5)); one.shape.setAttribute('soft', one.shape.getAttribute('normal')); });
    },
    drop() { discard(base.all); quiet.dispose(); },
  };
}
type Pair = [ReturnType<typeof limb>, ReturnType<typeof limb>];
export type Hero = ReturnType<typeof hero>;
/** ギターのピックの形（下がとがった、丸い三角） */
function pick(r: number) { const s = new Shape(); s.moveTo(0, -r * 1.12); s.bezierCurveTo(r * 0.55, -r * 0.66, r * 1.10, r * 0.20, r * 0.92, r * 0.62); s.bezierCurveTo(r * 0.72, r * 0.98, -r * 0.72, r * 0.98, -r * 0.92, r * 0.62); s.bezierCurveTo(-r * 1.10, r * 0.20, -r * 0.55, -r * 0.66, 0, -r * 1.12); return s; }
/** 小さな兔の印 */
function mini(r: number) { const s = new Shape(); s.moveTo(0, -r); s.bezierCurveTo(r * 0.9, -r, r * 1.0, r * 0.1, r * 0.52, r * 0.22); s.lineTo(r * 0.62, r * 1.1); s.quadraticCurveTo(r * 0.36, r * 1.5, r * 0.14, r * 1.1); s.lineTo(r * 0.10, r * 0.34); s.lineTo(-r * 0.10, r * 0.34); s.lineTo(-r * 0.14, r * 1.1); s.quadraticCurveTo(-r * 0.36, r * 1.5, -r * 0.62, r * 1.1); s.lineTo(-r * 0.52, r * 0.22); s.bezierCurveTo(-r * 1.0, r * 0.1, -r * 0.9, -r, 0, -r); return s; }
