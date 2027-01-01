import { frontArticles } from '../../../content/front-page';
import type { DoctorWord } from '../../../content/world-words/doctor';
import type { DoctorEgg } from '../../doctor/link';
import { clamp, ramp } from '../maths';
import type { Turn } from '../plays';

/** 章の順に、隠してある彩蛋 */
export const EGGS: DoctorEgg[] = ['sleeve', 'locker', 'bell', 'bug', 'coffee', 'intern'];
/** 長さと台詞（秒）。still は、動きを減らす設定で見せる 1 枚と、見せている長さ */
export const PLAYS: Record<DoctorEgg, Turn<DoctorWord>> = {
  sleeve: { long: 2.8, lines: [['dressed', 1.0, 2.7]], still: [1.2, 2], chapter: 0 },
  locker: { long: 4.4, lines: [['awake', 0.9, 3.2]], still: [1.6, 2.4], chapter: 1 },
  bell: { long: 5.6, lines: [['home2', 3.9, 5.5]], still: [4.2, 2], chapter: 2 },
  bug: { long: 5.2, lines: [['visit', 3.2, 5.1]], still: [3.6, 2.2], chapter: 3 },
  coffee: { long: 7.4, lines: [['third', 1.3, 3.4], ['snore', 4.5, 6.8]], still: [2, 2.4], chapter: 4 },
  intern: { long: 4.0, lines: [['unseen', 1.0, 2.5]], still: [1.6, 2.2], chapter: 5 },
};
const out = (t: number, a: number, b: number) => 1 - (1 - ramp(a, b, t)) ** 2;

let cloth = 0, turned = false;
/** いまの袖の柄。着替えは、耳が画面の外にいる間に済ませる */
export function sleeve(t: number, many: number) { if (t < 0) { turned = false; return { cloth, away: 0 }; } if (t > 0.5 && !turned) { turned = true; cloth = (cloth + 1) % many; } return { cloth, away: 170 * (t < 0.55 ? ramp(0.12, 0.5, t) ** 2 : 1 - out(t, 0.62, 1.0)) }; }
/** 戸棚の戸の開き方と、中から出てくるうさぎ。x は、戸棚からの横のずれ、up は、跳ねている高さ */
export function sleepless(t: number) { if (t < 0) return null; const go = ramp(0.2, 0.55, t), back = ramp(3.4, 3.8, t); return { open: ramp(0.05, 0.2, t) - ramp(3.95, 4.15, t), x: -38 * (go - back), up: 22 * (4 * go * (1 - go) + 4 * back * (1 - back)), jump: (go > 0 && go < 1) || (back > 0 && back < 1), seen: t > 0.12 && t < 3.95 }; }
/** 呼び出しぼたん：画面ぜんたいの窓が、ひと回り踊って戻る進み（0〜1） */
export const touring = (t: number) => (t < 0 ? 0 : clamp((t - 0.15) / 3.4));
/** 虫が渡り歩く、写真の番号。2 段に並んでいるので、終わりは、医生の手が届く、下の段の左の端にする */
const MANY = frontArticles('doctor').length, LOW = Math.ceil(MANY / 2);
export const TRAIL = [MANY - 1, 1, LOW + 1, 2, 0, 1, LOW];
const HOP = 0.4;
/** 虫の居場所：何枚目から何枚目へ、どこまで来たか。hit は、たたかれてからの秒 */
export function crawl(t: number) { if (t < 0) return null; const at = Math.max(0, t - 0.2) / HOP, n = Math.min(TRAIL.length - 1, Math.floor(at)); return { from: n ? TRAIL[n - 1] : -1, to: TRAIL[n], k: n === TRAIL.length - 1 && at >= TRAIL.length ? 1 : Math.min(1, at - n), hit: t - 3.15, been: TRAIL.slice(0, Math.floor(at) + (at % 1 > 0.8 ? 1 : 0)) }; }
/** 喫茶の客：飲む → 目がさえすぎる → 眠りこむ */
export type Drinker = 'calm' | 'drink' | 'buzz' | 'fade' | 'asleep';
export const drinker = (t: number): Drinker => (t < 0.15 || t > 7 ? 'calm' : t < 1.2 ? 'drink' : t < 3.7 ? 'buzz' : t < 4.4 ? 'fade' : 'asleep');
/** 右の端の耳の持ち主：耳が引っこみ、顔が少しのぞいて、あわてて隠れる */
export function peeker(t: number) { if (t < 0) return { away: 0, head: 0 }; return { away: 170 * (ramp(0.1, 0.4, t) ** 2 - out(t, 3.1, 3.6)), head: out(t, 0.6, 0.95) - ramp(2.55, 2.68, t) }; }
