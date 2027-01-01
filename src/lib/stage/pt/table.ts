import { BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, Group, NoColorSpace, TorusGeometry, type Vector3Tuple } from 'three';
import { bit, fuse, lathe, loft, slab, solid, taper } from '../parts';
import { mix, noise, ramp } from '../maths';
import { ring, TAU } from '../kirby/kit';
import { mesh, plank } from './kit';
import { TABLE } from './plan';
import type { Skins } from './skins';

const { wide: W, deep: D, high: H } = TABLE;
/** 壁ぎわの、細長い机。x は右、z は手前（壁が z = 0） */
function console_(skin: Skins) {
  const all = new Group(), wood = '#d6c2b2', mid = D / 2 + 0.012, leg = lathe([[0.0005, 0], [0.014, 0], [0.019, 0.012], [0.020, 0.026], [0.014, 0.036], [0.013, 0.05], [0.021, 0.30], [0.024, 0.44], [0.023, 0.51], [0.016, 0.535], [0.024, 0.545], [0.026, 0.558], [0.022, 0.572], [0.0005, 0.574]], 20);
  const uv = leg.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.14, uv.getY(i) * 0.57);
  const spots: [number, number][] = [[-W / 2 + 0.07, 0.062], [W / 2 - 0.07, 0.062], [-W / 2 + 0.07, D - 0.038], [W / 2 - 0.07, D - 0.038]], legs = spots.map(([x, z]) => { const one = leg.toNonIndexed().translate(x, 0, z); one.setAttribute('color', bit(one, wood).getAttribute('color')); return one; });
  all.add(mesh([plank(W, 0.026, D, { at: [0, H - 0.013, mid] }, wood, 0.009), plank(W - 0.05, 0.016, D - 0.04, { at: [0, H - 0.034, mid] }, wood, 0.007), plank(W - 0.15, 0.115, 0.02, { at: [0, H - 0.10, D - 0.036] }, wood), plank(W - 0.15, 0.115, 0.02, { at: [0, H - 0.10, 0.058] }, wood), ...[-1, 1].map(s => plank(0.02, 0.115, D - 0.12, { at: [s * (W / 2 - 0.066), H - 0.10, mid] }, wood)),
    ...spots.map(([x, z]) => plank(0.05, H - 0.61, 0.05, { at: [x, (H + 0.532) / 2, z] }, wood, 0.005)), plank(0.52, 0.086, 0.014, { at: [0, H - 0.10, D - 0.022] }, wood, 0.006), plank(0.47, 0.044, 0.008, { at: [0, H - 0.10, D - 0.014] }, wood, 0.004), ...legs], skin.wood));
  const pull = lathe([[0.012, 0], [0.012, 0.003], [0.005, 0.006], [0.005, 0.014], [0.012, 0.020], [0.013, 0.026], [0.0005, 0.031]], 20).rotateX(Math.PI / 2); all.add(solid(fuse([-1, 1].map(s => bit(pull, '#9a7c43', { at: [s * 0.15, H - 0.10, D - 0.01] }, 0.62, 1))), skin.bits)); return all;
}
/** 目覚まし付きのラジオ。数字は、赤い 7 本の棒 */
function radio(skin: Skins) {
  const all = new Group(), ink = document.createElement('canvas'), map = new CanvasTexture(ink), brown = '#1b120c'; ink.width = 256; ink.height = 96; map.flipY = true; map.colorSpace = NoColorSpace;
  const on = [0x77, 0x12, 0x5d, 0x5b, 0x3a, 0x6b, 0x6f, 0x52, 0x7f, 0x7b];
  const say = (text: string) => {
    const g = ink.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, 256, 96); const digits = [...text.replace(':', '')].map(Number), put = (x: number, d: number) => { const bar = (x0: number, y0: number, w: number, h: number, bit_: number) => { const lit = d >= 0 && on[d] & bit_; g.fillStyle = lit ? '#ff2a14' : '#1c0503'; g.beginPath(); if (w > h) { g.moveTo(x0, y0 + h / 2); g.lineTo(x0 + h / 2, y0); g.lineTo(x0 + w - h / 2, y0); g.lineTo(x0 + w, y0 + h / 2); g.lineTo(x0 + w - h / 2, y0 + h); g.lineTo(x0 + h / 2, y0 + h); } else { g.moveTo(x0 + w / 2, y0); g.lineTo(x0 + w, y0 + w / 2); g.lineTo(x0 + w, y0 + h - w / 2); g.lineTo(x0 + w / 2, y0 + h); g.lineTo(x0, y0 + h - w / 2); g.lineTo(x0, y0 + w / 2); } g.fill(); };
      bar(x + 5, 12, 34, 8, 0x40); bar(x, 17, 8, 30, 0x20); bar(x + 36, 17, 8, 30, 0x10); bar(x + 5, 44, 34, 8, 0x08); bar(x, 49, 8, 30, 0x04); bar(x + 36, 49, 8, 30, 0x02); bar(x + 5, 76, 34, 8, 0x01); };
    while (digits.length < 4) digits.unshift(-1); g.setTransform(1, 0, -0.08, 1, 8, 0); [12, 66, 140, 194].forEach((x, i) => put(x, digits[i])); g.fillStyle = '#ff2a14'; for (const y of [32, 60]) g.fillRect(120, y, 9, 9); g.setTransform(1, 0, 0, 1, 0, 0); map.needsUpdate = true;
  };
  const face = slab(0.142, 0.054, 0.004, 0.001), dial = skin.dial(map); say('23:59');
  all.add(solid(fuse([bit(slab(0.27, 0.105, 0.15, 0.012), brown, { at: [0, 0.060, 0] }, 0.52), bit(slab(0.252, 0.088, 0.008, 0.004), '#0a0908', { at: [0, 0.060, 0.075] }, 0.86), bit(slab(0.262, 0.004, 0.012, 0.002), '#b9a988', { at: [0, 0.108, 0.072] }, 0.75, 1), bit(slab(0.262, 0.004, 0.012, 0.002), '#b9a988', { at: [0, 0.0125, 0.072] }, 0.75, 1),
    ...[0, 1, 2, 3, 4, 5, 6].map(i => bit(slab(0.0016, i % 3 ? 0.010 : 0.016, 0.002, 0.0005), '#d9c79a', { at: [0.040 + i * 0.0115, 0.080, 0.0795] }, 0.3)), bit(slab(0.0022, 0.034, 0.003, 0.0008), '#c23a22', { at: [0.066, 0.076, 0.0800] }, 0.4), bit(new CylinderGeometry(0.016, 0.017, 0.014, 28).rotateX(Math.PI / 2), '#a8997a', { at: [0.088, 0.038, 0.084] }, 0.72, 1), bit(new CylinderGeometry(0.010, 0.011, 0.012, 24).rotateX(Math.PI / 2), '#a8997a', { at: [0.050, 0.038, 0.083] }, 0.72, 1), ...[-1, 1].map(s => bit(slab(0.03, 0.01, 0.12, 0.004), '#0b0a09', { at: [s * 0.1, 0.005, 0] }, 0.3))]), skin.bits));
  const glass = mesh(face, dial, false); glass.position.set(-0.052, 0.060, 0.0795); all.add(glass); return { all, say };
}
/** 黒い電話。受話器だけ、別に動かせる */
function phone(skin: Skins) {
  const all = new Group(), black = '#070605', body = loft(26, 44, (t, a) => {
    if (t === 0 || t === 1) return [0, t ? 0.128 : 0, t ? -0.028 : 0]; const k = (t - 1 / 26) / (24 / 26), [c, s] = ring(a, mix(5, 3.4, k)), y = 0.128 * ramp(0, 1, k * 0.98 + 0.01) * 0.4 + 0.128 * k * 0.6, u = ramp(0.06, 0.92, k), w = mix(0.112, 0.062, u) + 0.004 * Math.sin(k * Math.PI), d = mix(0.106, 0.040, u); return [c * w, y, s * d - 0.030 * u];
  });
  const plate = new Group(), wheel = bit(new TorusGeometry(0.0325, 0.0105, 10, 48).scale(1, 1, 0.24), '#8b8172', { at: [0, 0, 0.006] }, 0.72, 1), holes = Array.from({ length: 10 }, (_, i) => { const a = -0.55 + (i / 10) * TAU * 0.84; return bit(new CylinderGeometry(0.0062, 0.0062, 0.002, 18).rotateX(Math.PI / 2), '#8d8570', { at: [Math.cos(a) * 0.0325, Math.sin(a) * 0.0325, 0.0092] }, 0.3); });
  plate.add(solid(fuse([bit(new CylinderGeometry(0.047, 0.050, 0.010, 40).rotateX(Math.PI / 2), black, {}, 0.86), wheel, ...holes, bit(new CylinderGeometry(0.020, 0.020, 0.006, 32).rotateX(Math.PI / 2), '#8f8468', { at: [0, 0, 0.007] }, 0.4), bit(slab(0.004, 0.018, 0.004, 0.001), '#c9beaa', { at: [0.040, -0.024, 0.010], turn: [0, 0, -0.9] }, 0.8, 1)]), skin.bits)); plate.position.set(0, 0.063, 0.056); plate.rotation.x = -0.86;
  const prong = (x: number, z: number) => bit(taper([[x, 0.108, z], [x * 1.02, 0.140, z * 1.02], [x * 1.05, 0.160, z + (z > -0.03 ? 0.010 : -0.010)]], () => 0.0062, 10, 10), black, {}, 0.86);
  all.add(solid(fuse([bit(body, black, {}, 0.88), ...[-0.046, 0.046].flatMap(x => [prong(x, -0.006), prong(x, -0.052)]), bit(slab(0.115, 0.012, 0.02, 0.005), black, { at: [0, 0.128, -0.029] }, 0.86)]), skin.bits), plate);
  const ear = lathe([[0.0005, -0.030], [0.022, -0.030], [0.031, -0.024], [0.033, -0.016], [0.029, -0.006], [0.021, 0.004], [0.012, 0.012], [0.0005, 0.014]], 32), hand = new Group();
  hand.add(solid(fuse([bit(taper([[-0.092, 0.004, 0], [-0.062, 0.020, 0], [0, 0.030, 0], [0.062, 0.020, 0], [0.092, 0.004, 0]], t => 0.0125 + 0.004 * Math.cos((t - 0.5) * Math.PI) ** 2, 34, 18, 0.86), black, {}, 0.9), bit(ear, black, { at: [-0.094, 0, 0], turn: [0, 0, -0.16] }, 0.88), bit(ear, black, { at: [0.094, 0, 0], turn: [0, 0, 0.16] }, 0.88)]), skin.bits)); all.add(hand);
  const coil = (points: Vector3Tuple[], turns: number) => bit(taper(Array.from({ length: turns * 9 + 1 }, (_, i) => { const t = i / (turns * 9), k = t * (points.length - 1), j = Math.min(points.length - 2, Math.floor(k)), f = k - j, a = i / 9 * TAU, r = 0.0062; return [mix(points[j][0], points[j + 1][0], f) + Math.sin(a) * r * 0.3, mix(points[j][1], points[j + 1][1], f) + Math.cos(a) * r, mix(points[j][2], points[j + 1][2], f) + Math.sin(a) * r] as Vector3Tuple; }), () => 0.0019, turns * 14, 6), black, {}, 0.6);
  const cords = [[[-0.10, 0.135, 0.0], [-0.135, 0.05, 0.03], [-0.14, 0.010, 0.05], [-0.11, 0.010, 0.0], [-0.09, 0.016, -0.05]], [[-0.10, 0.012, 0.06], [-0.18, 0.009, 0.10], [-0.25, 0.009, 0.075], [-0.30, 0.012, 0.045], [-0.315, 0.02, 0.03]], [[-0.10, 0.012, 0.06], [-0.15, 0.010, 0.10], [-0.20, 0.05, 0.10], [-0.215, 0.16, 0.055], [-0.212, 0.262, 0.012]]].map((line, i) => { const one = solid(coil(line as Vector3Tuple[], i ? 24 : 22), skin.bits); all.add(one); return one; });
  return { all, /** off：受話器が、外れて、横に置いてある。held：左に座ったうさぎが、耳に当てている */ rest(off: boolean, held = false) { cords[0].visible = !off; cords[1].visible = off && !held; cords[2].visible = held; if (held) { hand.position.set(-0.205, 0.352, 0.0); hand.rotation.set(0.10, 0.25, Math.PI / 2 + 0.16); } else if (off) { hand.position.set(-0.30, 0.034, -0.02); hand.rotation.set(-0.04, 1.02, 0.02); } else { hand.position.set(0, 0.168, -0.029); hand.rotation.set(0, 0, 0); } } };
}
/** 紙袋。両わきに折りこみのある、立てた袋。口は、少し開いて、よれている */
function sack(skin: Skins) {
  const all = new Group(), high = 0.262, rows = 44, sides = [14, 10, 22, 10, 14], round = sides.reduce((a, b) => a + b), [w, d] = [0.082, 0.050], spot: number[] = [], uv: number[] = [], index: number[] = [], path: [number, number, number, number][] = []; let far = 0;
  // 横の道：うしろの真ん中から、右わき・前・左わきを回って、うしろへ戻る。わきは、真ん中が内へ折れる（tuck）
  const line: [number, number, number][] = [[0, -d, 0], [w, -d, 0], [w, d, 1], [-w, d, 0], [-w, -d, 1], [0, -d, 0]]; sides.forEach((many, k) => { const [a, b] = [line[k], line[k + 1]], long = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let i = 0; i < many + +(k === 4); i++) { const f = i / many; path.push([mix(a[0], b[0], f), mix(a[1], b[1], f), b[2] * (1 - Math.abs(f - 0.5) * 2), far + f * long]); } far += long; });
  for (let j = 0; j <= rows; j++) for (const [x, z, fold, u] of path) {
    const t = j / rows, rim = ramp(0.84, 1, t), q = u * 9, n = (noise(q * 1.3 + 9, t * 5, 3) - 0.5) * 0.015 * ramp(0, 0.3, t) + (noise(q * 4 + 5, t * 12, 7) - 0.5) * 0.006 * ramp(0, 0.12, t), open = 1 + 0.10 * rim - 0.05 * Math.sin(t * Math.PI);
    spot.push((x - Math.sign(x) * fold * 0.024 * ramp(0.10, 0.80, t)) * open + n * Math.sign(x) * Math.min(1, Math.abs(x) / w) + 0.008 * t * t, 0.002 + high * t + rim * (0.007 * Math.sin(q * 3 + 1) + 0.003 * Math.sin(q * 9)), z * open + n * 1.3 * (Math.abs(z) > d * 0.98 ? Math.sign(z) : 0) - 0.008 * t * t); uv.push(u, t * high);
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < round; i++) { const a1 = j * (round + 1) + i, b1 = a1 + round + 1; index.push(a1, b1, a1 + 1, a1 + 1, b1, b1 + 1); }
  const shape = new BufferGeometry(), put = (name: string, list: number[], n: number) => shape.setAttribute(name, new BufferAttribute(new Float32Array(list), n)); put('position', spot, 3); put('uv', uv, 2); put('color', new Array(spot.length).fill(1), 3); shape.setIndex(index); shape.computeVertexNormals(); all.add(mesh(shape, skin.paper)); return all;
}
/** 机と、その上の物。場所は、机の真ん中から（x は右、z は手前） */
export function table(skin: Skins) {
  const all = new Group(), desk = console_(skin), clock = radio(skin), call = phone(skin), bag = sack(skin); clock.all.position.set(-0.46, H, 0.21); clock.all.rotation.y = 0.16; call.all.position.set(0.42, H, 0.23); call.all.rotation.y = -0.22; call.rest(false); bag.position.set(-0.10, H, 0.19); bag.rotation.y = -0.28;
  all.add(desk, clock.all, call.all, bag); return { all, clock, call, bag };
}
