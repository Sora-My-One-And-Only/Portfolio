import { type BufferGeometry, Color, type Vector3Tuple } from 'three';
import { piece } from '../kirby/kit';
import { clamp } from '../maths';
import { band, fuse, lathe, leaf, taper } from '../parts';
import { KIND } from '../weave';
import type { Tint } from './toys';

/** 服 1 そろい：胴（body）・そで（腕 1 本ぶん）・頭にかぶるもの（あれば）。胴の原点は腰、腕の原点は肩、頭の原点は首 */
export interface Outfit { body: BufferGeometry; sleeve?: BufferGeometry; hat?: BufferGeometry }
const { knit, wool, canvas, leather } = KIND;
/** 胴の太さ（高さごと） */
const BODY: [number, number][] = [[0.178, 0.010], [0.204, 0.085], [0.200, 0.160], [0.176, 0.250], [0.146, 0.330], [0.122, 0.390], [0.100, 0.430]];
const trunk = (y: number) => { if (y <= BODY[0][1]) return BODY[0][0]; for (let i = 1; i < BODY.length; i++) if (y <= BODY[i][1]) { const [a, b] = [BODY[i - 1], BODY[i]]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); } return BODY[6][0]; };
/** 胴に着せる筒。low・high は、すそと首の高さ、out は、体からの浮き、flare は、すその広がり */
const shell = (low: number, high: number, out: number, flare = 0): [number, number][] => { const at = trunk, rows = 12, skin = Array.from({ length: rows + 1 }, (_, i): [number, number] => { const t = i / rows, y = low + (high - low) * t; return [at(y) + out + flare * (1 - t) ** 1.6, y]; }); return [[skin[0][0] - 0.020, low + 0.004], ...skin, [skin[rows][0] - 0.016, high - 0.002]]; };
const sleeve = (long: number, out = 0.012, puff = 0): [number, number][] => { const at = (y: number) => 0.047 + 0.010 * clamp(-y / 0.2) + out, rows = 7, side = Array.from({ length: rows + 1 }, (_, i): [number, number] => { const t = i / rows, y = -long + (long + 0.006) * t; return [at(y) + puff * Math.sin(t * Math.PI) - 0.018 * clamp((t - 0.82) / 0.18), y]; }); return [[side[0][0] - 0.014, -long + 0.004], ...side, [0.004, 0.026]]; };
const bands = (one: string, two: string, count: number, from = 0): Tint => { const [a, b] = [new Color(one), new Color(two)]; return (_, y) => (Math.floor((y - from) * count + 40) % 2 === 0 ? a : b); };
/** ゴム編みのすそ・そで口・えり */
const rib = (r: number, y: number, wide: number, hex: string) => piece(band(r, wide, 0.012, 34).translate(0, y, 0), hex, {}, 0.1, knit);
/** セーター。もようは、横じま（two を渡したとき） */
export const sweater = (one: string, two?: string, stripes = 15): Outfit => ({ body: fuse([piece(lathe(shell(0.030, 0.400, 0.018), 30), two ? bands(one, two, stripes) : one, {}, 0.1, knit), rib(0.196, 0.022, 0.044, one), rib(0.120, 0.408, 0.040, two ?? one)]), sleeve: fuse([piece(lathe(sleeve(0.200, 0.016), 18), two ? bands(one, two, stripes, 0.012) : one, {}, 0.1, knit), rib(0.060, -0.205, 0.030, two ?? one)]) });
/** つなぎ：胸当てと、肩ひも、ボタン。下に、薄い色のシャツを着る */
export function overalls(cloth: string, shirt: string, stud = '#f2c14e'): Outfit {
  const strap = (side: number) => piece(taper([[side * 0.082, 0.292, 0.166], [side * 0.098, 0.360, 0.124], [side * 0.094, 0.402, 0.040], [side * 0.070, 0.380, -0.070], [side * 0.040, 0.260, -0.176]], () => 0.017, 16, 8, 0.42), cloth, {}, 0.12, canvas);
  const bib = piece(leaf((u, v) => { const x = (u - 0.5) * 0.215, y = 0.170 + 0.135 * v, r = 0.216 - 0.055 * v; return [x, y, Math.sqrt(Math.max(0.001, r * r - x * x)) + 0.004]; }, 10, 6, 0.018), cloth, {}, 0.12, canvas), pocket = piece(leaf((u, v) => { const x = (u - 0.5) * 0.125, y = 0.180 + 0.070 * v, r = 0.226 - 0.03 * v; return [x, y, Math.sqrt(r * r - x * x) + 0.003]; }, 8, 4, 0.014), new Color(cloth).offsetHSL(0, 0, 0.05).getStyle(), {}, 0.12, canvas);
  return { body: fuse([piece(lathe(shell(0.150, 0.405, 0.010), 28), shirt, {}, 0.12, canvas), piece(lathe(shell(-0.012, 0.190, 0.020), 30), cloth, {}, 0.12, canvas), bib, pocket, strap(1), strap(-1), ...[1, -1].map(side => piece(lathe([[0.001, 0], [0.016, 0.001], [0.017, 0.006], [0.001, 0.009]], 12).rotateX(Math.PI / 2 - 0.3), stud, { at: [side * 0.084, 0.292, 0.186] }, 0.75, 0.6))]), sleeve: fuse([piece(lathe(sleeve(0.140, 0.014, 0.010), 18), shirt, {}, 0.12, canvas), piece(band(0.062, 0.022, 0.008, 22).translate(0, -0.140, 0), shirt, {}, 0.12, canvas)]) };
}
/** すそのふんわりした服。前掛けを重ねられる */
export function dress(cloth: string, trim: string, apron?: string): Outfit {
  const parts = [piece(lathe(shell(0.000, 0.402, 0.014, 0.062), 34), (_, y) => new Color(y < 0.030 ? trim : cloth), {}, 0.12, wool), piece(band(0.118, 0.030, 0.014, 30).translate(0, 0.402, 0), trim, {}, 0.12, canvas)];
  if (apron) parts.push(piece(leaf((u, v) => { const x = (u - 0.5) * (0.30 - 0.06 * v), y = 0.022 + 0.190 * v, r = 0.268 - 0.045 * v; return [x, y, Math.sqrt(Math.max(0.001, r * r - x * x)) + 0.006]; }, 14, 8, 0.012), apron, {}, 0.12, canvas), piece(band(0.214, 0.030, 0.006, 34).translate(0, 0.206, 0), apron, {}, 0.12, canvas));
  return { body: fuse(parts), sleeve: piece(lathe(sleeve(0.110, 0.018, 0.018), 18), cloth, {}, 0.12, wool) };
}
/** 上着：前の合わせ・えり・ボタン。帽子を付けられる */
export function jacket(cloth: string, shirt: string, tie: string, stud = '#e9c15c'): Outfit {
  const over = (x: number, y: number, up: number): Vector3Tuple => { const r = trunk(y) + up; return [x, y, Math.sqrt(Math.max(0.002, r * r - x * x))]; }, front = piece(leaf((u, v) => over((u - 0.5) * 2 * (0.010 + 0.072 * v ** 0.8), 0.185 + 0.216 * v, 0.021), 8, 10, 0.010), shirt, {}, 0.12, canvas), knot = (side: number) => piece(taper([[0, 0, 0], [side * 0.030, 0.012, 0.004], [side * 0.062, 0.004, 0]], t => 0.007 + 0.026 * t, 8, 10, 0.5), tie, { at: [0, 0.372, 0.142] }, 0.2, canvas);
  return { body: fuse([piece(lathe(shell(-0.004, 0.402, 0.017, 0.012), 44), cloth, {}, 0.12, canvas), front, piece(taper([over(0.006, 0.190, 0.019), over(0.004, 0.100, 0.019), over(0.002, 0.006, 0.030)], () => 0.0042, 10, 6), new Color(cloth).offsetHSL(0, 0, -0.08).getStyle(), {}, 0.12, canvas), ...[1, -1].map(side => piece(leaf((u, v) => over(side * (0.006 + 0.070 * v ** 0.8 + u * 0.056 * Math.sin(Math.PI * (0.10 + 0.82 * v))), 0.185 + 0.214 * v, 0.026), 5, 12, 0.015), new Color(cloth).offsetHSL(0, 0, -0.05).getStyle(), {}, 0.12, canvas)), knot(1), knot(-1), piece(lathe([[0.001, -0.016], [0.013, -0.010], [0.013, 0.010], [0.001, 0.016]], 10), tie, { at: [0, 0.372, 0.150] }, 0.2, canvas), ...[0.060, 0.130].map(y => piece(lathe([[0.001, 0], [0.012, 0.001], [0.012, 0.005], [0.001, 0.008]], 12).rotateX(Math.PI / 2), stud, { at: [0.034, y, 0.222] }, 0.8, 0.7))]), sleeve: fuse([piece(lathe(sleeve(0.205, 0.015), 18), cloth, {}, 0.12, canvas), piece(band(0.066, 0.016, 0.006, 22).translate(0, -0.190, 0), stud, {}, 0.6, 0.4)]) };
}
/** 毛糸のえりまき。冬だけ巻く */
export const scarf = (one: string, two: string) => fuse([piece(lathe([[0.118, 0.372], [0.170, 0.380], [0.188, 0.412], [0.172, 0.446], [0.120, 0.450]], 32), one, {}, 0.1, knit), piece(leaf((u, v) => [0.075 + (u - 0.5) * 0.082, 0.395 - 0.215 * v, 0.176 + 0.030 * Math.sin(v * 2.2) + 0.012 * v], 6, 12, 0.026), (_, y) => new Color(Math.floor((y + 1) * 26) % 3 === 0 ? two : one), {}, 0.1, knit)]);
/** 制帽：つばと、まるい記章 */
export const cap = (cloth: string, trim: string, badge = '#f2c14e') => fuse([piece(lathe([[0.172, -0.030], [0.178, 0.040], [0.222, 0.088], [0.214, 0.122], [0.130, 0.140], [0.002, 0.144]], 34), (_, y) => new Color(y < 0.046 ? trim : cloth), {}, 0.16, canvas), piece(leaf((u, v) => { const a = (u - 0.5) * 2.0, r = 0.168 + 0.094 * v * Math.cos(a * 0.9); return [Math.sin(a) * r, 0.014 - 0.020 * v, Math.cos(a) * r]; }, 14, 5, 0.014), '#24423f', {}, 0.7, leather), piece(lathe([[0.001, 0], [0.026, 0.002], [0.027, 0.008], [0.001, 0.013]], 18).rotateX(Math.PI / 2 - 0.2), badge, { at: [0, 0.066, 0.196] }, 0.85, 0.8)]);
/** 耳の付け根の、大きなリボン */
export const ribbon = (hex: string, size = 1) => fuse([...[1, -1].map(side => piece(leaf((u, v) => { const a = v * Math.PI, w = 0.050 * (0.35 + 0.65 * Math.sin(a)); return [side * 0.105 * Math.sin(a * 0.5 + 0.02), (u - 0.5) * 2 * w, 0.030 * Math.sin(a) + 0.010 * Math.cos((u - 0.5) * 5)] as Vector3Tuple; }, 8, 12, 0.014), hex, { size }, 0.22, canvas)), piece(lathe([[0.001, -0.022], [0.019, -0.014], [0.019, 0.014], [0.001, 0.022]], 12), hex, { size, at: [0, 0, 0.012] }, 0.22, canvas)]);
/** 麦わら帽子 */
export const straw = (trim: string) => fuse([piece(lathe([[0.315, 0.002], [0.318, 0.010], [0.220, 0.024], [0.188, 0.034], [0.182, 0.100], [0.140, 0.140], [0.002, 0.150]], 36), '#e8c67a', {}, 0.12, canvas), piece(band(0.188, 0.040, 0.008, 36).translate(0, 0.056, 0), trim, {}, 0.2, canvas)]);
