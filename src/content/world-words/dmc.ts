import type { Locale } from '../interface-copy';

/** Devil May Cry 5 の世界だけの言葉。台詞は、どれも、赤い上着のうさぎの声 */
const ja = {
  tagline: '勝つだけなら、誰でもできる。', home: '表紙へ戻る', keys: '作品を選ぶ鍵盤', blades: '記事を選ぶ剣', read: '記事を読む',
  eggs: { pizza: '消火栓の上のピザの箱', throttle: '大剣の握り', jukebox: '光る機械の上のうさぎ', feather: '舞い落ちる羽根', phone: '机の上の黒い電話', coin: '道に落ちた硬貨' },
  olive: 'オリーブは抜きで、って言ったのに。', rev: 'いい音だろ？', fix: '機械は、たたけば直る。', yield: 'わかった、わかった。十二対一は、ずるい。', closed: '悪いな。今日は、もう閉めた。', heads: '表が出たら、もう一軒。……どっちも表だけど。',
};
type Words = typeof ja;
export type DmcWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
export const DMC_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: '光是赢，谁都会。', home: '回到封面', keys: '选作品的琴键', blades: '选文章的剑', read: '看这篇',
    eggs: { pizza: '消防栓上的披萨盒', throttle: '大剑的握把', jukebox: '发光机器上的兔子', feather: '飘落的羽毛', phone: '桌上的黑色电话', coin: '掉在路上的硬币' },
    olive: '不是说了别放橄榄吗。', rev: '这声音，不错吧？', fix: '机器嘛，拍一下就好。', yield: '好好好，十二打一太赖皮了。', closed: '不好意思，今天打烊了。', heads: '正面就再接一单。……两面都是正面。',
  },
  en: {
    tagline: 'Anyone can win. Do it in style.', home: 'Back to the cover', keys: 'Keys that pick a work', blades: 'Blades that pick an article', read: 'Read it',
    eggs: { pizza: 'The pizza box on the hydrant', throttle: 'The grip of the great sword', jukebox: 'The rabbit on the glowing machine', feather: 'A falling feather', phone: 'The black telephone on the desk', coin: 'A coin on the road' },
    olive: 'I said no olives.', rev: 'Sounds good, doesn’t it?', fix: 'One good thump. Works every time.', yield: 'Okay, okay. Twelve on one isn’t fair.', closed: 'Sorry. We’re closed.', heads: 'Heads, one more job. …They’re both heads.',
  },
};
