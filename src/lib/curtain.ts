/**
 * 名前を呼んだあとの幕切れの絵（lib/finale）が、里版の表紙を覆っているかどうか。
 * 表紙は、幕の裏で先に入れ替わり、用意だけして待つ。裏で動かしておくと、開いたときには標志が何枚も進んでいて、描く仕事も 2 重になるため。
 * 先に space が上がって、うしろの宇宙が動き出し、そのあと mark が上がって、標志が流れ始める。
 * 幕切れを通らずに開いたときは、はじめから、どちらも上がっている。
 */
type Part = 'space' | 'mark';

const down = new Set<Part>();
const waiting = new Map<Part, Set<() => void>>([['space', new Set()], ['mark', new Set()]]);

/** 幕が上がるとき、標志はもう組み上がっているか。上がったあとも、次に幕が下りるまで覚えておく */
let formed = false;

export const curtain = {
  /** whole なら、標志は幕の上で組み上がる。下で待つ標志は、整った姿のまま、そっくり入れ替わる */
  lower(whole = false) {
    formed = whole;
    down.add('space').add('mark');
  },
  formed: () => formed,
  raise(part: Part) {
    if (!down.delete(part)) return;
    const calls = [...waiting.get(part)!];
    waiting.get(part)!.clear();
    calls.forEach(call => call());
  },
  covers: (part: Part) => down.has(part),
  /** 上がったら呼ぶ。もう上がっているときは、何もしない。戻り値を呼ぶと、待つのをやめる */
  onRaise(part: Part, call: () => void) {
    if (down.has(part)) waiting.get(part)!.add(call);
    return () => { waiting.get(part)!.delete(call); };
  },
};
