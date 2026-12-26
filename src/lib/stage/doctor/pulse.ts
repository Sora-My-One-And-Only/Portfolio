import { heart } from './kit';
import { plate, tone, type Mat } from './plate';

/** 1 拍の長さ（秒）。7 拍打って、1 拍休む */
export const BEAT = 0.6;
export interface Tick { /** いまの拍（0〜7。6 が 7 つめ、7 は休み） */ n: number; /** 拍の中の進み（0〜1） */ k: number; /** 通しの拍 */ all: number }
/** 動きを減らす設定では、7 つめを押した所で止めておく */
export const tick = (time: number, calm: boolean): Tick => { if (calm) return { n: 6, k: 0.30, all: 6.3 }; const all = time / BEAT, bar = ((all % 8) + 8) % 8; return { n: Math.floor(bar), k: bar - Math.floor(bar), all }; };
/** 打った瞬間が 1 で、すぐに消えていく */
export const hit = (k: number, fade = 5) => Math.exp(-k * fade);
/** 拍に合わせて、頭が沈む量（ドット） */
export const nod = ({ k }: Tick) => (k < 0.16 ? 2 : k < 0.36 ? 1 : 0);

const SHAPE = [[-9, 0], [-6, -0.16], [-4, 0.02], [-2, 0.24], [0, -1], [2, 0.55], [4, -0.14], [7, 0]] as const;
/** 心電の、とがった 1 拍ぶんの形。d は、真ん中からの距離（ドット）。上が負 */
export function spike(d: number) { for (let i = 1; i < SHAPE.length; i++) if (d < SHAPE[i][0]) { const [a, b] = [SHAPE[i - 1], SHAPE[i]]; return d < a[0] ? 0 : a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); } return 0; }
/** 4 本の波形。t は秒、返すのは -1（上）〜1（下） */
export const WAVES = [
  (t: number) => { const u = t / BEAT; return spike((u - Math.round(u)) * 26) * 0.95; },
  (t: number) => { const u = (t / BEAT) % 1; return 0.5 - 1.3 * Math.exp(-(((u - 0.24) / 0.13) ** 2)) - 0.5 * Math.exp(-(((u - 0.55) / 0.13) ** 2)); },
  (t: number) => 0.8 * Math.sin(t / BEAT * Math.PI / 3) * (0.8 + 0.2 * Math.sin(t * 0.7)),
  (t: number) => { const u = (t / BEAT / 2) % 1; return u < 0.12 ? 0.6 - u / 0.12 * 1.4 : -0.8 + 1.4 * (u - 0.12) / 0.88 + (u > 0.36 && u < 0.46 ? 0.24 : 0); },
];

/** 絵を描く 2 枚：pad は、見えるままのドット。glow は、光がにじむ所だけ（あとで、まわりへ広げる） */
export interface Pens { pad: CanvasRenderingContext2D; glow: CanvasRenderingContext2D; w: number; h: number }
export const dot = (pen: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) => { pen.fillStyle = color; pen.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
/** 光る線を 1 本。y(x) の形に沿って、縦のすき間を埋めながら引く */
export function wire({ pad, glow }: Pens, x0: number, x1: number, y: (x: number) => number, m: Mat, { t = 6, dark = true, shine = 1, fade }: { t?: number; dark?: boolean; shine?: number; fade?: (x: number) => number } = {}) {
  let last = Math.round(y(x0)); const [from, to] = [Math.round(x0), Math.round(x1)], runs: [number, number, number, number][] = [];
  for (let x = from; x < to; x++) { const now = Math.round(y(x)), a = Math.min(last, now), b = Math.max(last, now); runs.push([x, a, b - a + 1, fade ? fade(x) : 1]); last = now; }
  if (dark) { pad.fillStyle = 'rgba(8,7,28,.62)'; for (const [x, a, l, k] of runs) if (k > 0.05) pad.fillRect(x, a - 1, 1, l + 2); }
  for (const [x, a, l, k] of runs) { if (k <= 0.05) continue; dot(pad, x, a, 1, l, tone(m, t - (1 - k) * 4)); if (shine * k > 0.1) { glow.globalAlpha = Math.min(1, shine * k); dot(glow, x, a, 1, l, tone(m, 5)); } } glow.globalAlpha = 1;
}
const DIGITS = ['010110010010111', '111001111100111', '111001011001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010'];
/** 数えている声。拍の番号が、線の上に跳ねる */
export function count({ pad }: Pens, n: number, x: number, y: number, color = '#ffffff') { const s = 2, [a, b] = [Math.round(x) - 3, Math.round(y)]; for (const pass of [0, 1]) [...DIGITS[n]].forEach((on, i) => { if (on === '1') { const [u, v] = [a + (i % 3) * s, b + Math.floor(i / 3) * s]; if (pass) dot(pad, u, v, s, s, color); else dot(pad, u - 1, v - 1, s + 2, s + 2, '#0b0923'); } }); }

const hearts = new Map<string, HTMLCanvasElement>();
/** 脈の終わりの、心。size は半分の幅（ドット） */
export function pump({ pad, glow }: Pens, x: number, y: number, size: number, k: number) {
  const s = Math.round(size * (1 + 0.36 * k)), key = `${s}`; let art = hearts.get(key); if (!art) { const p = plate(s * 2 + 8, s * 2 + 8); heart(p, s + 4, s + 4, s, 'red', 4.8, 1.8); p.box(s + 4 - s * 0.7, s + 4 - s * 0.55, Math.max(2, s * 0.35), Math.max(1, s * 0.22), 'red', 7); hearts.set(key, art = p.paint({ edge: '#0b0923' })); }
  pad.drawImage(art, Math.round(x) - s - 4, Math.round(y) - s - 4); glow.globalAlpha = 0.25 + 0.75 * k; dot(glow, x - s * 0.6, y - s * 0.6, s * 1.2, s * 1.1, tone('red', 5)); glow.globalAlpha = 1;
}
/** 7 つめで広がる、点の輪 */
export function ring({ pad, glow }: Pens, x: number, y: number, k: number, m: Mat = 'mint') { if (k >= 1) return; const r = 10 + 24 * (1 - (1 - k) ** 3); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2 + k * 0.7, [u, v] = [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.92], c = tone(m, 7 - k * 3); if (k > 0.55 && i % 2) continue; dot(pad, u, v, k < 0.5 ? 2 : 1, k < 0.5 ? 2 : 1, c); if (k < 0.6) dot(glow, u, v, 1, 1, c); } }

export interface Beats { /** 7 つの拍の強さ。0 は、数えるだけで鳴らない拍（赤いばつ） */ at: number[]; /** この拍から、最後まで押し続ける */ hold?: number; /** 間に入る、細かい粒 */ rush?: boolean; /** 高さが、だんだん上がる */ climb?: boolean }
/** うさぎから心までの、1 本の脈。いま何拍目かに合わせて、とがりが、右へ 1 つずつ移っていく */
export function row(pens: Pens, x0: number, x1: number, y: number, tall: number, now: Tick, { at, hold, rush, climb }: Beats, m: Mat = 'leaf') {
  const gap = (x1 - x0) / 7, xs = at.map((_, i) => x0 + gap * (i + 0.5)), n = now.n, k = now.k;
  const lift = (i: number) => (climb ? -(i / 6) * tall * 0.5 : 0);
  wire(pens, x0, x1, x => { let v = 0; const j = Math.max(0, Math.min(6, Math.floor((x - x0) / gap))); if (n < 7 && at[n]) v += spike(x - xs[n]) * at[n] * tall * (0.35 + 0.65 * hit(k, 2.4)); if (n > 0 && n <= 6 && at[n - 1] && k < 0.4) v += spike(x - xs[n - 1]) * at[n - 1] * tall * 0.3 * (1 - k / 0.4); if (hold !== undefined && n >= hold && n < 7) { const from = xs[hold], to = xs[hold] + gap * (n - hold + k); if (x > from && x < to) v += Math.sin((x - now.all * 40) * 0.55) * tall * 0.42 * Math.min(1, (x - from) / 8, (to - x) / 4); } if (rush && n < 7) v += Math.sin(x * 1.9 + now.all * 30) * tall * 0.16 * Math.max(0, 1 - Math.abs(x - xs[n]) / (gap * 1.4)); return y + v + lift(j); }, m, { t: 6.4 });
  at.forEach((v, i) => { if (v) return; const [a, b] = [Math.round(xs[i]), Math.round(y)], c = tone('red', n === i ? 6 : 4); for (let d = -2; d <= 2; d++) { dot(pens.pad, a + d, b + d, 1, 1, c); dot(pens.pad, a + d, b - d, 1, 1, c); } });
  return { x: xs[Math.min(6, n)], struck: n === 6 };
}

/** 袖の柄。彩蛋で、順に着替える */
const CLOTHS: ((x: number, y: number) => readonly [Mat, number] | null)[] = [
  () => null, (x, y) => ((x * 0.7 + y) % 9 < 3 ? ['cloth', 2.4] : null), (x, y) => ((Math.floor(x / 7) + Math.floor(y / 7)) % 2 && (x % 7 - 3) ** 2 + (y % 7 - 3) ** 2 < 5 ? ['gold', 2.6] : ['red', 0.6]),
  (x, y) => (x % 8 < 2 || y % 8 < 2 ? ['mint', 1.6] : ['leaf', 0]), (x, y) => ((x * 7 + y * 13) % 41 < 2 ? ['cloth', 4] : ['rose', -0.6]), (x, y) => ((x - y + 90) % 12 < 6 ? ['gold', 1] : ['ink', 1]),
];
const CUFFS: Mat[] = ['cloth', 'red', 'cloth', 'gold', 'mint', 'ink'];
export const MANY_CLOTHS = CLOTHS.length;
const arms = new Map<string, HTMLCanvasElement>(), ARM = { w: 150, h: 84 };
/**
 * 右の端から伸びてくる、袖を着た長い耳と、赤いぼたん。(x, y) は、ぼたんの真ん中の下。press は、振り上げ（-1）〜押しこみ（1）
 */
export function press({ pad, glow, w }: Pens, x: number, y: number, down: number, cloth: number, away = 0, cap = true) {
  const step = Math.round(down * 6) / 6, long = Math.max(40, w - x + 10), key = `${step},${cloth},${long}`; let art = arms.get(key); const low = down > 0.75 ? 3 : 0, [a, b] = [Math.round(x), Math.round(y)];
  if (cap) { pad.drawImage(plateOf(low), a - 20, b - 22); glow.globalAlpha = 0.3 + 0.7 * Math.max(0, down); dot(glow, a - 7, b - 12 + low, 14, 4, tone('red', 5)); glow.globalAlpha = 1; }
  if (!art) {
    const p = plate(long + 34, ARM.h), at = 22, floor = 62, tip = floor - 11 - (step < 0.76 ? (1 - step) * 13 : -2), mid = floor - 24 - (1 - step) * 9, end = floor - 26 - (1 - step) * 4;
    p.seg(at + 24, mid, at + 7, (mid + tip) / 2 - 2, 5.4, 'fur', 5.4, 1); p.seg(at + 7, (mid + tip) / 2 - 2, at - 1, tip, 5, 'fur', 5.8, 1); p.seg(at + 22, mid + 1, at + 7, (mid + tip) / 2, 2, 'rose', 5.4); p.seg(at + 7, (mid + tip) / 2, at + 1, tip - 1, 1.6, 'rose', 5.8);
    p.seg(at + 36, mid, long + 40, end, 10, 'case', 3.4, 1.8); p.dye('case', CLOTHS[cloth]); const cuff = CUFFS[cloth]; p.seg(at + 28, mid - 8, at + 28, mid + 8, 3.6, cuff, 5.4, 1); p.seg(at + 33, mid - 8, at + 33, mid + 8, 2, cuff, 4.2, 1); arms.set(key, art = p.paint({ edge: '#0b0923' }));
  }
  pad.drawImage(art, a - 22 + Math.round(away), b - 62);
}
const caps = new Map<number, HTMLCanvasElement>();
function plateOf(low: number) { let art = caps.get(low); if (!art) { const p = plate(40, 26); p.poly([[3, 16], [37, 16], [34, 23], [6, 23]], 'leaf', 4, 1.4); p.oval(20, 16, 17, 4, 'leaf', 5); p.oval(20, 15, 13.4, 3.2, 'leaf', 2.6); p.box(8, 9 + low, 24, 6 - low, 'red', 3.4); p.oval(20, 14, 12, 3, 'red', 3.2); p.oval(20, 9 + low, 12, 3.6, 'red', 5.2, 1); p.box(12, 7 + low, 8, 1, 'red', 7); caps.set(low, art = p.paint({ edge: '#0b0923' })); } return art; }
/** 長い耳の振り。7 つめに向けて振り上げ、打って、しばらく押さえる */
export function swing({ n, k }: Tick) { if (n === 5) return k < 0.35 ? 0.1 - k * 0.6 : -0.1 - (k - 0.35) * 1.38; if (n === 6) return k < 0.06 ? -1 + k / 0.06 * 2 : 1; if (n === 7) return Math.max(0.1, 1 - k * 1.6); return 0.1 + (k < 0.2 ? 0.12 : 0); }
