import { BANDS, cutout, fronts } from '../../sifu/strokes';
import { clamp, ramp } from '../maths';

const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'], NONE = Array<number>(BANDS).fill(0);
/** 筆で、遠くの章へ飛ぶとき：塗りつぶすまで・次の絵が出てくるまで（秒） */
const [HIDE, SHOW] = [0.46, 0.56];
/** いま描くもの：a は前の章、b は次の章（塗り替えの途中だけ）、f は進み。seam は、縦に長い画面での、章の境目の高さ（0〜1） */
export interface Now { a: number; b: number | null; f: number; wet: number[]; dry: number[]; seam: number; jump: boolean }

/** どの章を、どこまで塗り替えたかを、スクロールの位置から決める */
export function turner() {
  let shown = -1, last = -1, jump: { from: number; to: number; t: number } | null = null;
  const rest = (a: number): Now => ({ a, b: null, f: 0, wet: NONE, dry: NONE, seam: -1, jump: false });
  return {
    /** 章を画面に留めて、その場で塗り替えるとき。goal は、スクロールの位置（章の番号。移る間は小数） */
    held(goal: number, dt: number): Now {
      if (shown < 0) shown = goal;
      if (!jump && Math.abs(goal - shown) > 1.3) jump = { from: Math.round(shown), to: -1, t: 0 };
      if (jump) {
        // 行き先に着くまでは、塗りつぶしたまま待つ
        const still = Math.abs(goal - last) < 0.003; last = goal; if (jump.to < 0) { jump.t = Math.min(HIDE, jump.t + dt); if (jump.t >= HIDE && still) jump.to = Math.round(goal); } else jump.t += dt;
        const wet = fronts(0).wet.map((_, j) => ramp(0, 1, (jump!.t / HIDE - 0.09 * j) / 0.55)), dry = NONE.map((_, j) => (jump!.to < 0 ? 0 : ramp(0, 1, ((jump!.t - HIDE) / SHOW - 0.09 * j) / 0.55))), { from, to } = jump;
        if (to >= 0 && jump.t >= HIDE + SHOW) { shown = to; jump = null; return rest(to); } return { a: from, b: to < 0 ? from : to, f: 1, wet, dry, seam: -1, jump: true };
      }
      last = goal; shown += (goal - shown) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal - shown) < 0.0015) shown = goal;
      const a = Math.min(IDS.length - 1, Math.floor(shown + 0.0005)), f = clamp(shown - a); if (f < 0.002 || a === IDS.length - 1) return rest(a); if (f > 0.998) return rest(a + 1); return { a, b: a + 1, f, ...fronts(f), seam: -1, jump: false };
    },
    /** ふつうに流れるページのとき：章の境目を、そのまま、絵の境目にする */
    flow(high: number, positions?: number[]): Now {
      shown = -1; jump = null; const tops = positions ?? IDS.map(id => document.getElementById(id)?.getBoundingClientRect().top ?? 9e9); let a = 0; tops.forEach((top, i) => { if (top <= 1) a = i; }); const next = tops[a + 1] / high;
      return a + 1 < IDS.length && next < 1.06 ? { a, b: a + 1, f: clamp(1 - next), wet: NONE, dry: NONE, seam: next, jump: false } : rest(a);
    },
    reset() { shown = -1; jump = null; },
  };
}
/** 文章も、うしろの筆あとと同じ形に切り抜く。now が無ければ、切り抜きをやめる */
export function cutText(now: Now | null, wide: number, high: number) {
  IDS.forEach((id, i) => {
    const one = document.querySelector<HTMLElement>(`#${id} .sf-in`); if (!one) return; let clip = '';
    if (now) { const { a, b, wet, dry } = now; clip = b === null ? (i === a ? 'none' : 'inset(50%)') : i === a ? cutout(wet, wide, high, 'old') : i === b ? cutout(dry, wide, high, 'new') : 'inset(50%)'; if (clip === 'none') clip = ''; }
    if (one.style.clipPath !== clip) one.style.clipPath = clip; one.toggleAttribute('data-out', clip.startsWith('inset'));
  });
}
