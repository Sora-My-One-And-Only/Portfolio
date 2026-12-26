import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../stage/egg';
import type { Framing } from './plates';
import { between, JAR_SEAT, jarHome, stand, type Spot } from './ring-ground';
import { smoke } from './ring-mist';
import { ramp, type Moment } from './runner';
import type { Sprite } from './sprites';

/**
 * 表紙の丘で、土にはまって動けない壺。うしろから何度か叩くと、すぽんと抜けて、土を払い、力こぶを見せ、お辞儀をして、
 * 旅人のとなりに座り、一緒に大樹を眺める。お礼の場面では、手前の岸に来ている（ring-bank.ts）
 */

/** 抜けるまでの回数 */
const KNOCKS = 4;
/** 抜けてからの、姿の替わる時刻（秒） */
const LANDS = 0.66, TURNS = 1.25, FLEXES = 2.45, BOWS = 3.95, WALKS = 5.15, SITS = 7.25;
const STEP = 0.35;
/** 最後のひと叩きが聞こえてから、抜けるまで（秒） */
const HEARD = 0.20;

const press = poked('jar', 'jar-knock', 'jar-free', 'jar-hum');
let knocks = 0;
let hitAt = -1e6;
let freeAt = 1e9;
let humAt = -1e6;
let voiceAt = -1e6;
let wriggleAt = 3;
let thuds = 0;

/** 飛び散る土。場所は、foot からの m */
interface Bit { foot: Spot; cell: 'clod' | 'dust'; x: number; y: number; vx: number; vy: number; start: number; long: number; size: number }
let bits: Bit[] = [];
const any = (a: number, b: number) => a + Math.random() * (b - a);

/** 土ぼこりと、土のかたまりを飛ばす。wide は、まわりの広さ */
function scatter(foot: Spot, time: number, dust: number, clods: number, wide: number, high: number) {
  if (calm) return;
  for (let k = 0; k < dust; k++) {
    const side = any(-1, 1);
    bits.push({ foot, cell: 'dust', x: side * wide, y: any(-0.08, 0.10), vx: side * any(0.3, 0.9), vy: any(0.10, 0.45) * high, start: time + any(0, 0.08), long: any(0.6, 1.15), size: any(0.42, 0.86) });
  }
  for (let k = 0; k < clods; k++) {
    const side = any(-1, 1);
    bits.push({ foot, cell: 'clod', x: side * wide * 0.7, y: 0.1, vx: side * any(0.6, 1.7), vy: any(1.5, 2.9) * high, start: time, long: any(0.5, 0.85) * high ** 0.5, size: any(0.35, 0.9) });
  }
}
function flying(framing: Framing, aspect: number, time: number): Sprite[] {
  bits = bits.filter(({ start, long }) => time < start + long);
  return bits.filter(({ start }) => time > start).map(({ foot, cell, x, y, vx, vy, start, long, size: big }): Sprite => {
    const { at, size } = stand(framing, foot), t = time - start, u = t / long;
    if (cell === 'clod') return { cell: 'clod', at: [at[0] + (x + vx * t) * size / aspect, at[1] + (y + vy * t - 4.4 * t * t) * size], size: size * big, turn: vx * t * 5, alpha: 1 - ramp(u, 0.8, 1), tint: [0.92, 0.86, 0.72] };
    const slow = 1 - Math.exp(-t * 3.2);
    return { cell: 'shade', at: [at[0] + (x + vx * slow * 0.5) * size / aspect, at[1] + (y + vy * slow) * size], size: size * big * (0.5 + 0.9 * slow), squash: [1, 1.7], alpha: 0.60 * Math.sin(Math.PI * Math.min(1, u * 1.25 + 0.12)) ** 1.5, tint: smoke(0.37, 0.30, 0.17) };
  });
}

/** 抜け出しているか（座るまでの間も含む） */
export const jarFree = () => freeAt < 1e8;

/** 満足そうにうなる。続けて押しても、声が重ならないよう、間を空ける（体は、押すたびに動く） */
export function mumble(time: number, pan: number) {
  if (time < voiceAt + 0.6) return;
  voiceAt = time;
  soundFX.playEgg('jar-hum', { pan });
}

function knock(home: Spot, time: number, pan: number) {
  if (jarFree()) {
    if (calm || time > freeAt + SITS) { humAt = time; mumble(time, pan); }
    return;
  }
  // 続けて押しても、1 回ずつ、手ごたえを返す
  if (time < hitAt + 0.16) return;
  knocks++;
  hitAt = time;
  soundFX.playEgg('jar-knock', { pan, rate: 0.94 + knocks * 0.06 });
  if (knocks < KNOCKS) { scatter(home, time, 5 + knocks * 2, knocks * 2, 0.75, 0.75); return; }
  freeAt = calm ? time - SITS : time + HEARD;
  soundFX.playEgg('jar-free', { pan, wait: HEARD });
  scatter(home, time + HEARD, 16, 12, 0.8, 1.25);
  tell('jar', 'free');
}

/** 弾んで落ち着く動き。0 から始まって、しぼんでいく */
export const wobble = (since: number, speed: number, fade: number) => (since < 0 || calm ? 0 : Math.exp(-since * fade) * Math.sin(since * speed));

/** 抜けて、はじめに降りる所 */
const landing = (home: Spot) => between(home, JAR_SEAT, 0.34);
/** 抜けてから、座るまで */
function parade(home: Spot, time: number): { cell: string; spot: Spot; up: number; squash: [number, number]; turn: number } {
  const t = time - freeAt, land = landing(home);
  if (t < LANDS) {
    const u = Math.max(0, t / LANDS);
    return { cell: 'jar-free', spot: between(home, land, u), up: 4.4 * u * (1 - u) * 0.95 + 0.25 * (1 - u), squash: [0.94, 1.08], turn: 0.10 * Math.sin(u * 9) };
  }
  const flat = (from: number, much: number) => { const s = t - from; return s < 0 ? 0 : much * Math.exp(-s * 8) * Math.cos(s * 22); };
  if (t < TURNS) return { cell: 'jar-free', spot: land, up: 0, squash: [1 + flat(LANDS, 0.20), 1 - flat(LANDS, 0.20)], turn: 0 };
  if (t < WALKS) {
    const [from, cell] = t < FLEXES ? [TURNS, 'jar-front'] : t < BOWS ? [FLEXES, 'jar-flex'] : [BOWS, 'jar-bow'];
    const s = t - from;
    // 向き直ったら、体をゆすって土を払う。力こぶは、2 度はずむ
    const shake = cell === 'jar-front' && s > 0.30 && s < 0.86 ? 0.055 * Math.sin(s * 46) : 0;
    const bounce = cell === 'jar-flex' && s < 0.9 ? Math.abs(Math.sin(s / 0.45 * Math.PI)) * 0.10 : s < 0.16 ? 0.10 * Math.sin(s / 0.16 * Math.PI) : 0;
    return { cell, spot: land, up: bounce, squash: [1 + flat(from + 0.10, 0.08), 1 - flat(from + 0.10, 0.08)], turn: shake };
  }
  if (t < SITS) {
    const s = t - WALKS, u = Math.min(1, s / (SITS - WALKS - 0.12)), foot = Math.floor(s / STEP), k = s / STEP % 1;
    return { cell: foot % 2 ? 'jar-walk-b' : 'jar-walk-a', spot: between(land, JAR_SEAT, u), up: 0.07 * Math.sin(k * Math.PI), squash: [1, 1], turn: (foot % 2 ? -1 : 1) * 0.085 * Math.sin(k * Math.PI) };
  }
  return { cell: 'jar-seat', spot: JAR_SEAT, up: 0, squash: [1 + flat(SITS, 0.16), 1 - flat(SITS, 0.16)], turn: 0 };
}

let centre: readonly [number, number] = [0.8, 0.9];
/** 押す所（画面の割合。左上が 0） */
export const jarPin = () => centre;

/** 1 コマ進めて、重ねる絵を、奥から順に返す。表紙の場面が見えている間だけ呼ばれる */
export function jarCast(framing: Framing, now: Moment): Sprite[] {
  const time = performance.now() / 1000, home = jarHome(now.aspect), { at, size } = stand(framing, home);
  for (let k = press(); k > 0; k--) knock(home, time, at[0] * 1.2 - 0.6);
  const over = isPointed('jar'), made: Sprite[] = [{ cell: 'pit', at, size }];
  const shadow = (spot: readonly [number, number], big: number, up: number): Sprite => ({ cell: 'shade', at: [spot[0], spot[1] + 0.02 * big], size: big * 1.5 / (1 + up), squash: [1, 0.7], alpha: 0.70 / (1 + up * 2.5) });
  // 最後に叩かれてから抜けるまでの一瞬は、まだ土の中
  const out = time >= freeAt;
  if (!out) {
    // ときどき、自分でも抜けようとする
    if (!calm && now.clock > wriggleAt) wriggleAt = now.clock + 0.9 + any(4, 7);
    const tries = calm ? 0 : Math.max(0, wriggleAt - now.clock < 0.9 ? Math.sin((0.9 - wriggleAt + now.clock) / 0.9 * Math.PI) : 0), hit = time - hitAt;
    const lifted = knocks > 1 || hit < 0.34 || tries > 0.25, loose = 0.4 + knocks * 0.3;
    const turn = 0.055 * loose * wobble(hit, 30, 5) + 0.040 * tries * Math.sin(now.clock * 21) * loose + (over && !calm ? 0.012 * Math.sin(time * 26) : 0);
    const flat = 0.10 * wobble(hit, 24, 7);
    made.push({ cell: lifted ? 'jar-strain' : 'jar-stuck', at: [at[0], at[1] + (0.05 * tries + 0.035 * Math.max(0, knocks - 1)) * size], size, squash: [1 + flat, 1 - flat], turn });
    centre = [at[0], 1 - at[1] - 0.52 * size];
    if (over || hit < 1.4 || bits.length) keepDrawing();
  } else {
    const { cell, spot, up, squash, turn } = parade(home, time), foot = stand(framing, spot), hum = time - humAt;
    const sway = 0.045 * wobble(hum, 26, 3.4) + (over && !calm && cell === 'jar-seat' ? 0.012 * Math.sin(time * 9) : 0), breath = calm ? 0 : 0.008 * Math.sin(now.clock * 1.7);
    made.push(shadow(foot.at, foot.size, up), { cell, at: [foot.at[0], foot.at[1] + (up + 0.06 * Math.max(0, wobble(hum, 13, 4))) * foot.size], size: foot.size, squash: [squash[0] - breath, squash[1] + breath], turn: turn + sway, tint: cell === 'jar-seat' ? [0.86, 0.84, 0.78] : [1, 1, 1] });
    centre = [foot.at[0], 1 - foot.at[1] - 0.72 * foot.size];
    if (time < freeAt + SITS + 1 || over || hum < 1.4 || bits.length) keepDrawing();
    // 降りた所と、座った所にも、土ぼこりが立つ
    if (thuds === 0 && time > freeAt + LANDS) { thuds = 1; scatter(landing(home), time, 8, 0, 0.6, 0.6); }
    if (thuds === 1 && time > freeAt + SITS) { thuds = 2; scatter(JAR_SEAT, time, 5, 0, 0.6, 0.5); }
  }
  // 抜けたあとは、手前の縁を先に描く（壺は、もう穴の手前にいる）
  made.splice(out ? 1 : made.length, 0, { cell: 'rim', at, size });
  made.push(...flying(framing, now.aspect, time));
  return made;
}
