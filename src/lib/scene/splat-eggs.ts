import type { SplatWord } from '../../content/world-words/splat';
import { onTouch, say, type Egg } from '../splat/link';
import { clamp, mix, ramp } from '../stage/maths';
import { plays, type Turn } from '../stage/plays';
import type { Decal } from './splat-draw';
import { A, B, type Team } from './splat-field';
import { HARE, type Hare } from './splat-hare';
import type { Plan, Seat } from './splat-plan';
import { ART } from './splat-posters';

/** 続く長さ・ひとことの出る間・動きを減らす設定で見せる形・章（fin は、どの章にもいるので、そのつど書き替える） */
const PLAYS: Record<Egg, Turn<SplatWord>> = {
  fin: { long: 3.7, lines: [['fin', 1.6, 3.4]], still: [2.2, 3], chapter: 0 }, sign: { long: 5.4, lines: [['sign', 0.8, 2.9], ['oops', 3.3, 5.1]], still: [4.2, 3.4], chapter: 1 }, spray: { long: 3.8, lines: [['spray', 1.0, 3.4]], still: [2, 3], chapter: 2 }, beacon: { long: 4.8, lines: [['beacon', 1.0, 2.0], ['camped', 2.6, 4.5]], still: [1.5, 3], chapter: 3 },
  ears: { long: 3.2, lines: [['ears', 0.5, 2.8]], still: [1.5, 3], chapter: 4 }, tail: { long: 3.2, lines: [['tail', 0.5, 2.8]], still: [1.5, 3], chapter: 4 }, judge: { long: 5.2, lines: [['judge', 0.8, 2.2], ['pass', 2.6, 4.8]], still: [3.2, 3], chapter: 5 },
};
/** 壁のほうに頼むこと：はじけた墨を塗る・粒を飛ばす・波紋を立てる */
export interface Hand { splash(x: number, y: number, r: number, team: Team, seed?: number): void; fling(x: number, y: number, vx: number, vy: number, r: number, team: Team): void; ring(x: number, y: number, strong: number): void }
/** 判を決める所：k が at を、このコマで通りすぎたか */
const hits = (t: number, dt: number, at: number) => t >= at && t - dt < at;
const spurt = (hand: Hand, x: number, y: number, many: number, u: number, team: Team, up = 520) => { for (let i = 0; i < many; i++) { const a = (i + 0.5) / many * 2 - 1; hand.fling(x + a * 24 * u, y, a * 380 * u, -(up + 260 * Math.abs(Math.sin(i * 7.1))) * u, (4 + 6 * Math.abs(Math.sin(i * 3.7))) * u, team); } };

export function eggs(calm: boolean, hand: Hand) {
  const acts = plays<Egg, SplatWord>(PLAYS, onTouch, say, calm); let [spin, pulse, fresh, boards] = [0, 0, true, 0];
  /** 旗：柄の下のほうを、手の所に合わせる */
  const flag = (art: number, x: number, y: number, w: number, turn: number): Decal => { const [s, c] = [Math.sin(turn), Math.cos(turn)], [px, py] = [-0.656 * w, 0.50 * w]; return { x: x - (c * px - s * py), y: y - (s * px + c * py), w, h: w, turn, art, front: true }; };
  return {
    acts,
    /** 泳ぐ兔が、跳んでいる間の姿。跳んでいなければ null */
    leap(dt: number, x: number, y: number, u: number, hare: Hare): Hare | null {
      const t = acts.at('fin'); if (t < 0) return null; const size = 50 * u;
      if (calm) return { ...hare, dip: 0.95, at: [x, y - 0.95 * size], mouth: 0.8 };
      if (t < 0.28) return { ...hare, dip: mix(hare.dip, -2.9, ramp(0, 0.2, t)), at: [x, y - mix(hare.dip, -2.9, ramp(0, 0.2, t)) * size] };
      if (hits(t, dt, 0.29)) { spurt(hand, x, y, 9, u, A); hand.ring(x, y, 3.4); }
      if (t < 1.24) { const k = (t - 0.28) / 0.96, up = 4 * k * (1 - k); return { ...HARE, at: [x, y - 40 * u - up * 190 * u], size, turn: Math.PI * 2 * ramp(0.12, 0.88, k), body: 1, dip: 9, lift: 26 * u, mouth: 0.9, ears: [0.1, 0.2], spread: 0.5, look: [0, -0.4], hands: [[-1.3, 0.55], [1.3, 0.55]], feet: [[-0.7, 2.35], [0.7, 2.35]], squash: 1 - 0.08 * Math.cos(k * Math.PI * 2) }; }
      if (hits(t, dt, 1.25)) { spurt(hand, x, y, 11, u, A, 420); hand.ring(x, y, 4.2); hand.splash(x + 20 * u, y + 8 * u, 46 * u, A, 3.3); }
      const dip = t < 1.5 ? -2.9 : mix(-2.9, 0.98, 1 - Math.exp(-(t - 1.5) * 9) * Math.cos((t - 1.5) * 16)); return { ...hare, dip, at: [x, y - dip * size + 6 * u], mouth: t > 1.6 && t < 2.9 ? 0.75 : 0, eyes: t < 1.75 ? 0 : 1, turn: 0.10 * Math.sin(t * 24) * ramp(2.3, 1.6, t) };
    },
    /** 1 コマ分の、ほかの兔と貼り紙 */
    tick(dt: number, time: number, p: number, main: boolean, { seats, unit: u }: Plan, swim: { x: number; y: number } | null) {
      PLAYS.fin.chapter = Math.max(0, Math.min(5, Math.round(p))); const hares: Hare[] = [], decals: Decal[] = [], mouths = new Map<Egg, { x: number; y: number }>(), at = (name: string) => seats.get(name);
      const stuck = (seat: Seat | undefined, art: number, more: Partial<Decal> = {}) => { if (seat) decals.push({ x: seat.x, y: seat.y, w: seat.w, h: seat.h, turn: seat.turn, art, ...more }); }, speak = (egg: Egg, hare: Hare) => { hares.push(hare); mouths.set(egg, { x: hare.at[0], y: hare.at[1] - hare.size * 1.5 }); }, pop = (t: number, from: number, to: number, up: number) => (calm ? up : mix(-2.9, up, clamp((1 - Math.exp(-Math.max(0, t - from) * 9) * Math.cos(Math.max(0, t - from) * 14)) * (t > from ? 1 : 0))) + (t > to ? -(up + 2.9) * ramp(to, to + 0.3, t) : 0));
      if (swim) mouths.set('fin', { x: swim.x, y: swim.y - 120 * u });
      // 読めない看板：字が、読める字に替わる。声に出して読んだあと、そのまま塗ってしまう
      const sign = at('sign'), t1 = acts.at('sign'), look1 = acts.look('sign');
      if (sign) { const hit = t1 >= 3.1; if (t1 >= 0 && t1 < 0.1 && !fresh) { boards = 1; fresh = true; } if (hits(t1, dt, 3.1) || (calm && t1 > 0 && fresh)) { hand.splash(sign.x - 12 * u, sign.y, sign.w * 0.98, A, 2.7); hand.splash(sign.x + sign.w * 0.62, sign.y + sign.h * 0.5, sign.w * 0.42, A, 6.1); fresh = false; boards = 0; } const drop = boards && t1 < 0.4 ? 1 - ramp(0, 0.32, t1) : 0, turn = sign.turn + 0.03 * look1 * Math.sin(time * 20) + (t1 >= 0 && t1 < 0.7 ? 0.05 * Math.sin(t1 * 40) * (1 - t1 / 0.7) : 0); stuck(sign, t1 > 0.35 && !hit ? ART.plain : ART.sign, { turn, y: sign.y - drop * 90 * u, seen: 1 - drop, front: boards > 0 });
        const seat = at('sign-pool'); if (seat && t1 >= 0) { const dip = pop(t1, 0.3, 4.9, 0.62); speak('sign', { ...HARE, at: [seat.x, seat.y - dip * 46 * u + 4 * u], size: 46 * u, dip, look: t1 < 3.05 ? [clamp((sign.x - seat.x) / (90 * u), -1, 1), -0.75] : [0, 0.2], mouth: t1 > 0.8 && t1 < 2.9 ? 0.25 + 0.3 * Math.abs(Math.sin(t1 * 11)) : t1 > 3.3 ? 0 : 0.1, smile: t1 > 3.1 ? 1 : 0.1, eyes: t1 > 3.6 && t1 < 3.8 ? 0 : 1, ears: [0.12, t1 > 3.1 ? 0.5 : 0.8] }); } }
      // 水まき：回りながら、墨をまき散らす
      const spray = at('spray'), t2 = acts.at('spray');
      if (spray) { const fast = t2 >= 0 && !calm ? 13 * ramp(0, 0.5, t2) * ramp(3.0, 2.2, t2) : 0; spin += dt * (fast + (calm ? 0 : 1.8 * acts.look('spray'))); stuck(spray, ART.spray, { turn: spray.turn + spin }); if (fast > 4 && Math.floor(time * 26) !== Math.floor((time - dt) * 26)) for (let i = 0; i < 3; i++) { const a = spin + 0.72 + i * Math.PI * 2 / 3, v = (150 + 170 * Math.abs(Math.sin(time * 9.7 + i))) * u; hand.fling(spray.x + Math.cos(a) * spray.w * 0.72, spray.y + Math.sin(a) * spray.w * 0.72, Math.cos(a + 0.5) * v, Math.sin(a + 0.5) * v - 120 * u, (3 + 4 * Math.abs(Math.sin(time * 5.3 + i))) * u, i % 2 ? B : A); }
        const seat = at('spray-pool'); if (seat && t2 >= 0) { const dip = pop(t2, 0.7, 3.4, 0.55); speak('spray', { ...HARE, at: [seat.x, seat.y - dip * 44 * u + 4 * u], size: 44 * u, dip, eyes: t2 < 1.7 && !calm ? 0.35 : 1, look: [clamp((spray.x - seat.x) / (80 * u), -1, 1), -0.4], mouth: 0, smile: -0.7, turn: t2 < 1.6 && !calm ? 0.12 * Math.sin(t2 * 34) : 0 }); } }
      // 着地の印：空から降りてきて、着いたとたんに、待ちぶせされる
      const mark = at('mark'), t3 = acts.at('beacon');
      if (mark) { pulse += dt * (calm ? 0 : t3 >= 0 && t3 < 1 ? 3.4 : 0.9 * acts.look('beacon')); const big = 1 + 0.06 * Math.sin(pulse * 5); stuck(mark, ART.mark, { turn: pulse, w: mark.w * big, h: mark.h * big, seen: t3 > 0.95 ? 0.35 : 1 }); if (hits(t3, dt, 0.96)) { hand.splash(mark.x, mark.y, 56 * u, A, 4.4); spurt(hand, mark.x, mark.y, 10, u, A, 380); } if (hits(t3, dt, 2.12)) { hand.splash(mark.x - 8 * u, mark.y - 6 * u, 70 * u, B, 8.2); spurt(hand, mark.x, mark.y - 20 * u, 12, u, B, 460); }
        if (t3 > 0.42 && t3 < 2.12) { const k = calm ? 1 : clamp((t3 - 0.42) / 0.54), size = 30 * u * mix(3.4, 1, k * k), land = ramp(0.95, 1.02, t3) * ramp(1.34, 1.1, t3); speak('beacon', { ...HARE, at: [mark.x, mark.y - 55 * u - (1 - k * k) * 420 * u], size, body: 1, dip: 9, lift: mix(70, 14, k) * u, seen: ramp(0, 0.3, k), mouth: 0.85, squash: 1 + 0.16 * land, hands: k < 1 ? [[-1.35, 0.7], [1.35, 0.7]] : [[-1.2, 0.05], [1.2, 0.05]], feet: [[-0.62, 2.7], [0.62, 2.7]], ears: k < 1 ? [0, 0] : [0.1, 0.5], spread: k < 1 ? 0 : 0.4, turn: k < 1 ? 0.16 * (1 - k) : 0, look: [0, 0.1] }); }
        else if (t3 >= 2.12) { const k = (t3 - 2.12) / 2.6; speak('beacon', { ...HARE, at: [mark.x + Math.sin(t3 * 3) * 9 * u, mark.y - 38 * u - k * 62 * u], size: 28 * u, dip: 9, lift: 10 * u, ghost: 1, eyes: 0.72, look: [Math.sin(t3 * 2.2), 0.5], mouth: 0, seen: ramp(0, 0.1, k) * ramp(1, 0.78, k) }); } }
      // チョコの兔の、どちらから食べるか：耳を押さえる／しっぽを押さえる
      const seat = at('vote-pool'); for (const [egg, art] of [['ears', ART.ears], ['tail', ART.tail]] as const) { const card = at(egg), t = acts.at(egg), look = acts.look(egg); stuck(card, art, { turn: (card?.turn ?? 0) + 0.03 * look * Math.sin(time * 20) + (t >= 0 && t < 0.5 && !calm ? 0.07 * Math.sin(t * 46) * (1 - t * 2) : 0) }); if (!seat || !card || t < 0) continue; const dip = pop(t, 0.12, 2.8, 1.9), near = Math.abs(Math.sin(t * 9)) * 0.06, other = clamp((card.x - seat.x) / (80 * u), -1, 1); speak(egg, { ...HARE, at: [seat.x, seat.y - dip * 40 * u + 4 * u], size: 40 * u, dip, body: 1, turn: 0.05 * Math.sin(t * 22), look: [other, -0.5], smile: -1, mouth: t < 0.9 ? 0.5 : 0, eyes: 1, ears: egg === 'ears' ? [0.62, 0.85] : [0.1, 0.8], hands: egg === 'ears' ? [[-0.72, -0.72 - near], [0.72, -0.72 - near]] : [[-0.42, 1.72 + near], [0.42, 1.72 + near]], squash: 1.03 }); }
      // 審判：眠っていて、起こされると、左右を見くらべて、旗を上げる
      const bench = at('judge'), t5 = acts.at('judge');
      if (bench && main) { const size = bench.w * 0.52, up = calm && t5 >= 0 ? 1 : ramp(2.35, 2.6, t5) * ramp(4.9, 4.6, t5), wake = t5 >= 0 ? ramp(0.05, 0.4, t5) * ramp(5.1, 4.8, t5) : 0, breath = calm ? 0 : Math.sin(time * 1.5) * (1 - wake), look = acts.look('judge') * (1 - wake), glance = t5 > 0.9 && t5 < 1.5 ? -1 : t5 >= 1.5 && t5 < 2.2 ? 1 : 0, y = bench.y + (0.02 * breath) * size, hand_: [number, number] = [mix(0.52, 1.30, up), mix(1.95, -0.35, up)], turn = mix(0.16, 0, wake) + 0.02 * breath;
        const judge: Hare = { ...HARE, at: [bench.x, y], size, turn, body: 1, dip: 9, lift: 6 * u, eyes: Math.max(wake, look > 0.5 ? 0.3 : 0), ears: [mix(0.85, 0.12, wake), mix(0.95, 0.75, wake)], look: [glance, glance ? 0.2 : up > 0.5 ? -0.2 : 0], mouth: up > 0.5 ? 0.6 : 0, smile: wake > 0.5 ? 0.8 : 0.3, hands: [[-0.52, 1.95], hand_], feet: [[-0.62, 2.42], [0.62, 2.42]], squash: 1 + 0.014 * breath }; speak('judge', judge); const [s, c] = [Math.sin(turn), Math.cos(turn)], grip = [bench.x + (c * hand_[0] - s * hand_[1]) * size, y + (s * hand_[0] + c * hand_[1]) * size]; decals.push(flag(ART.flagA, grip[0], grip[1], size * 1.25, mix(1.25, 0.10 + 0.10 * Math.sin(time * 9) * up, up))); decals.push(flag(ART.flagB, bench.x - 0.52 * size, y + 1.95 * size, size * 1.05, -1.35)); }
      const speaks = (egg: Egg) => mouths.get(egg) ?? { x: 0, y: 0 }; acts.tick(dt, p, main, speaks);
      return { hares, decals, busy: acts.at('fin') >= 0 };
    },
    stop: () => acts.stop(),
  };
}
