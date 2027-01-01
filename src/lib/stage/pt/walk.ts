import { clamp } from '../maths';

/** 章の場所（ページの中）と、記事の壁の、どこまで送ったか */
const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'], LAST = 5;
/** 1 枚の額の前で立ち止まっている分（額と額の間を 1 とする。残りの間に、次の額へ歩く） */
const STAY = 0.46;
/** スクロールした所：章の番号（と、次の章へ移る途中の割合）と、記事の番号（途中は小数） */
export function travel(tales: number) {
  for (let i = LAST; i >= 0; i--) {
    const chapter = document.getElementById(IDS[i]), box = chapter?.getBoundingClientRect(); if (!box || box.top > 0.5) continue; const hold = chapter!.firstElementChild!.getBoundingClientRect().height - innerHeight, done = -box.top;
    const raw = i === 3 ? clamp(done / Math.max(1, hold)) * (tales - 1) : i > 3 ? tales - 1 : 0, step = Math.floor(raw), s = clamp((raw - step - STAY / 2) / (1 - STAY)); return { p: i + (i < LAST ? clamp((done - hold) / Math.max(1, box.height - hold)) : 0), tale: step + s * s * (3 - 2 * s) };
  }
  return { p: 0, tale: 0 };
}
/** 歩く速さの上限（m/秒）と、追いつく速さ。これより遠くへ一気に飛ぶときは、灯りを落として、着く少し手前から歩く（m） */
const FAST = 8.5, CATCH = 6.5, FARTHEST = 12, NEARLY = 1.5;
/** 送った所へ、歩いて追いつく */
export function walker() {
  let [at, dark, warp, before] = [-1, 0, false, 0];
  return {
    /** いまいる所（道のり。m） */ at: () => at, /** 灯りが落ちている割合（0〜1） */ dark: () => dark, /** goal に、すぐ立つ */ put(goal: number) { at = goal; dark = 0; warp = false; },
    go(goal: number, dt: number) {
      if (at < 0) { at = goal; before = goal; return; } const gap = goal - at;
      if (warp || Math.abs(gap) > FARTHEST) { warp = true; dark = Math.min(1, dark + dt / 0.26); if (dark === 1 && Math.abs(goal - before) < 0.05) { at = goal - Math.sign(gap) * Math.min(NEARLY, Math.abs(gap)); warp = false; } }
      else { const step = gap * (1 - Math.exp(-dt * CATCH)); at += Math.max(-FAST * dt, Math.min(FAST * dt, step)); if (Math.abs(goal - at) < 0.0015) at = goal; dark = Math.max(0, dark - dt / 0.55); }
      before = goal;
    },
  };
}
