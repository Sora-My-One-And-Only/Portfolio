import { GAME_ANALYSES } from '../game-analysis';
import type { Locale } from '../interface-copy';

const count = GAME_ANALYSES.length;

/** バイオハザード RE:4 の世界だけの言葉。隠してある物（彩蛋）の名前と、起きたことの字幕 */
export const RESCUE_WORDS: Record<Locale, {
  /** 押せる物の名前（読み上げと、Tab で選んだとき用） */
  hen: string; egg: string; rope: string; pistol: string; flame: string; dealer: string; key: string; bob: string;
  /** 拾った物 */
  found: Record<'brown' | 'white' | 'gold', string>;
  /** 武器商人のひとこと。話しかけるたびに、次へ進む */
  deals: readonly string[];
  /** 湖の主に、のみこまれた画面 */
  swallowed: string;
}> = {
  ja: {
    hen: 'めんどり', egg: 'たまごを拾う', rope: '鐘の綱', pistol: 'ハンドガン', flame: '青い火', dealer: '武器商人', key: 'キー', bob: 'うき',
    found: { brown: 'たまごを拾った。', white: '白いたまごを拾った。', gold: '金のたまごを拾った。アタッシュケースにしまった。' },
    deals: [`へへ……いらっしゃい。いい品が ${count} 本入ってるよ。`, '左の棚が、いまの品だ。気になるやつを持っていきな。', '見るだけなら、ただだぜ。'],
    swallowed: 'のみこまれた',
  },
  zh: {
    hen: '母鸡', egg: '捡起鸡蛋', rope: '钟绳', pistol: '手枪', flame: '蓝色火焰', dealer: '武器商人', key: '按键', bob: '鱼漂',
    found: { brown: '捡到一个鸡蛋。', white: '捡到一个白鸡蛋。', gold: '捡到金蛋，放进手提箱了。' },
    deals: [`嘿嘿……稀客。今天有 ${count} 篇好货。`, '新到的都在左边，看上哪篇就拿走。', '光看不买，也不收钱。'],
    swallowed: '被吃掉了',
  },
  en: {
    hen: 'Hen', egg: 'Pick up the egg', rope: 'Bell rope', pistol: 'Handgun', flame: 'Blue flame', dealer: 'Merchant', key: 'Key', bob: 'Fishing float',
    found: { brown: 'Picked up an egg.', white: 'Picked up a white egg.', gold: 'Picked up a gold egg. It went into the attaché case.' },
    deals: [`Heh heh… Welcome. I've got ${count} fine pieces in stock.`, "They're all on the left. Take whichever you like.", 'Looking is free, friend.'],
    swallowed: 'SWALLOWED',
  },
};
