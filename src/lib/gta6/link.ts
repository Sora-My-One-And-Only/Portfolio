import type { Gta6Word } from '../../content/world-words/gta6';
import { touchable } from '../touch';

/** 広い版面の条件。world-gta6-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 場面が、升を動かしている間だけ、html に付く印（広い画面で、景色が描けていて、動きを減らさない設定のとき） */
export const ROLLING = 'data-rolling';
/** 画面の部品と、うしろの場面とのやりとり。部品が書き、場面が毎コマ読む */
export const link = {
  /** プロフィール：指している升の、場面の名前 */
  door: '',
  /** 連絡先：メールのボタンを指している */
  call: false,
  /** ヘッダーから、離れた章へ飛ぶとき：着く章。間の章を通らず、じかに組み替える */
  goal: null as number | null,
};
export type Egg = 'gator' | 'neon' | 'horn' | 'blimp';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
export const say = (line: { egg: Egg; word: Gta6Word } | null) => eggs.say(line);
