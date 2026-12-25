import type { Locale } from '../interface-copy';

/** 裂け目の中で書かれることの、もとになる事実。どれも確かめられたことだけ（lib/page-fx/rift.ts） */
export interface RiftFacts {
  /** 窓を離れた時刻と、このページを開いた時刻 */
  left: string;
  came: string;
  /** 窓を離れたのは、何回目か */
  times: number;
  /** 開いてから何分か */
  minutes: number;
  /** 教えてくれた名前。なければ空 */
  name: string;
}

/** 明かりが割れたあと、ページぜんたいに起きる故障（lib/page-fx/）で見える言葉 */
export const PAGE_FX_WORDS: Record<Locale, {
  /** 描きかけのページの余白に、赤鉛筆で書いてある覚え書き。回ごとに 1 つ */
  memos: readonly ((now: string, came: string) => string)[];
  rift: {
    /** 離れている間に、ソースコードへ書き足される行。回ごとに 1 組。最後の行は、書きかけのまま止まる */
    away: readonly ((facts: RiftFacts) => readonly string[])[];
    /** 戻ってきた人に気づいて、書きかけを消して打ち直す一言 */
    back: string;
    /** 訪問者が触って裂けたとき */
    touched: readonly string[];
  };
  /** 窓の外へ出ようとした人を、タブの題名で呼び止める */
  titles: readonly string[];
}> = {
  ja: {
    memos: [() => 'ここで、手が止まる', now => `${now}　まだ見ている`, (_, came) => `${came} に来た人　つぎに描く`],
    rift: {
      away: [
        ({ left }) => [`<!-- ${left} 窓を離れた -->`, '<!-- 見ていないうちに、直しておく -->', '<p>戻ってきても、気づかな'],
        ({ times, came, minutes }) => [`<!-- 離れたのは、これで ${times} 回目 -->`, `<!-- ${came} に来て、${minutes} 分たった -->`, '<p>つぎに戻ってきたときは、もう'],
        () => ['<!-- 裏を見られたのは、はじめてじゃない -->', '<!-- ページは、もう直すところがない -->', '<p>こんどは、見ている人のほうを書きか'],
      ],
      back: '<p>おかえり</p>',
      touched: ['<!-- そこは、まだ縫えていない -->', '<!-- 見ないで -->'],
    },
    titles: ['そっちは、出口じゃない', 'まだ、途中なのに', 'そこを押しても、閉じない'],
  },
  zh: {
    memos: [() => '看到这里，会停下来', now => `${now}　还在看`, (_, came) => `${came} 进来的人　下一个画`],
    rift: {
      away: [
        ({ left }) => [`<!-- ${left} 离开了这个窗口 -->`, '<!-- 趁没人看，先改好 -->', '<p>就算回来了，也不会发'],
        ({ times, came, minutes }) => [`<!-- 这是第 ${times} 次离开 -->`, `<!-- ${came} 进来的，已经 ${minutes} 分钟了 -->`, '<p>等下次回来的时候，就已经'],
        () => ['<!-- 背面不是第一次被看到了 -->', '<!-- 网页已经没有要改的地方了 -->', '<p>接下来，要改的是正在看的'],
      ],
      back: '<p>你回来了</p>',
      touched: ['<!-- 那里还没有缝好 -->', '<!-- 别看 -->'],
    },
    titles: ['那边不是出口', '还没看完呢', '按那里也关不掉'],
  },
  en: {
    memos: [() => 'they stop scrolling here', now => `${now}  still looking`, (_, came) => `came in at ${came}  draw next`],
    rift: {
      away: [
        ({ left }) => [`<!-- ${left} left the window -->`, '<!-- fix it while no one is looking -->', '<p>They will come back and never noti'],
        ({ times, came, minutes }) => [`<!-- times they have looked away: ${times} -->`, `<!-- here since ${came}. minutes so far: ${minutes} -->`, '<p>The next time they come back, it will alre'],
        () => ['<!-- not the first time they saw the back -->', '<!-- nothing left to fix on this page -->', '<p>Next, rewrite the one who is read'],
      ],
      back: '<p>Welcome back</p>',
      touched: ['<!-- that part is not sewn shut yet -->', '<!-- do not look -->'],
    },
    titles: ['That is not the exit', 'You were not finished', 'That will not close it'],
  },
};
