import type { ScarletWord } from '../../content/world-words/scarlet';
import { touchable } from '../touch';

/** 画面の部品と、うしろの場面とのやりとり。部品が書き、場面が毎コマ読む。どれも、ページを開いている間だけのもの */
export const link = {
  /** プロフィール：指している入口（-1 はなし） */
  power: -1,
  /** ゲーム分析：選んでいる記事 */
  node: 0,
  /** 連絡先：ボタンに触れているか。押した時刻（ミリ秒） */
  near: false, sent: -1e9,
};
export type Egg = 'cone' | 'pot' | 'talk' | 'gift';
const eggs = touchable<Egg>();
export const { touch, onTouch, said, watchLine } = eggs;
export const say = (line: { egg: Egg; word: ScarletWord } | null) => eggs.say(line);
