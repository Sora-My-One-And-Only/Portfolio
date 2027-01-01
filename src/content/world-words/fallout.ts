import type { Locale } from '../interface-copy';

/** 辐射4 の世界だけの言葉 */
const ja = {
  tagline: '明日は来なかった。だから、拾って建てた。', home: '表紙へ', channels: '作品を選ぶ', index: '記事を選ぶ', read: '記事を読む', wait: 'しばらくお待ちください', price: '定価 王冠 3 個',
  /** 新聞の面：いまの面・次の面へ・前の面へ */ leaf: (n: number) => `${n}面`, more: (n: number) => `${n}面へ続く`, back: (n: number) => `${n}面へ戻る`,
  eggs: { car: '道ばたの車', dinner: '給仕の皿', plush: 'テレビの上のぬいぐるみ', till: '売り場のレジ', mail: '丸い戸の郵便受け', dog: '犬' },
  tuneup: '二百年前に、点検へ出すべきだった。', served: '夕食ができました。', stale: '……二百十年前に。', still: 'ずっとこの格好だよ。', caps: '値上げなし。今も王冠 3 個。', sorting: '二百年ぶんの郵便。まだ仕分け中。', paper: '朝刊だ。二百年前の。', slipper: '片方だけ？……いい子だ。', carrot: 'それ、わたしの人形だよ。',
};
type Words = typeof ja;
export type FalloutWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
export const FALLOUT_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: '明天没来。那就捡点东西，自己搭一个。', home: '回到封面', channels: '选择作品', index: '选择文章', read: '阅读文章', wait: '请稍候', price: '定价 三个瓶盖',
    leaf: n => `第 ${n} 版`, more: n => `下转第 ${n} 版`, back: n => `回到第 ${n} 版`,
    eggs: { car: '路边的车', dinner: '管家手里的盘子', plush: '电视机上的布偶', till: '报亭的收银机', mail: '圆门邮筒', dog: '狗' },
    tuneup: '两百年前就该送去保养了。', served: '晚饭做好了。', stale: '……在两百一十年前。', still: '我一直是这个姿势。', caps: '没涨价，还是三个瓶盖。', sorting: '两百年的信，还没分完。', paper: '是早报。两百年前的。', slipper: '只有一只？……好孩子。', carrot: '喂，那是我的布偶。',
  },
  en: {
    tagline: 'Tomorrow never showed up. So I built my own.', home: 'Back to the cover', channels: 'Choose a work', index: 'Choose an article', read: 'Read article', wait: 'Please stand by', price: 'Price: 3 bottle caps',
    leaf: n => `Page ${n}`, more: n => `Continued on page ${n}`, back: n => `Back to page ${n}`,
    eggs: { car: 'The car by the road', dinner: 'The butler’s tray', plush: 'The plush toy on the TV', till: 'The cash register', mail: 'The mailbox with a round door', dog: 'The dog' },
    tuneup: 'That needed a tune-up two hundred years ago.', served: 'Dinner is served.', stale: '…as of two hundred and ten years ago.', still: 'I’ve been sitting like this all along.', caps: 'No price hikes. Still three caps.', sorting: 'Two hundred years of mail. Still sorting.', paper: 'The morning paper. A very old morning.', slipper: 'Just the one? …Good dog.', carrot: 'Hey, that toy is mine.',
  },
};
