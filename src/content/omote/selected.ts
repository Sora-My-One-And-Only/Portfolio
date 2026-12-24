import type { Locale } from '../interface-copy';

/** 文字をなぞっている間だけ、選んだ所の続きに見える一文。もとのページには、どこにも書かれていない。短くする（1 行に収まらないと、出せない） */
export const SELECTED: Record<Locale, readonly string[]> = {
  ja: ['ここは、消したはずなのに', '……これ、わたしが書いたんじゃない', 'まだ、うしろにいるよ', 'なぞらないで', 'その人は、もう読めない'],
  zh: ['这一句明明已经删掉了', '……这不是我写的', '还在你后面', '别划了', '那个人已经读不到了'],
  en: ['this line was deleted', '...I did not write this', 'still behind you', 'stop tracing me', 'they can no longer read this'],
};
