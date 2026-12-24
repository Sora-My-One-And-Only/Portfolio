import { gloomAt, type Gloom } from './lamp';

/**
 * 曲と音が、どこからおかしくなるか。画面の暗さ（gloomAt）は下りるとすぐに始まるが、音まで同時に変わると、
 * 読み始めた人にはただの不具合に聞こえる。ふだんはゲーム分析の章に入るまで、名前を探し始めたあとは作品の章に入るまで、ふつうのままにする。
 */
const STARTS = { plain: 'analysis', searching: 'works' } as const;

/** p は、おかしくなり始める所から、いちばん下までの、どこにいるか（0〜1）。曲のおかしさ（0〜1）を返す */
export const strangeAt = (gloom: Gloom, p: number, depth = p) =>
  gloom === 'dark' || gloom === 'calm' ? gloomAt(gloom, depth) : (gloom === 'searching' ? 0.95 : 0.85) * Math.min(1, Math.max(0, p)) ** 1.25;

/**
 * 章の頭が画面の真ん中へ来てから、いちばん下までの、どこにいるか（0〜1）。まだ着いていなければ 0。
 * はじめの会話が終わるまで、本文は隠してあり、位置はどれも 0 と測れる。いちばん下にいると取り違えないよう、置かれていない章は、まだ着いていないと見なす。
 */
export function oddDepth(gloom: Gloom) {
  const start = document.getElementById(STARTS[gloom === 'searching' ? 'searching' : 'plain']);
  if (!start?.getClientRects().length) return 0;
  const from = start.getBoundingClientRect().top + window.scrollY - window.innerHeight / 2;
  const until = document.documentElement.scrollHeight - window.innerHeight;
  return until > from ? Math.min(1, Math.max(0, (window.scrollY - from) / (until - from))) : 0;
}
