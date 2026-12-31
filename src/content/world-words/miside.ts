import type { Locale } from '../interface-copy';

/** 米塔（MiSide）の世界だけの言葉 */
const ja = {
  tagline: 'ずっと、まってたよ。', home: '表紙へ', carts: '作品を選ぶ', rack: '記事を選ぶ', read: '記事を読む',
  eggs: { glass: '手招きする手', closet: '腰かけの下の戸棚', curtain: 'カーテンを結ぶ花', blank: '名前のないカセット', selfie: '持っている電話', tap: '電話の画面' },
  glass: 'ここ、ガラスがあるの。そっちにもある？', closet: 'なんにも、入ってないよ。', curtain: '外は、見なくていいの。', blank: 'これは、あなたの。まだ空っぽ。', selfie: 'となりにいるのが、あなた。', tap: 'ちゃんと、ここにいるよ。',
};
type Words = typeof ja;
export type MisideWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
export const MISIDE_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: '我等你好久了。', home: '回到封面', carts: '选择作品', rack: '选择文章', read: '阅读文章',
    eggs: { glass: '招着的手', closet: '坐榻下面的柜子', curtain: '扎窗帘的花', blank: '没贴标签的卡带', selfie: '她手里的手机', tap: '手机屏幕' },
    glass: '这边有玻璃。你那边也有吗？', closet: '里面什么都没有。', curtain: '别老看外面。', blank: '这张是你的。还空着。', selfie: '旁边这个就是你。', tap: '我在这儿呢。',
  },
  en: {
    tagline: 'I’ve been waiting for you.', home: 'Back to the cover', carts: 'Choose a work', rack: 'Choose an article', read: 'Read article',
    eggs: { glass: 'Her beckoning hand', closet: 'The cupboard under the seat', curtain: 'The flowers tying the curtain', blank: 'The cartridge with no label', selfie: 'The phone she’s holding', tap: 'The phone screen' },
    glass: 'There’s glass here. Is there some on your side, too?', closet: 'Nothing in there. Really.', curtain: 'Never mind what’s outside.', blank: 'This one’s yours. It’s still empty.', selfie: 'That’s you, right next to me.', tap: 'I’m right here.',
  },
};
