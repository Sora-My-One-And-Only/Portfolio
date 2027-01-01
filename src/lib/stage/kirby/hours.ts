import { Color } from 'three';
import { clamp, mix } from '../maths';
import { ROW } from './stations';

/** 通りを歩くあいだに過ぎていく、1 日の光。空は上・まんなか・水平線、hush は遠くのかすみ、turf は草に掛ける色 */
interface Hour { sky: [string, string, string]; sun: [string, number]; dome: [string, string, number]; hush: [string, number]; cloud: [string, string]; turf: [string, number] }
const NOON: Hour = { sky: ['#2b9df2', '#6cc6fb', '#d9f4ff'], sun: ['#fff0d2', 3.5], dome: ['#bfe2ff', '#86a45a', 1.25], hush: ['#c4e9fb', 0.30], cloud: ['#ffffff', '#b4d9f4'], turf: ['#ffffff', 1.0] };
const LATE: Hour = { sky: ['#4bb0ee', '#9fdaf6', '#fff3cf'], sun: ['#ffe3ae', 3.5], dome: ['#c9e4f7', '#94a052', 1.15], hush: ['#e6eccf', 0.34], cloud: ['#fffdf2', '#bcd6e6'], turf: ['#fff3d6', 1.0] };
const GOLD: Hour = { sky: ['#86c6e8', '#ffe2ab', '#ffc27a'], sun: ['#ffc981', 3.6], dome: ['#ecd9d4', '#a48b4c', 1.05], hush: ['#ffd79c', 0.42], cloud: ['#fff1d2', '#e8a98c'], turf: ['#ffdfa6', 0.95] };
const PINK: Hour = { sky: ['#b7a6e2', '#ffbfa6', '#ffd391'], sun: ['#ffad78', 3.0], dome: ['#dcc3e2', '#94705c', 1.0], hush: ['#ffb99a', 0.48], cloud: ['#ffe0bd', '#c98aae'], turf: ['#f3b893', 0.86] };
const DUSK: Hour = { sky: ['#141b52', '#3a4596', '#c085b4'], sun: ['#8a93f0', 0.85], dome: ['#6d78cf', '#3a3a63', 0.95], hush: ['#6d68b4', 0.55], cloud: ['#a48fd0', '#454a93'], turf: ['#6473b4', 0.52] };
/** 物ごとの時刻（番号は stations.ts）：車・自動販売機・5 つの画面・荷物入れ・電話・街灯 */
const HOURS = [NOON, NOON, NOON, NOON, LATE, LATE, LATE, GOLD, PINK, DUSK];
const read = (h: Hour) => ({ sky: h.sky.map(c => new Color(c)), sun: new Color(h.sun[0]), power: h.sun[1], dome: new Color(h.dome[0]), floor: new Color(h.dome[1]), fill: h.dome[2], hush: new Color(h.hush[0]), haze: h.hush[1], cloud: h.cloud.map(c => new Color(c)), turf: new Color(h.turf[0]).multiplyScalar(h.turf[1]) });
export type Light = ReturnType<typeof read>;
/** 置き場の順に並べた、時刻 */
const ALL = ROW.map(thing => read(HOURS[thing]));
/** 置き場どうしの間（m）。店と店のあいだに、文章のうしろになる、空だけの所ができるように空ける */
export const STEP = 11;
/** 置き場 i の、草に掛ける色 */
export const turfAt = (i: number) => ALL[clamp(i, 0, ALL.length - 1)].turf;
/** 置き場 at（途中の値でもよい）の、いまの光を、to に書く */
export function hourAt(at: number, to: Light = read(NOON)): Light {
  const f = clamp(at, 0, ALL.length - 1), i = Math.min(ALL.length - 2, Math.floor(f)), t = f - i, [a, b] = [ALL[i], ALL[i + 1]];
  to.sky.forEach((c, k) => c.lerpColors(a.sky[k], b.sky[k], t)); to.cloud.forEach((c, k) => c.lerpColors(a.cloud[k], b.cloud[k], t));
  for (const name of ['sun', 'dome', 'floor', 'hush', 'turf'] as const) to[name].lerpColors(a[name], b[name], t);
  to.power = mix(a.power, b.power, t); to.fill = mix(a.fill, b.fill, t); to.haze = mix(a.haze, b.haze, t); return to;
}
