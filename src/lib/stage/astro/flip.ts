/** 章が替わると決めるまでの間・立っている物を畳む間（秒） */
const [SURE, FOLD] = [0.05, 0.17];

/**
 * 舞台の返り。章が替わると、上の物を畳み、舞台ごと半回転して、裏に用意しておいた次の章を、上へ出す。
 * スクロールの途中で止めても、斜めのままにはならず、いつも、どちらかの章が、きちんと上を向く
 */
export function flip(calm: boolean) {
  let [top, next, shown, angle, rest, fast, wait, folding, turning] = [0, 0, 0, 0, 0, 0, 0, 0, false];
  const settle = (k: number) => { top = next = shown = k; angle = rest = 0; fast = wait = folding = 0; turning = false; };
  return {
    /** いま上を向いている（か、上を向こうとしている）章 */
    get now() { return next; },
    /** 返っている最中か */
    get busy() { return turning || folding > 0; },
    /** 章 k の立っている物を、出しておくか */
    seen: (k: number) => k === shown,
    /** 章 k の地面が、舞台のどちらかの面にあるか */
    on: (k: number) => k === top || k === next,
    /** 章 k の面の、傾き（横の軸のまわり。0 で、上を向いている） */
    lean: (k: number) => (k === next ? rest - angle : -angle),
    settle,
    /** want は、画面のスクロールが指す章。返り始めた瞬間と、はまった瞬間だけ、知らせを返す */
    tick(dt: number, want: number): 'turn' | 'lock' | null {
      if (calm) { if (want === top) return null; settle(want); return 'turn'; }
      if (turning) {
        // はじめは軽く、最後に、かちりとはまって、少しだけ行きすぎる
        fast += ((rest - angle) * 150 - fast * 17.5) * dt; angle += fast * dt;
        const left = Math.abs(rest - angle);
        if (left < Math.PI * 0.3 && shown < 0) { shown = next; return 'lock'; }
        // 通りすぎただけの章では、落ち着くのを待たずに、次へ
        if (left < 0.004 && Math.abs(fast) < 0.05 || (shown >= 0 && left < 0.06 && want !== next)) settle(next);
        return null;
      }
      if (folding > 0) {
        folding -= dt; if (folding > 0) return null;
        folding = 0; if (want === top) { shown = top; return null; }
        next = want; rest = Math.PI * Math.sign(next - top); turning = true; return 'turn';
      }
      wait = want === top ? 0 : wait + dt;
      if (wait > SURE) { wait = 0; folding = FOLD; shown = -1; }
      return null;
    },
  };
}
