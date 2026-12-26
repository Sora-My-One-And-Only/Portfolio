import { clamp } from '../maths';

const LAST = 5, /** 遠くの章へ飛ぶとき：時間を止めておく長さと、片が落ちきるまで（秒） */ [HOLD, FALL] = [0.42, 0.95], STOP = 0.33;
/** いま描くもの：a は切られる章、b は次の章（切っている間だけ）、f は進み（0〜1）、kind は切り方（0〜4） */
export interface Now { a: number; b: number | null; f: number; kind: number }
/** スクロールの位置から、どの章を、どこまで切ったかを決める */
export function turner() {
  let shown = -1, last = -1, jump: { from: number; to: number; t: number } | null = null; const rest = (a: number): Now => ({ a, b: null, f: 0, kind: 0 });
  return {
    held(goal: number, dt: number): Now {
      if (shown < 0) shown = goal; if (!jump && Math.abs(goal - shown) > 1.3) jump = { from: Math.round(shown), to: -1, t: 0 };
      if (jump) {
        // 行き先に着くまでは、切れたまま、時間を止めて待つ
        const still = Math.abs(goal - last) < 0.003; last = goal; if (jump.to < 0) { jump.t = Math.min(HOLD, jump.t + dt); if (jump.t >= HOLD && still) jump.to = Math.round(goal); if (jump.to < 0 || jump.to === jump.from) { if (jump.to >= 0) { shown = jump.to; jump = null; return rest(shown); } return { a: jump.from, b: jump.from, f: jump.t / HOLD * STOP, kind: 3 }; } }
        jump.t += dt; const { from, to, t } = jump; if (t >= HOLD + FALL) { shown = to; jump = null; return rest(to); } return { a: from, b: to, f: STOP + (t - HOLD) / FALL * (1 - STOP), kind: 3 };
      }
      last = goal; shown += (goal - shown) * (1 - Math.exp(-dt * 8)); if (Math.abs(goal - shown) < 0.0015) shown = goal; const a = Math.min(LAST, Math.floor(shown + 0.0005)), f = clamp(shown - a); if (f < 0.002 || a === LAST) return rest(a); if (f > 0.985) return rest(a + 1); return { a, b: a + 1, f, kind: a };
    },
    reset() { shown = -1; jump = null; },
  };
}
