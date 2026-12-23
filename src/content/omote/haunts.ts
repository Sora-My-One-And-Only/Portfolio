import type { Locale } from '../interface-copy';

interface HauntWords {
  /** 黒塗りの下から、一瞬だけ見える言葉。短い順（塗られた幅に入るものを選ぶ） */
  under: string[];
  /** 「鍵がかかっています」の札が、一瞬だけ言い換えられる言葉 */
  lock: string[];
  /** 押し続けて、中のものが起きたときの言葉（lib/prodding.ts） */
  awake: string[];
}

/** 鍵のかかった項目の、ときどき起きる変化で見える言葉（動きは lib/haunts.ts）。名前の手がかりは書かない */
export const HAUNT_WORDS: Record<Locale, HauntWords> = {
  ja: {
    under: ['目', 'しっ', '見るな', '起きてる', 'たすけて', '開けないで', '中にいるよ', 'まだここにいる'],
    lock: ['中から鍵がかかっています', '中に、だれかいます', 'さっきまで開いていました', 'たたかないで'],
    awake: ['起きちゃった', 'そこにいるんだね', '見つけた'],
  },
  zh: {
    under: ['嘘', '救我', '别看', '它醒了', '不要打开', '里面有人', '我还在这里'],
    lock: ['是从里面锁上的', '里面有人', '刚才还开着', '别敲了'],
    awake: ['它醒了', '你在外面啊', '找到你了'],
  },
  en: {
    under: ['no', 'shh', 'help', 'it woke', 'still here', 'do not open', 'someone is in here'],
    lock: ['Locked from the inside', 'Someone is in there', 'It was open just now', 'Stop knocking'],
    awake: ['It is awake', 'So you are out there', 'Found you'],
  },
};
