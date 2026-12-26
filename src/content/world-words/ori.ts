import type { Locale } from '../interface-copy';

/** 奥日の世界だけの言葉。台詞は、どれも、光のうさぎの声 */
const ja = {
  tagline: '小さな光が、深い森を抜けていく。', home: '表紙へ戻る', lanterns: '枝にさがった果灯', pads: '湖に浮かぶ葉', read: '記事を読む', prev: '前の記事', next: '次の記事',
  eggs: { leaf: '宙に浮かぶ、光る葉', fruit: '枝先の、3 つの実', ember: '宙で止まった火種', tide: '湖の小さな渦', stone: '門の、石が欠けた所', plume: '流れてきた大きな羽根' },
  little: '小さいころは、これくらいだった。', full: '……食べきれない。', borrowed: '借りた時間は、もう返したよ。', chase: '今日はもう、追ってこないよね？', fits: 'ぴったり。', again: 'もう一回。',
};
type Words = typeof ja;
export type OriWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
export const ORI_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: '一点小小的光，穿过很深的森林。', home: '回到封面', lanterns: '枝上挂着的果灯', pads: '湖面上的叶子', read: '看这篇', prev: '上一篇', next: '下一篇',
    eggs: { leaf: '浮在半空的光叶', fruit: '枝头的三颗果子', ember: '停在半空的火种', tide: '湖里的小漩涡', stone: '石门上缺了一块的地方', plume: '飘过来的大羽毛' },
    little: '小时候的我，就这么大。', full: '……吃不完。', borrowed: '借来的时间，已经还了。', chase: '今天不会再追了吧？', fits: '正好。', again: '再来一次。',
  },
  en: {
    tagline: 'A small light, finding its way through a deep forest.', home: 'Back to the cover', lanterns: 'Lantern fruits on the branch', pads: 'Leaves on the lake', read: 'Read it', prev: 'Previous article', next: 'Next article',
    eggs: { leaf: 'A glowing leaf in the air', fruit: 'Three fruits on a twig', ember: 'An ember hanging still', tide: 'A small whirl in the lake', stone: 'The gap in the stone gate', plume: 'A large drifting feather' },
    little: 'I used to be this small.', full: '…I can’t finish this.', borrowed: 'I gave the time back already.', chase: 'It won’t chase me today, right?', fits: 'A perfect fit.', again: 'One more round.',
  },
};
