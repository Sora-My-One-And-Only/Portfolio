import { clamp, mix } from '../stage/maths';
import { HARE, type Hare } from './splat-hare';
import type { Road } from './splat-road';

export interface Seen { /** 窓に写っている、壁の範囲（上の端と高さ） */ y: number; h: number; /** スクロールが止まってからの秒数 */ idle: number; /** マウスの場所（壁の上の px）。なければ null */ pointer: [number, number] | null }
/** 目を出しているときの、水面の高さ（兔の座標） */
const UP = 0.46, FIN = -0.50, UNDER = -2.9;
const chase = (dt: number, k: number) => 1 - Math.exp(-dt * k);

/** 道の墨の中を泳ぐ兔。スクロールについて、耳だけを出して先へ進み、止まると、目を出して、マウスのほうを見る */
export function swimmer(u: number, calm: boolean) {
  const me = { s: 0, v: 0, dip: UNDER, lift: 0, blink: 2, wait: 0, wag: 0, look: [0, 0] as [number, number], born: false, wide: 1 };
  return {
    me,
    /** 1 コマ進める。jumped は、離れた章へ飛んだとき true（そこから顔を出す） */
    tick(dt: number, time: number, road: Road, seen: Seen, busy: boolean, /** そこに文章があるか（あれば、もぐって通りすぎる） */ told: (x: number, y: number) => boolean) {
      const near = road.reach(seen.y + seen.h * 0.60), inside = (s: number) => { const y = road.at(s)[1]; return y > seen.y + seen.h * 0.13 && y < seen.y + seen.h * 0.93; }, rests = road.rests.filter(inside); let jumped = false;
      const goal = busy ? me.s : (seen.idle > 0.28 || calm) && rests.length ? rests.reduce((a, b) => (Math.abs(road.at(b)[1] - seen.y - seen.h * 0.56) < Math.abs(road.at(a)[1] - seen.y - seen.h * 0.56) ? b : a)) : near, away = goal - me.s;
      if (!me.born || calm || (Math.abs(away) > seen.h * 1.7 && !inside(me.s))) { jumped = !calm && me.born; me.born = true; me.s = calm ? goal : clamp(goal - Math.sign(away || 1) * 260 * u, 0, road.long); me.v = 0; me.dip = calm ? UP : UNDER; }
      const cap = 2300 * u, want = clamp(away * 4.6, -cap, cap); me.v += (want - me.v) * chase(dt, 8); if (!calm) me.s = clamp(me.s + me.v * dt, 0, road.long); const speed = Math.abs(me.v), [x, y] = road.at(me.s), [dx, dy] = road.way(me.s), to = me.v < 0 ? -1 : 1;
      me.wait = Math.abs(goal - me.s) < 26 * u && speed < 90 * u ? me.wait + dt : 0; const out = calm || me.wait > 0.16, close = seen.pointer ? Math.hypot(seen.pointer[0] - x, seen.pointer[1] - y) : 1e4, level = told(x, y) ? UNDER : out ? (close < 170 * u ? 0.74 : UP) : FIN;
      me.lift += ((level - me.dip) * 60 - me.lift * 9) * dt; me.dip = calm ? level : me.dip + me.lift * dt; if (me.dip < UNDER) { me.dip = UNDER; me.lift = 0; }
      me.blink -= dt; if (me.blink < -0.13) me.blink = 2.2 + 3.4 * Math.abs(Math.sin(time * 7.3)); const [lx, ly] = seen.pointer ? [seen.pointer[0] - x, seen.pointer[1] - y + 20 * u] : [Math.sin(time * 0.6) * 60, 10], l = Math.hypot(lx, ly) || 1, pull = Math.min(1, l / (90 * u)); me.look = [me.look[0] + (lx / l * pull - me.look[0]) * chase(dt, 9), me.look[1] + (ly / l * pull - me.look[1]) * chase(dt, 9)];
      const lean = clamp(me.v * dx / (900 * u), -1, 1); me.wag += (lean - me.wag) * chase(dt, 7); const flap = Math.sin(time * 15) * Math.min(1, speed / (500 * u)), size = 50 * u;
      const hare: Hare = { ...HARE, at: [x, y - me.dip * size + 6 * u], size, turn: -0.46 * me.wag + 0.05 * flap, ears: [mix(0.12, 0.30, Math.abs(me.wag)) + 0.05 * flap, mix(0.80, 0.24, clamp(speed / (260 * u)))], spread: mix(0.30, 0.05, clamp(speed / (600 * u))), look: [Math.round(me.look[0] * 24) / 24, Math.round(me.look[1] * 24) / 24], eyes: me.blink < 0 ? 0 : 1, dip: me.dip, mouth: close < 170 * u ? 0.5 : 0, squash: 1 + clamp(me.lift * 0.02, -0.12, 0.12) };
      return { hare, at: [x, y + 4 * u] as [number, number], speed, jumped, /** 進む先。ここまで、道を塗っておく */ ahead: me.s + (to > 0 ? 130 * u : 40 * u), way: [dx * to, dy * to] as [number, number] };
    },
  };
}
