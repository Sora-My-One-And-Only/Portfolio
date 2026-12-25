import type { Locale } from '../interface-copy';

export type OuterEgg = 'fire' | 'whistle' | 'drums' | 'banjo' | 'flute' | 'harmonica' | 'piano' | 'moon' | 'gather' | 'loop';

/** Outer Wilds の世界だけの言葉。隠してある物（彩蛋）の名前（読み上げと、Tab で選んだとき用） */
export const OUTER_WORDS: Record<Locale, Record<OuterEgg, string>> = {
  ja: {
    fire: 'たき火', whistle: '口笛を吹くうさぎ', drums: '太鼓のうさぎ', banjo: 'バンジョーのうさぎ', flute: '笛のうさぎ', harmonica: 'ハーモニカのうさぎ',
    piano: 'ピアノのうさぎ', moon: 'くもった小さな月', gather: 'みんなのたき火', loop: '残り時間の時計',
  },
  zh: {
    fire: '篝火', whistle: '吹口哨的兔子', drums: '打手鼓的兔子', banjo: '弹班卓琴的兔子', flute: '吹笛子的兔子', harmonica: '吹口琴的兔子',
    piano: '弹钢琴的兔子', moon: '云雾笼罩的小月亮', gather: '大家的篝火', loop: '倒计时',
  },
  en: {
    fire: 'Campfire', whistle: 'Whistling rabbit', drums: 'Drumming rabbit', banjo: 'Banjo rabbit', flute: 'Flute rabbit', harmonica: 'Harmonica rabbit',
    piano: 'Piano rabbit', moon: 'Small clouded moon', gather: 'Shared campfire', loop: 'Countdown clock',
  },
};
