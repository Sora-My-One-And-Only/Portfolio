import { flown, hop } from './hop';
import type { Mood } from './mochi';
import type { Street } from './street';

/** 1 回の移動の長さ（秒）。遠くへ行くときも、待たせすぎない */
const spanOf = (steps: number) => Math.min(1.8, 1.12 + 0.12 * Math.max(0, steps - 1)), /** 画面の左から来るとき */ COMES = 1.12;
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
/** いまの足どり。from が -1 なら、まだ、だれもいない（画面の外から来る） */
export interface Leg { from: number; to: number; /** 進みぐあい（0〜1。1 なら、着いている） */ t: number; /** カメラの進みぐあい。少し先に動き始め、少し遅れて止まる。遠くへ行くときも、もちから離れる幅（m）は変えない */ k: number }
/** 通りを渡り歩く、もち 1 羽の足どり。行き先が替わったら、いまの移動を急いで済ませてから、次へ向かう */
export function walker(road: Street) {
  const jump = hop(); let [at, to, clock, span] = [-1, -1, 0, 1];
  return {
    /** はじめから、その置き場で、物を含んで待っている */ stand(i: number) { at = i; to = -1; clock = 0; },
    /** 画面の左から、跳びこんでくる */ enter(i: number) { at = -1; to = i; clock = 0; span = COMES; },
    /** だれもいない、はじめの形に戻す */ clear() { at = to = -1; clock = 0; },
    /** 向かっている先（着いていれば、いまいる所）。まだなら -1 */ get goal() { return to >= 0 ? to : at; }, get idle() { return to < 0; },
    /** 次の置き場へ飛び立つ。まだできていなければ、作るのを頼んで、false を返す */
    leave(i: number) { if (!road.stops[i]) { void road.make(i); return false; } to = i; clock = 0; span = spanOf(Math.abs(i - at)); return true; },
    /** 1 コマ進める。goal は、いま行きたい所（途中で替わったら、急ぐ） */
    step(goal: number, dt: number): Leg { if (to >= 0) { clock += dt * (goal === to ? 1 : 1.8); if (clock >= span) { at = to; to = -1; clock = 0; } } const t = to >= 0 ? clock / span : 1; if (to < 0 || at < 0) return { from: at, to: to >= 0 ? to : at, t, k: 1 }; const lead = ease((t - 0.06) / 0.64), run = flown(t); return { from: at, to, t, k: run + (lead - run) / Math.max(1, Math.abs(to - at)) }; },
    /** もちの様子を、mood に書く */ fill(mood: Mood, { from, to: next, t }: Leg, dt: number, time: number, calm: boolean) { const b = road.stops[next]!; jump.fill(mood, t < 1 && from >= 0 ? road.stops[from] : null, b, t, dt, time, calm); },
  };
}
export type Walker = ReturnType<typeof walker>;
