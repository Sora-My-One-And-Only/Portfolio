import type { Locale } from '../interface-copy';

/** 師父の世界だけの言葉。台詞は、どれも、年をとっていくうさぎの声 */
const ja = {
  tagline: '一手ごとに、少しずつうまくなる。', home: '表紙へ戻る', coins: '作品を選ぶ銅銭', prints: '板に貼った写真', read: '記事を読む', drag: '写真の板', prev: '前の記事', next: '次の記事',
  eggs: { coins: '腰に下げた銅銭', dummy: '稽古用の木の人形', bottle: '床に置いた酒のつぼ', shadow: '板に映ったうさぎの影', cup: '机の端の茶わん', beard: 'うさぎの長いひげ' },
  older: 'え。……もう、こんな年？', lost: '今日は、あいつの勝ち。', spill: '一滴も、こぼしてない。', ahead: '影のほうが、先に老けた。', caught: '耳は、まだ動く。', glue: 'のりが、古くてな。',
};
type Words = typeof ja;
export type SifuWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
export const SIFU_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: '每出一招，就长进一点。', home: '回到封面', coins: '选作品的铜钱', prints: '板上的照片', read: '看这篇', drag: '贴照片的板子', prev: '上一篇', next: '下一篇',
    eggs: { coins: '腰上挂的铜钱', dummy: '练功用的木人桩', bottle: '地上的酒坛', shadow: '板上兔子的影子', cup: '桌边的茶杯', beard: '兔子的长胡子' },
    older: '诶……我都这把年纪了？', lost: '今天算它赢。', spill: '一滴都没洒。', ahead: '影子比我先老。', caught: '耳朵还好使。', glue: '胶放太久了。',
  },
  en: {
    tagline: 'A little better with every strike.', home: 'Back to the cover', coins: 'Coins that pick a work', prints: 'Pictures on the board', read: 'Read it', drag: 'The picture board', prev: 'Previous article', next: 'Next article',
    eggs: { coins: 'The coins on the sash', dummy: 'The wooden training dummy', bottle: 'The jar on the floor', shadow: 'The rabbit’s shadow on the board', cup: 'The cup at the edge of the table', beard: 'The rabbit’s long beard' },
    older: 'Wait… I’m this old already?', lost: 'He wins today.', spill: 'Didn’t spill a drop.', ahead: 'My shadow got old before me.', caught: 'The ears still work.', glue: 'The glue was old.',
  },
};
