import type { Locale } from '../interface-copy';

/** It Takes Two の世界の、彩蛋の名前（読み上げのため。画面には出さない）と、説教好きの本が、押すたびに 1 章ずつ読む言葉（lib/scene/pair-book.ts） */
export interface PairWords {
  yarn: string;
  felt: string;
  book: string;
  family: string;
  lectures: readonly string[];
}

export const PAIR_WORDS: Record<Locale, PairWords> = {
  ja: {
    yarn: '左の布の丘にいる、毛糸のうさぎ', felt: '右の布の丘にいる、フェルトのうさぎ', book: '丘のうしろに隠れた、めがねの本', family: 'ハートの下に座った、ぬいぐるみたち',
    lectures: [
      '第一章。ソファは二人で運べ。ただし、どっちへ回すかは、階段の前に決めておくこと。',
      '第四章。けんかを次の日に持ちこむな。だから、朝いちばんに始めなさい。',
      '第七章。相手の話を聞くこと。では、これから四十分、わたしが話す。',
      '第十二章。家事は公平に。きみたちが動く。わたしが口を出す。',
      '第二十章。息が合うとは、同時に「なんでもいい」と答えることである。',
      '最終章。……破られているな。前の二人のしわざだ。',
    ],
  },
  zh: {
    yarn: '左边布山坡上的毛线兔', felt: '右边布山坡上的毛毡兔', book: '躲在山坡后面、戴眼镜的书', family: '坐在爱心下面的布偶们',
    lectures: [
      '第一章：沙发要两个人抬。往哪边转，上楼梯之前就得说好。',
      '第四章：吵架不能过夜。所以要趁早，最好一起床就吵。',
      '第七章：要学会倾听。现在，请听我讲四十分钟。',
      '第十二章：家务要公平。你们负责做，我负责说。',
      '第二十章：什么叫默契？就是同时说出“随便”。',
      '最后一章：……被人撕掉了。八成是上一对干的。',
    ],
  },
  en: {
    yarn: 'The knitted rabbit on the left hill', felt: 'The felt rabbit on the right hill', book: 'A book with glasses, hiding behind the hill', family: 'The stuffed family sitting under the heart',
    lectures: [
      'Chapter one. It takes two to carry a sofa. Agree on which way to turn before the stairs.',
      'Chapter four. Never go to bed angry. So start arguing at breakfast.',
      'Chapter seven. Learn to listen. I will now speak for forty minutes.',
      'Chapter twelve. Share the chores. You do them, I comment.',
      'Chapter twenty. True harmony is saying “I don’t mind” at the same time.',
      'Final chapter… Torn out. The last couple, no doubt.',
    ],
  },
};
