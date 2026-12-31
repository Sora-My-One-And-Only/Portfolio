import type { Locale } from '../interface-copy';

/** スプラトゥーン 3 の世界だけの言葉 */
const ja = {
  tagline: 'ぬったところが、わたしの場所。', home: '表紙へ', stickers: '作品を選ぶ', names: '記事を選ぶ', read: '記事を読む', tag: 'さわってよし',
  /** 読めない看板が、読めるようになったときの 2 行と、海報の、どちらから食べるか */
  board: ['ここに ぬるな', '管理人'] as [string, string], votes: ['みみから派', 'しっぽから派'] as [string, string],
  eggs: { fin: '墨の中を泳ぐ耳', sign: '読めない看板', spray: '回る水まき', beacon: '着地の印', ears: 'チョコの兔、耳から', tail: 'チョコの兔、しっぽから', judge: '居眠りする審判' },
  fin: '……ぷはっ！', sign: '「ここに、ぬるな」。……へえ。', oops: 'もう読めないね。', spray: 'だれ？ 出しっぱなしにしたの。', beacon: '着地！', camped: '……待ちぶせは、ずるい。', ears: '耳は、だめ。', tail: 'しっぽも、だめ。', judge: '……ん。もう終わり？', pass: '白いとこ、ほとんどないね。よし！',
};
type Words = typeof ja;
export type SplatWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
export const SPLAT_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: '涂到哪儿，哪儿就是我的。', home: '回到封面', stickers: '选择作品', names: '选择文章', read: '阅读文章', tag: '可以摸',
    board: ['此处禁止涂鸦', '管理员'], votes: ['先吃耳朵派', '先吃尾巴派'],
    eggs: { fin: '在墨里游的耳朵', sign: '看不懂的告示牌', spray: '转着的喷头', beacon: '落点标记', ears: '巧克力兔子，先吃耳朵', tail: '巧克力兔子，先吃尾巴', judge: '打瞌睡的裁判' },
    fin: '……噗哈！', sign: '“此处禁止涂鸦”……哦。', oops: '现在看不见了。', spray: '谁开着没关啊？', beacon: '落地！', camped: '……蹲我，太赖皮了。', ears: '耳朵不行。', tail: '尾巴也不行。', judge: '……嗯？打完了？', pass: '白的地方没剩多少嘛。好！',
  },
  en: {
    tagline: 'If I painted it, it’s mine.', home: 'Back to the cover', stickers: 'Choose a work', names: 'Choose an article', read: 'Read article', tag: 'DO TOUCH',
    board: ['NO PAINTING', 'The caretaker'], votes: ['EARS FIRST', 'TAIL FIRST'],
    eggs: { fin: 'Ears swimming in the ink', sign: 'A sign nobody can read', spray: 'A spinning sprinkler', beacon: 'A landing marker', ears: 'Chocolate bunny, ears first', tail: 'Chocolate bunny, tail first', judge: 'The judge, fast asleep' },
    fin: '…Phew!', sign: '“No painting.” …Huh.', oops: 'Can’t read it now.', spray: 'Who left this running?', beacon: 'Landed!', camped: '…Camping is so unfair.', ears: 'Not the ears.', tail: 'Not the tail, either.', judge: '…Mm? Is it over?', pass: 'Hardly any white left. Nice!',
  },
};
