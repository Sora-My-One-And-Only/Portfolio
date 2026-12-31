import { type BufferGeometry, Mesh, type Material } from 'three';
import { shadowed } from '../doll';
import { piece } from '../kirby/kit';
import { fuse, lathe, slab, taper } from '../parts';
import { GRAIN, OLD } from './looks';

type Axis = 'x' | 'y' | 'z';
/** 角を丸めた板・角材。along は、木目の走る向き。old は、潮にさらされた灰色の木 */
export const board = (w: number, h: number, d: number, tint: string, at: [number, number, number], along: Axis = 'x', { turn = [0, 0, 0] as [number, number, number], gloss = 0.16, old = false, round = Math.min(w, h, d) * 0.26 } = {}) => piece(slab(w, h, d, round), tint, { at, turn }, gloss, old ? OLD[along] : GRAIN[along]);
/** 丸太・棒 */
export const pole = (r: number, long: number, tint: string, at: [number, number, number], { turn = [0, 0, 0] as [number, number, number], gloss = 0.14, old = false, n = 14 } = {}) => piece(lathe([[0.001, 0], [r * 0.86, 0], [r, r * 0.16], [r, long - r * 0.16], [r * 0.86, long], [0.001, long]], n), tint, { at, turn }, gloss, old ? OLD.y : GRAIN.y);
/** 丸太：皮の付いた胴と、年輪の見える切り口。at は右の端（そこから左へ寝かせる）、turn は上から見た向き */
export const log = (long: number, r: number, at: [number, number, number], turn = 0) => [pole(r, long, '#80634a', at, { turn: [0, turn, Math.PI / 2], n: 22 }), ...[-1, 1].map(side => piece(lathe([[0.001, 0], [r * 0.84, 0], [r * 0.84, 0.010], [r * 0.64, 0.013], [r * 0.62, 0.008], [r * 0.38, 0.012], [r * 0.36, 0.008], [0.001, 0.010]], 22), '#e9c793', { at: side > 0 ? [at[0], at[1], at[2]] : [at[0] - Math.cos(turn) * long, at[1], at[2] + Math.sin(turn) * long], turn: [0, turn, -side * Math.PI / 2] }, 0.12, 32))];
/** 綱：より目のある、太いひも */
export const rope = (points: [number, number, number][], r: number, tint = '#d9bd8a', rows = 40) => piece(taper(points, () => r, rows, 8), tint, {}, 0.1, 4);
/** 四角い枠（絵の額）：幅 t の 4 本の棒。内側の四角が w×h、原点は、内側の下のまんなか */
export const rim = (w: number, h: number, t: number, d: number, tint: string, gloss = 0.2) => fuse([board(w + t * 2, t, d, tint, [0, -t / 2, 0], 'x', { gloss }), board(w + t * 2, t, d, tint, [0, h + t / 2, 0], 'x', { gloss }), board(t, h + t * 0.4, d * 0.96, tint, [-(w + t) / 2, h / 2, 0], 'y', { gloss }), board(t, h + t * 0.4, d * 0.96, tint, [(w + t) / 2, h / 2, 0], 'y', { gloss })]);
/** 影を落とす 1 つの物にまとめる */
export function made(parts: BufferGeometry[], look: Material) { const one = shadowed(parts.length > 1 ? fuse(parts) : parts[0], look); return one as Mesh; }
