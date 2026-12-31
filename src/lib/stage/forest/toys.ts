import { BufferAttribute, type BufferGeometry, Color, Mesh, MeshBasicMaterial, Raycaster, Vector3, type Vector3Tuple } from 'three';
import { clay } from '../clay';
import { piece } from '../kirby/kit';
import { clamp, ramp } from '../maths';
import { fuse, lathe, leaf, loft, taper } from '../parts';
import { KIND } from '../weave';

/** 場所（形の中の m）ごとの色 */
export type Tint = (x: number, y: number, z: number) => Color;
/** 形に、色と照りと生地の番号を付ける */
export function coat(shape: BufferGeometry, tint: string | Tint, gloss = 0.14, metal: number = KIND.fur) { const p = shape.getAttribute('position'), many = p.count, paint = new Float32Array(many * 3), uv = new Float32Array(many * 2), one = typeof tint === 'string' ? new Color(tint) : null; for (let i = 0; i < many; i++) { const c = one ?? (tint as Tint)(p.getX(i), p.getY(i), p.getZ(i)); paint.set([c.r, c.g, c.b], i * 3); uv.set([gloss, metal], i * 2); } shape.setAttribute('color', new BufferAttribute(paint, 3)); shape.setAttribute('uv', new BufferAttribute(uv, 2)); return shape; }
/** 1 度作った形を、色だけ替えて、使い回す */
export const again = (shape: BufferGeometry, tint: string | Tint, gloss?: number, metal?: number) => coat(shape.clone(), tint, gloss, metal);
/** 頭のまんなか（首の付け根から見た高さ）と、目の場所（横・頭のまんなかからの高さ） */
export const HEAD = 0.315, EYE = [0.146, 0.004] as const;
const EARS: [number, number] = [10, 20];
/** 首から上・胴・腕・脚の、毛の形。どの子も同じ形で、毛の色だけが違う */
export async function hides(rest: () => Promise<void>, small: boolean) {
  const w = '#ffffff', cell = small ? 0.030 : 0.0225;
  // 頭：まんまるより少し横に広く、頬がふくらむ。口もとは、小さく前へ出る
  const head = await clay([{ a: [0, HEAD, 0], r: 0.30, size: [1.10, 0.98, 0.97], color: w }, { a: [0.150, HEAD - 0.085, 0.075], r: 0.180, color: w, k: 0.10, twin: true }, { a: [0, HEAD - 0.080, 0.232], r: 0.095, size: [1.28, 0.86, 0.82], color: w, k: 0.06 }, { a: [0, HEAD + 0.16, -0.06], r: 0.19, color: w, k: 0.12 }], cell, rest);
  const arm = lathe([[0.002, -0.318], [0.034, -0.308], [0.056, -0.282], [0.062, -0.245], [0.056, -0.190], [0.050, -0.120], [0.047, -0.050], [0.036, 0.004], [0.002, 0.018]], 16), leg = lathe([[0.002, -0.215], [0.060, -0.210], [0.068, -0.150], [0.070, -0.080], [0.066, -0.010], [0.040, 0.030], [0.002, 0.034]], 16);
  const foot = await clay([{ a: [0, -0.192, 0.040], r: 0.062, size: [1.05, 0.74, 1.62], color: w }, { a: [0, -0.170, -0.015], r: 0.060, color: w, k: 0.05 }], 0.017, rest), puff = await clay([{ a: [0, 0, 0], r: 0.080, color: w }, { a: [0, 0.040, -0.030], r: 0.052, color: w, k: 0.04 }], 0.020, rest);
  // 耳：立った耳と、たれた耳。内側はくぼむ（内側が +z）
  const ear = (rows: (t: number) => Vector3Tuple, wide: (t: number) => number) => leaf((u, v) => { const [x, y, z] = rows(v), k = (u - 0.5) * 2, W = wide(v); return [x + k * W, y, z + 0.045 * k * k * Math.sin(Math.PI * Math.min(1, v * 1.1))]; }, ...EARS, 0.045);
  const up = ear(t => [0.030 * Math.sin(t * 2.6), 0.56 * t - 0.03, -0.10 * t * t], t => 0.088 * Math.sin(Math.PI * clamp(0.13 + 0.87 * t)) ** 0.60), down = ear(t => { const a = t * 1.62; return [0.215 * Math.sin(a), 0.115 * Math.sin(t * 3.0) - 0.500 * Math.max(0, t - 0.16) ** 1.10, 0.030 * Math.sin(t * 3)]; }, t => 0.086 * Math.sin(Math.PI * clamp(0.12 + 0.88 * t)) ** 0.55);
  const neck = lathe([[0.004, 0.30], [0.110, 0.31], [0.112, 0.380], [0.118, 0.45], [0.004, 0.47]], 20);
  return { head, neck, arm, leg, foot, puff, up, down };
}
export type Hides = Awaited<ReturnType<typeof hides>>;
/** 耳の色：裏は毛の色、前を向いた面のまんなかは、うすい桃色。tip は、先の色 */
export function earring(shape: BufferGeometry, fur: string, pink = '#e9a99c', tip = fur) {
  const one = coat(shape.clone(), fur), paint = one.getAttribute('color'), [w, h] = EARS, [a, b, c, t] = [new Color(fur), new Color(pink), new Color(), new Color(tip)], many = (w + 1) * (h + 1), n = one.getAttribute('normal'); let front = 0; for (let i = 0; i < many; i++) front += n.getZ(i);
  for (let side = 0; side < 2; side++) for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { const v = j / h, inside = (side === 0) === front > 0 ? ramp(0.36, 0.22, Math.abs(i / w - 0.5)) * ramp(0.03, 0.14, v) * ramp(0.95, 0.78, v) : 0; c.copy(a).lerp(t, ramp(0.62, 0.86, v)).lerp(b, inside); paint.setXYZ(side * many + j * (w + 1) + i, c.r, c.g, c.b); }
  return one;
}

/** 顔の部品：つぶらな目・閉じた目・うれしい目・はれた目・ボタンの目・鼻と口・開いた口。頭の形へ、前から当てて、ぴったり載せる */
export function faces(head: BufferGeometry) {
  const mask = new Mesh(head, new MeshBasicMaterial({ side: 2 })), ray = new Raycaster(), [from, way] = [new Vector3(), new Vector3(0, 0, -1)], skin = (x: number, y: number) => { ray.set(from.set(x, y, 2), way); return ray.intersectObject(mask)[0]?.point.z ?? 0.28; };
  const y0 = HEAD + EYE[1], [slopeX, slopeY] = [(skin(EYE[0] + 0.03, y0) - skin(EYE[0] - 0.03, y0)) / 0.06, (skin(EYE[0], y0 + 0.03) - skin(EYE[0], y0 - 0.03)) / 0.06], seat = (shape: BufferGeometry, side: number) => shape.rotateX(Math.atan(slopeY)).rotateY(-Math.atan(slopeX) * side).translate(side * EYE[0], y0, skin(EYE[0], y0) - 0.004), both = (make: () => BufferGeometry[]) => fuse([1, -1].flatMap(side => make().map(one => seat(one, side))));
  const arc = (bend: number, thick = 0.0095, wide = 0.048) => piece(taper([[-wide, 0, 0.006], [-wide * 0.5, bend * 0.74, 0.012], [0, bend, 0.014], [wide * 0.5, bend * 0.74, 0.012], [wide, 0, 0.006]], t => thick * (0.55 + 0.45 * Math.sin(t * Math.PI)), 12, 7), '#33201b', {}, 0.3);
  const dome = (rx: number, ry: number, rz: number) => loft(10, 18, (t, a) => { const f = t * Math.PI * 0.5, [c, s] = [Math.cos(a * Math.PI * 2), Math.sin(a * Math.PI * 2)]; return [c * rx * Math.cos(f), s * ry * Math.cos(f), rz * Math.sin(f)]; });
  const bead = () => [piece(dome(0.044, 0.062, 0.026), (_, y) => new Color('#24140f').lerp(new Color('#7a4526'), clamp((-y - 0.012) / 0.05) * 0.6), {}, 0.92), piece(dome(0.0155, 0.0190, 0.006), '#ffffff', { at: [-0.013, 0.027, 0.021] }, 0.6), piece(dome(0.0078, 0.0092, 0.004), '#ffffff', { at: [0.016, -0.026, 0.021] }, 0.6)];
  const wide = both(bead), shut = both(() => [arc(-0.024)]), glad = both(() => [arc(0.036)]), sore = fuse([seat(arc(-0.010, 0.008, 0.034).translate(0, 0, 0.026), 1), seat(piece(dome(0.078, 0.068, 0.042), '#e08b90', { at: [0, 0.004, -0.008] }, 0.35), 1), ...bead().map(one => seat(one, -1))]);
  // 主役の目：だいだい色のボタンと、白い糸の十字
  const button = both(() => [piece(lathe([[0.002, -0.004], [0.054, -0.002], [0.060, 0.010], [0.054, 0.020], [0.045, 0.016], [0.002, 0.014]], 24).rotateX(Math.PI / 2), '#d8622a', {}, 0.72), ...[0.785, -0.785].map(a => piece(taper([[-0.021, 0, 0.012], [0, 0, 0.027], [0.021, 0, 0.012]], () => 0.0066, 6, 7).rotateZ(a), '#fff6e6', {}, 0.2))]);
  const nose = (hex: string) => { const y = HEAD - 0.040; return piece(loft(8, 14, (t, a) => { const f = (t - 0.5) * Math.PI, [c, s] = [Math.cos(a * Math.PI * 2), Math.sin(a * Math.PI * 2)], w = 1 + 0.42 * s; return [c * 0.029 * w * Math.cos(f), s * 0.019 * Math.cos(f), 0.016 * Math.sin(f)]; }), hex, { at: [0, y, skin(0, y) + 0.004] }, 0.66); };
  const line = (points: [number, number][]) => piece(taper(points.map(([x, y]): Vector3Tuple => [x, y, skin(x, y) + 0.002]), t => 0.0056 * (0.6 + 0.4 * Math.sin(t * Math.PI)), 9, 6), '#4a2f26', {}, 0.2), y = HEAD - 0.084;
  const smile = fuse([line([[0, y + 0.024], [0, y + 0.012], [0, y]]), ...[1, -1].map(side => line([[0, y], [side * 0.022, y - 0.016], [side * 0.046, y - 0.006]]))]);
  const open = fuse([piece(loft(8, 18, (t, a) => { const f = t * Math.PI * 0.5, [c, s] = [Math.cos(a * Math.PI * 2), Math.sin(a * Math.PI * 2)]; return [c * 0.040 * Math.cos(f), (s > 0 ? s * 0.012 : s * 0.050) * Math.cos(f), 0.008 * Math.sin(f)]; }), (_, v) => new Color(v < -0.024 ? '#ef8f8a' : '#7a2a2c'), { at: [0, y + 0.004, skin(0, y - 0.02) + 0.001], turn: [0.30, 0, 0] }, 0.4)]);
  mask.material.dispose(); return { wide, shut, glad, sore, button, nose, smile, open };
}
export type Faces = ReturnType<typeof faces>;
export type Eyes = 'wide' | 'shut' | 'glad' | 'sore' | 'button';
