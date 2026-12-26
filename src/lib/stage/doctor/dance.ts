import { clamp, mix } from '../maths';
import type { Box } from './kit';

/** 窓の居場所と形。x・y は、画面の真ん中からの距離（ドット）、s は大きさ、a は傾き、sx・sy は、つぶれ */
export interface Step { x: number; y: number; s: number; a: number; sx: number; sy: number; /** 次の部屋が見えている */ next: boolean; /** 線の上に降りた場所と、降りてからの勢い（1→0） */ land: [number, number] }
export const REST: Step = { x: 0, y: 0, s: 1, a: 0, sx: 1, sy: 1, next: false, land: [0, 0] };
/** 1 拍ごとの止まる所：横の位置（画面の幅を 1 とする）、大きさ、次の拍までに跳ねる高さ（画面の高さを 1 とする）、傾き */
type Key = [x: number, s: number, hop: number, tilt: number];
type Trick = 'flip' | 'spin' | 'crush' | 'none';
const EDGE = 11, bend = (k: number) => k * k * (3 - 2 * k);

/** 章のあいだの踊り方。どれも 7 拍で、4 つめの跳ねで部屋が入れ替わる（宙で裏返る・ひと回りする・線の上でぺたんこになる） */
const ROUTES: Record<number, { keys: Key[]; trick: Trick }> = {
  1: { trick: 'flip', keys: [[0, 1, 0.02, 0], [0, 0.62, 0.09, -5], [-0.24, 0.50, 0.12, 7], [-0.04, 0.46, 0.20, -6], [0.18, 0.46, 0.13, 7], [0.27, 0.50, 0.12, -7], [0.05, 0.60, 0.05, 3], [0, 1, 0, 0]] },
  2: { trick: 'spin', keys: [[0, 1, 0.02, 0], [0.05, 0.60, 0.10, 6], [0.26, 0.48, 0.13, -8], [0.10, 0.42, 0.26, 0], [-0.12, 0.42, 0.14, -8], [-0.28, 0.48, 0.12, 6], [-0.07, 0.60, 0.05, -3], [0, 1, 0, 0]] },
  3: { trick: 'crush', keys: [[0, 1, 0.02, 0], [0, 0.66, 0.07, 4], [0, 0.56, 0.13, -5], [0, 0.50, 0, 0], [0, 0.50, 0.18, 5], [0, 0.56, 0.11, -4], [0, 0.66, 0.05, 3], [0, 1, 0, 0]] },
};
/** 呼び出しぼたんを押したときの、ひと回り（部屋は替わらない） */
const TOUR: Key[] = [[0, 1, 0.02, 0], [-0.10, 0.62, 0.14, -8], [-0.30, 0.44, 0.34, 9], [-0.05, 0.36, 0.40, -14], [0.24, 0.38, 0.30, 12], [0.30, 0.46, 0.20, -9], [0.04, 0.62, 0.06, 4], [0, 1, 0, 0]];

/** f（0〜1）を 7 拍に分けて、窓の動きにする。from・to を渡すと、その四角（建物の窓）から出て、または、そこへ帰る */
function play(keys: Key[], trick: Trick, f: number, w: number, h: number, line: number, from?: Box, to?: Box): Step {
  const b = clamp(f) * 7, i = Math.min(6, Math.floor(b)), k = b - i, A = keys[i], B = keys[i + 1], e = bend(k), gate = (box: Box) => ({ x: box.x + box.w / 2 - w / 2, y: box.y + box.h / 2 - h / 2, s: box.w / w });
  const ground = (s: number) => mix(line - h / 2 - (h / 2 + EDGE) * s, 0, bend(clamp((s - 0.66) / 0.34))), spot = (key: Key, n: number) => (n === 0 && from ? gate(from) : n === 7 && to ? gate(to) : { x: key[0] * w, y: ground(key[1]), s: key[1] }), P = spot(A, i), Q = spot(B, i + 1);
  const s = mix(P.s, Q.s, e), x = mix(P.x, Q.x, e), hop = A[2] * h * 4 * k * (1 - k), fresh = i > 0 ? Math.exp(-k * 7) : 0, near = Math.max(0, k - 0.86) / 0.14 * (i < 6 ? 1 : 0); let y = mix(P.y, Q.y, e) - hop, sx = 1 + 0.10 * fresh - 0.03 * near, sy = 1 - 0.15 * fresh + 0.04 * near, a = A[3] * Math.PI / 180 * Math.sin(Math.PI * k), next = i > 3 || (i === 3 && k >= 0.5);
  if (i === 3 && trick === 'flip') sx *= Math.max(0.03, Math.abs(Math.cos(Math.PI * k))); if (i === 3 && trick === 'spin') a = -Math.PI * 2 * e;
  if (trick === 'crush' && (i === 3 || (i === 4 && k < 0.2))) { const flat = i === 3 ? (k < 0.5 ? 1 - bend(k * 2) * 0.95 : 0.05 + bend((k - 0.5) * 2) * 1.12) : 1.17 - k / 0.2 * 0.17; sy = flat; sx = 1 + (1 - Math.min(1, flat)) * 0.22; }
  if (trick === 'none') next = Boolean(from); y += (1 - sy) * (h / 2 + EDGE) * s * (s < 0.98 ? 1 : 0);
  return { x, y, s, a, sx, sy, next, land: [(i > 0 && !(i === 6 && k > 0.8) ? P.x : Q.x) + w / 2, i > 0 ? Math.exp(-k * 3.2) : 0] };
}

/** 章 i から次の章へ移る間の、窓の動き。表紙からは、建物の窓が跳び出し、最後は、建物の窓へ帰っていく */
export function dance(i: number, f: number, w: number, h: number, line: number, rooms: Box[]): Step {
  if (i === 0) return play([[0, 0.05, 0.10, 0], [0.16, 0.10, 0.13, -8], [-0.02, 0.18, 0.16, 9], [-0.22, 0.28, 0.17, -8], [-0.06, 0.38, 0.14, 7], [0.13, 0.48, 0.12, -6], [0.02, 0.62, 0.04, 3], [0, 1, 0, 0]], 'none', f, w, h, line, rooms[0]);
  if (i === 4) return { ...play([[0, 1, 0.02, 0], [-0.03, 0.62, 0.10, 5], [-0.20, 0.48, 0.13, -8], [-0.30, 0.34, 0.16, 8], [-0.12, 0.24, 0.16, -9], [0.06, 0.16, 0.16, 8], [0.18, 0.09, 0.16, -6], [0, 0.05, 0, 0]], 'none', f, w, h, line, undefined, rooms[3]), next: false };
  const { keys, trick } = ROUTES[i]; return play(keys, trick, f, w, h, line);
}
export const tour = (f: number, w: number, h: number, line: number): Step => ({ ...play(TOUR, 'none', f, w, h, line), next: false });
