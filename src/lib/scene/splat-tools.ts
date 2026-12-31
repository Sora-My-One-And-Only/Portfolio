import { clamp, dice, mix } from '../stage/maths';
import type { Box } from './splat-draw';
import type { Stamp } from './splat-field';
import type { Panel, Tool } from './splat-plan';

/** 塗る動き 1 つ：始まる時刻・続く長さ（秒）・そのときの形（k は 0〜1） */
export interface Act { at: number; long: number; make: (k: number) => Stamp }
/** 垂れる 1 筋：始まる所・太さ・長さ・始まる時刻 */
export interface Drip { x: number; y: number; r: number; far: number; at: number }
export interface Job { acts: Act[]; drips: Drip[]; /** 文章を出してよい時刻（秒） */ wet: number }
const out = (k: number) => 1 - (1 - k) ** 3;

/** 道具ごとの塗り方。どれも、終わったときには、部品の場所が、すき間なく塗れている */
export function paint({ box, team, tool, seed }: Panel, u: number): Job {
  const [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0, [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2], salt = (i: number) => dice(seed * 13.7, i, 3), acts: Act[] = [], shot = (at: number, x: number, y: number, r: number, i: number, long = 0.26): Act => ({ at, long, make: k => ({ shape: 'burst', team, x, y, w: r, seed: seed + i * 1.31, front: clamp(k * 1.02) }) });
  const fill = (at: number, long: number, hit: [number, number], pad = 20): Act => ({ at, long, make: k => ({ shape: 'pool', team, x: cx, y: cy, w: w / 2 + pad * u, h: h / 2 + pad * u, seed, hit, front: k >= 1 ? 1e5 : out(k) * (Math.hypot(w / 2 + Math.abs(hit[0]), h / 2 + Math.abs(hit[1])) + 60 * u) }) });
  let wet = 0.4, bottom = y1 + 14 * u;
  if (tool === 'roller') {
    // 縦に長い部品では、行が増える分、次の行を早く始める（文章だけが先に出て、読めない間ができるため）
    const rows = Math.max(1, Math.round(h / (150 * u))), tall = h / rows / 2 + 13 * u, step = Math.min(0.17, 0.44 / rows);
    for (let i = 0; i < rows; i++) { const back = i % 2 === 1, half = w / 2 + 52 * u, x = cx + (back ? -1 : 1) * (8 + 26 * salt(i)) * u, y = y0 + (i + 0.5) * h / rows; acts.push({ at: i * step, long: 0.42, make: k => ({ shape: 'swath', team, x, y, w: half, h: tall, turn: (back ? Math.PI : 0) + (salt(i + 9) - 0.5) * 0.012, seed: seed + i, frayed: 84 * u, front: k >= 1 ? 1e5 : mix(-half - 60 * u, half + 60 * u, k * k * (3 - 2 * k)) }) }); }
    wet = 0.25 + (rows - 1) * step; bottom = y1 + 8 * u;
  } else if (tool === 'brush') {
    const half = w / 2 + 96 * u; acts.push({ at: 0, long: 0.55, make: k => ({ shape: 'swath', team, x: cx + 30 * u, y: cy, w: half, h: h / 2 + 24 * u, turn: 0, seed, frayed: 170 * u, front: k >= 1 ? 1e5 : mix(-half - 60 * u, half + 60 * u, out(k)) }) }, shot(0.05, x0 + 10 * u, y1 - 0.2 * h, Math.min(92 * u, h * 0.4), 2)); wet = 0.3;
  } else if (tool === 'shots') {
    const r = clamp(Math.min(w, h) * 0.24, 46 * u, 150 * u), spots: [number, number][] = [[0.10, 0.10], [0.94, 0.20], [0.30, 0.52], [0.05, 0.88], [0.90, 0.94]]; spots.forEach(([a, b], i) => acts.push(shot(i * 0.085, x0 + w * a, y0 + h * b, r * (0.86 + 0.3 * salt(i)), i))); acts.push(fill(0.16, 0.42, [-0.2 * w, 0])); wet = 0.36;
  } else if (tool === 'bucket') {
    acts.push(fill(0, 0.5, [-0.5 * w, 0.2 * h], 26)); const r = clamp(Math.min(w, h) * 0.34, 60 * u, 190 * u); ([[1.0, 0.24], [0.97, 0.80], [0.62, -0.02], [0.24, 0.02], [0.03, 0.66], [0.44, 1.0]] as const).forEach(([a, b], i) => acts.push(shot(0.10 + a * 0.26, x0 + w * a, y0 + h * b, r * (0.66 + 0.5 * salt(i)), i, 0.34))); wet = 0.32;
  } else if (tool === 'tide') { acts.push(fill(0, 0.85, [0, 0.62 * h], 30)); wet = 0.42; }
  else if (tool === 'puddle') { acts.push({ at: 0, long: 0.3, make: k => ({ shape: 'burst', team, x: cx, y: cy, w: Math.min(w, h) * 0.5, seed, front: k }) }); }
  else {
    const r = clamp(Math.min(w, h) * 0.32, 60 * u, 260 * u); acts.push(shot(0, cx, cy, r * 1.25, 9, 0.3), fill(0.05, 0.42, [0, 0], 14)); ([[0.10, 0.12], [0.90, 0.10], [0.96, 0.84], [0.06, 0.88], [0.5, 1.0]] as const).forEach(([a, b], i) => acts.push(shot(0.08 + i * 0.05, x0 + w * a, y0 + h * b, r * (0.70 + 0.34 * salt(i)), i, 0.34)));
  }
  // 下のふちから、2〜4 筋だけ垂れる
  const drips = tool === 'puddle' ? [] : Array.from({ length: Math.min(4, 1 + Math.round(w / (330 * u))) }, (_, i, all = Math.min(4, 1 + Math.round(w / (330 * u)))) => ({ x: x0 + w * (0.10 + 0.80 * (i + 0.15 + 0.7 * salt(i + 20)) / all), y: bottom - 16 * u, r: (5 + 5.5 * salt(i + 30)) * u, far: (46 + 120 * salt(i + 40) ** 1.5) * u, at: wet + 0.25 + 0.5 * salt(i + 50) }));
  return { acts, drips, wet };
}
/** 垂れきった 1 筋（k は、垂れた長さ） */
export const dripped = ({ x, y, r, far }: Drip, team: Stamp['team'], k: number, thin = 1): Stamp => ({ shape: 'jet', team, x, y: y + far * k / 2, w: far * k / 2 + r, h: r * thin, turn: Math.PI / 2 });
/** 押した形が届く範囲 */
export function reach(s: Stamp): Box { const far = s.shape === 'burst' ? s.w * 2.35 : s.shape === 'drop' ? s.w : Math.hypot(s.w, s.h ?? s.w), t = Math.abs(Math.sin(s.turn ?? 0)), [hw, hh] = s.shape === 'swath' || s.shape === 'pool' || s.shape === 'jet' ? [s.w * (1 - t) + (s.h ?? s.w) * t, (s.h ?? s.w) * (1 - t) + s.w * t] : [far, far]; const slope = s.shape === 'swath' ? s.w * Math.min(t, 0.08) : 0; return [s.x - hw - 34, s.y - hh - 34 - slope, s.x + hw + 34, s.y + hh + 34 + slope]; }
export type { Tool };
