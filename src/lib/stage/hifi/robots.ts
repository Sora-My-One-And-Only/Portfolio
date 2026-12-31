import { type BufferGeometry, Group } from 'three';
import { dice } from '../maths';
import { loft, slab, taper } from '../parts';
import { discard, drawn, join, piece } from './ink';
import type { Hue } from './paint';
import { ball, pill, plate, ring, rod, sleeve } from './shapes';
import type { Toon } from './toon';

/** 見た目。kind は頭の形：0 横長のラジオ、1 丸い目覚まし、2 縦長の携帯ラジオ */
export interface Look { body: Hue; trim: Hue; face?: Hue; eyes?: Hue; kind?: 0 | 1 | 2 }
/** 頭だけの部品（客席の列は、これをたくさん並べて 1 つの形にする）。真ん中が原点、前は -z */
export function skull({ body, trim, face = 'cream', eyes = 'ink', kind = 0 }: Look, bold = 1) {
  const all: BufferGeometry[] = [], put = (...p: Parameters<typeof piece>) => all.push(piece(...p)), [W, H, D] = [[0.54, 0.34, 0.24], [0.42, 0.42, 0.24], [0.34, 0.50, 0.22]][kind], F = -D / 2, glow = eyes !== 'ink' ? 1 : 0;
  if (kind === 1) { put(rod(W / 2, D, W / 2, 28).rotateX(Math.PI / 2), body, {}, { bold: 1.2 * bold }); put(ring(W / 2 - 0.012, 0.022, 34), trim, { at: [0, 0, F] }, { bold: 0.9 * bold, fold: 0, gloss: 1 }); put(rod(W / 2 - 0.03, 0.02, W / 2 - 0.03, 28).rotateX(Math.PI / 2), face, { at: [0, 0, F - 0.004] }, { bold: 0.3 * bold }); for (const s of [-1, 1]) { put(ball(0.075, 16, 10), trim, { at: [s * 0.15, 0.215, 0], size: [1, 0.8, 0.9], turn: [0, 0, s * -0.6] }, { bold: 0.9 * bold, fold: 0, gloss: 1 }); put(rod(0.012, 0.06, 0.012, 6), 'lead', { at: [s * 0.13, 0.17, 0], turn: [0, 0, s * -0.6] }, { bold: 0.5 * bold, fold: 0 }); } }
  else { put(slab(W, H, D, 0.045), body, {}, { bold: 1.2 * bold }); put(slab(W * 0.88, H * 0.82, 0.02, 0.03), face, { at: [0, -H * 0.01, F - 0.004] }, { bold: 0.5 * bold }); put(slab(W * 0.30, 0.03, D * 0.5, 0.01), trim, { at: [-W * 0.18, H / 2 + 0.012, 0] }, { bold: 0.7 * bold }); }
  // 目は、2 つのつまみ
  const [ex, ey, er] = kind === 2 ? [0.075, 0.085, 0.058] : kind === 1 ? [0.085, 0.045, 0.055] : [0.135, 0.045, 0.070];
  for (const s of [-1, 1]) { put(rod(er, 0.036, er * 0.92, 22).rotateX(Math.PI / 2), trim, { at: [s * ex, ey, F - 0.020] }, { bold: 0.8 * bold }); put(rod(er * 0.66, 0.012, er * 0.66, 18).rotateX(Math.PI / 2), eyes, { at: [s * ex, ey, F - 0.040] }, { bold: 0.3 * bold, fold: 0, glow }); if (!glow) put(slab(er * 0.20, er * 0.9, 0.006, 0.002), 'white', { at: [s * ex - 0.004, ey + er * 0.14, F - 0.048], turn: [0, 0, s * 0.3] }, { bold: 0, fold: 0, glow: 1 }); }
  // 口は、選局の目盛り。胴の上の、音の出る穴
  const my = kind === 2 ? -0.045 : -0.085, mw = kind === 2 ? 0.20 : 0.26; put(slab(mw, 0.040, 0.012, 0.008), glow ? 'navy' : 'white', { at: [0, my, F - 0.016] }, { bold: 0.6 * bold }); for (let i = 0; i < 6; i++) put(slab(0.006, i % 2 ? 0.014 : 0.024, 0.004, 0.001), glow ? eyes : 'ink', { at: [(i - 2.5) * mw * 0.15, my, F - 0.024] }, { bold: 0, fold: 0, glow }); put(slab(0.009, 0.050, 0.006, 0.002), 'red', { at: [mw * 0.17, my, F - 0.026] }, { bold: 0, fold: 0, glow: 1 });
  if (kind === 2) for (let i = 0; i < 4; i++) put(slab(0.21, 0.012, 0.008, 0.003), 'ink', { at: [0, -0.110 - i * 0.026, F - 0.014] }, { bold: 0, fold: 0 });
  // 受信の棒
  const side = kind === 1 ? 0 : W * 0.40, tilt = kind === 1 ? 0.2 : 0.42; put(rod(0.010, 0.30, 0.006, 6), 'steel', { at: [side + Math.sin(tilt) * 0.15, H / 2 + Math.cos(tilt) * 0.15, 0.03], turn: [0, 0, -tilt] }, { bold: 0.7 * bold, fold: 0 }); put(ball(0.024, 12, 8), trim, { at: [side + Math.sin(tilt) * 0.30, H / 2 + Math.cos(tilt) * 0.30, 0.03] }, { bold: 0.7 * bold, fold: 0, gloss: 1 });
  return all;
}

/** ラジオの頭のロボット。背は 1.35 m、前は -z、足もとが原点。腕は、肩を軸に回す */
export function robot(toon: Toon, look: Look, { stick = false, legs = true } = {}) {
  const all = new Group(), torso = new Group(), head = new Group(), { body, trim } = look, p = (...q: Parameters<typeof piece>) => piece(...q);
  torso.position.y = 0.34; head.position.set(0, 0.74, 0); head.add(drawn(join(skull(look)), toon));
  torso.add(drawn(join([
    p(sleeve([[0.001, 0.46], [0.13, 0.455], [0.20, 0.42], [0.225, 0.33], [0.215, 0.14], [0.17, 0.02], [0.10, -0.02], [0.001, -0.025]], 26, 0.82), body, {}, { bold: 1.2, fold: 0 }), p(sleeve([[0.214, 0.155], [0.229, 0.150], [0.226, 0.105], [0.206, 0.100]], 26, 0.82), trim, {}, { bold: 0.7, fold: 0 }), p(rod(0.055, 0.12, 0.062, 14), 'lead', { at: [0, 0.50, 0] }, { bold: 0.8, fold: 0 }), ...[0, 1].map(i => p(ring(0.060, 0.010, 20).rotateX(Math.PI / 2), 'steel', { at: [0, 0.485 + i * 0.030, 0] }, { bold: 0.4, fold: 0 })),
    p(rod(0.088, 0.03, 0.088, 24).rotateX(Math.PI / 2), trim, { at: [0, 0.285, -0.178], turn: [0.10, 0, 0] }, { bold: 0.8 }), p(rod(0.066, 0.02, 0.030, 24).rotateX(Math.PI / 2), 'ink', { at: [0, 0.284, -0.194], turn: [0.10, 0, 0] }, { bold: 0.4 }), ...[-1, 0, 1].map(i => p(ball(0.013, 10, 8), i ? 'cream' : 'red', { at: [i * 0.045, 0.054, -0.176] }, { bold: 0.4, fold: 0 })), ...[-1, 1].map(s => p(ball(0.066, 16, 12), trim, { at: [s * 0.235, 0.355, 0] }, { bold: 0.9, fold: 0, gloss: 1 })),
  ]), toon));
  // 腕：肩から下へ、ひじで前へ曲がる
  const arms = [-1, 1].map(s => { const arm = new Group(); arm.position.set(s * 0.262, 0.350, 0); arm.add(drawn(join([p(taper([[0, 0, 0], [s * 0.030, -0.13, 0.010], [s * 0.020, -0.215, -0.040], [0, -0.225, -0.190]], () => 0.034, 16, 12), 'lead', {}, { bold: 0.95, fold: 0 }), p(ball(0.046, 14, 10), trim, { at: [s * 0.022, -0.212, -0.035] }, { bold: 0.7, fold: 0 }), p(sleeve([[0.040, 0.03], [0.058, 0.02], [0.060, -0.05], [0.040, -0.06]], 16).rotateX(Math.PI / 2), body, { at: [0, -0.225, -0.180] }, { bold: 0.9, fold: 0 }), ...[-1, 1].map(k => p(pill(0.019, 0.050), 'cream', { at: [k * 0.030, -0.225, -0.262], turn: [Math.PI / 2, 0, k * -0.3] }, { bold: 0.8, fold: 0 })), ...(stick ? [p(rod(0.013, 0.46, 0.010, 8), 'yellow', { at: [0, -0.120, -0.330], turn: [-0.75, 0, 0] }, { bold: 0.8, fold: 0 }), p(ball(0.020, 10, 8), 'cream', { at: [0, 0.050, -0.490] }, { bold: 0.7, fold: 0 })] : [])]), toon)); torso.add(arm); return arm; });
  torso.add(head); all.add(torso);
  if (legs) all.add(drawn(join([-1, 1].flatMap(s => [p(taper([[s * 0.095, 0.36, 0], [s * 0.115, 0.20, -0.01], [s * 0.115, 0.06, 0]], () => 0.040, 12, 12), 'lead', {}, { bold: 0.95, fold: 0 }), p(loft(8, 16, (t, a) => { const w = a * Math.PI * 2, k = Math.sin(Math.PI * (0.06 + 0.88 * t)) ** 0.5, y = Math.sin(w); return [s * 0.118 + Math.cos(w) * 0.078 * k, 0.012 + Math.max(0, y) * 0.070 * k, 0.075 - t * 0.215]; }), body, {}, { bold: 1, fold: 0 })])), toon));
  return {
    all, torso, head, arms,
    /** 拍に合わせて、うなずく。sway は体の揺れ、lift は左右の腕の上がり方（ラジアン、前へ） */
    nod(beat: number, sway = 1, lift: [number, number] = [0.3, 0.3]) { const f = beat - Math.floor(beat), punch = Math.min(1, f / 0.10) * Math.exp(-f * 3.4), side = Math.sin(beat * Math.PI); torso.scale.set(1 + 0.03 * punch * sway, 1 - 0.05 * punch * sway, 1); torso.rotation.z = 0.05 * side * sway; head.rotation.set(-(0.30 * punch - 0.06) * sway, 0.10 * side * sway, 0.10 * Math.sin(beat * Math.PI + 0.5) * sway); arms.forEach((one, i) => { one.rotation.x = lift[i]; one.rotation.z = (i ? 1 : -1) * 0.12; }); },
    drop: () => discard(all),
  };
}
export type Robot = ReturnType<typeof robot>;

/** 客席：たくさんのロボットの、頭と肩と、上げた腕。1 つの形にまとめて、拍に合わせて跳ねさせる。sticks は、光る棒（別の形にして、手前の人影の上に光らせる） */
export function crowd(toon: Toon, spots: [number, number, number][], hues: readonly Hue[], hue: Hue = 'dusk') {
  const people: BufferGeometry[] = [], sticks: BufferGeometry[] = [];
  spots.forEach(([x, z, size], i) => {
    const kind = Math.floor(dice(i, 3, 7) * 3) as 0 | 1 | 2, turn = (dice(i, 5, 2) - 0.5) * 0.5, hop = [x, z, 0.055 + 0.05 * dice(i, 9, 4), (Math.abs(x) * 0.03 + dice(i, 1, 3) * 0.10) % 1], [W, H] = [[0.54, 0.34], [0.42, 0.42], [0.34, 0.50]][kind], put = (list: BufferGeometry[], shape: BufferGeometry, color: Hue, at: [number, number, number], rot: [number, number, number] = [0, 0, 0], feel: Parameters<typeof piece>[3] = {}) => { const one = piece(shape, color, { at, turn: rot }, feel).scale(size, size, size).rotateY(turn).translate(x, 0, z); one.userData.hop = hop; if (one.userData.line) one.userData.line = null; list.push(one); };
    put(people, kind === 1 ? rod(0.21, 0.22, 0.21, 18).rotateX(Math.PI / 2) : slab(W, H, 0.22, 0.04), hue, [0, 1.06, 0]); put(people, slab(0.44, 0.44, 0.26, 0.10), hue, [0, 0.66, 0]); put(people, rod(0.012, 0.30, 0.008, 5), hue, [W * 0.4 + 0.06, 1.06 + H / 2 + 0.12, 0], [0, 0, -0.42], { fold: 0, bold: 0.7 }); if (kind === 1) for (const s of [-1, 1]) put(people, ball(0.07, 10, 8), hue, [s * 0.14, 1.28, 0], [0, 0, 0], { fold: 0 });
    if (dice(i, 2, 8) < 0.74) { const s = dice(i, 4, 6) > 0.5 ? 1 : -1, lean = s * (0.12 + 0.25 * dice(i, 6, 6)); put(people, pill(0.045, 0.40), hue, [s * 0.30, 1.02, 0], [0, 0, -lean * 0.8], { fold: 0 }); put(people, ball(0.066, 10, 8), hue, [s * 0.30 + Math.sin(lean) * 0.24, 1.28, 0], [0, 0, 0], { fold: 0 }); put(sticks, pill(0.030, 0.34), hues[i % hues.length], [s * 0.30 + Math.sin(lean) * 0.52, 1.52, 0], [0, 0, -lean], { glow: 1, fold: 0, bold: 0.7 }); }
  });
  const all = new Group(); all.add(drawn(join(people), toon), drawn(join(sticks), toon)); return { all, drop: () => discard(all) };
}
/** 星形の、拍の小さなしるし（手拍子や、足拍子のまわりに散る） */
export const spark = (r: number, many = 4, k = 0.32) => plate(Array.from({ length: many * 2 }, (_, i) => { const a = i / many * Math.PI + Math.PI / 2, d = i % 2 ? r * k : r; return [Math.cos(a) * d, Math.sin(a) * d] as [number, number]; }), 0.02, 0.004);
