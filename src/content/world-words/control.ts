import type { Locale } from '../interface-copy';

/** CONTROL の世界だけの言葉。台詞は、局長のうさぎの声。＜ ＞ の中だけは、逆さの三角の声で、いつも 2 つの言葉を同時に言う */
const ja = {
  tagline: '説明がつかないものは、まず綴じる。', home: '表紙へ戻る', files: '作品の綴じこみ', slides: '記事のスライド', read: '記事を読む',
  eggs: { loose: '壁から少し出ている石', fridge: '白い冷蔵庫', duck: 'ゴムのあひる', slide: 'スライド映写機', hotline: '赤い電話', board: '宙に浮いた、逆さの三角' },
  borrow: 'ちょっと、借りるよ。', give: 'はい、はい。返します。', relief: '交代の人、まだ？', blink: '……いま、動いたよね。', quack: 'さっきまで、あっちにいたのに。', inside: '中は、思ったより広い。',
  await: '＜ お便り／辞令 を、待って／見て いる ＞', leave: '＜ 最後まで 読んだ／読まれた な。また 来い／帰るな ＞',
};
type Words = typeof ja;
export type ControlWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
export const CONTROL_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: '说不清的，先归档。', home: '回到封面', files: '作品的卷宗', slides: '文章的幻灯片', read: '看这篇',
    eggs: { loose: '墙上松动的一块混凝土', fridge: '白色的冰箱', duck: '橡皮鸭', slide: '幻灯机', hotline: '红色的电话', board: '悬在空中的倒金字塔' },
    borrow: '借用一下。', give: '好好好，还你。', relief: '换班的人还没来？', blink: '……它刚才动了吧。', quack: '刚才明明还在那边。', inside: '里面比想的要大。',
    await: '＜ 我们 期待／监视 你的 来信／一切 ＞', leave: '＜ 你已 读完／被读完。请 再来／别走 ＞',
  },
  en: {
    tagline: 'If it can’t be explained, file it.', home: 'Back to the cover', files: 'Files on each work', slides: 'Slides of the articles', read: 'Read it',
    eggs: { loose: 'A loose block in the wall', fridge: 'A white refrigerator', duck: 'A rubber duck', slide: 'The slide projector', hotline: 'The red telephone', board: 'The black pyramid hanging upside down' },
    borrow: 'Just borrowing this.', give: 'Okay, okay. Putting it back.', relief: 'Is anyone coming to take over?', blink: '…It moved just now. Right?', quack: 'It was over there a second ago.', inside: 'Bigger in here than it looks.',
    await: '< We await/monitor your letter/everything >', leave: '< You have read/been read to the end. Come back/Never leave >',
  },
};
