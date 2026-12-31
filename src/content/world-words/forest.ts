import type { Locale } from '../interface-copy';

/** あつまれ どうぶつの森 の世界だけの言葉。急ぐことのない島で、時計だけが、訪問者と同じに進む話 */
const ja = {
  /** 表紙のひとこと。時刻のあいさつ（朝・昼・夕方・夜）と、そのあとの言葉 */
  hello: ['おはよう。', 'こんにちは。', 'もう ゆうがただね。', 'こんばんは。'], tagline: 'この島の「今」は、あなたの「今」。',
  names: { mochi: 'もなか', clover: 'ソーダ', biscuit: 'きなこ', walnut: 'くるみ', pearl: 'しらたま', bean: 'あずき' },
  home: '表紙へ', leaves: '作品を選ぶ', frames: '記事を選ぶ', read: '記事を読む', issued: 'きょうの日付で 発行', to: '島の外の、あなたへ', from: 'しらたまと あずきより',
  eggs: { hive: '揺れている木', fish: '桟橋の釣りざお', gift: '風船のプレゼント', rock: '大きな石', pit: '砂浜の、ひび', clock: '広場の時計', party: 'クラッカー' },
  wasp: 'えっ、いまの音 なに？', sting: '……なにも なかったよ。目？ いつも こうだよ。', bite: 'きた、きた、きた……！', again: 'つれた！ ……きのうと、同じ顔。', float: 'あっ……。さかなに、プレゼントしちゃった。', coins: 'この石、おさいふ だったみたい。', bump: 'いたた。石のほうは、けろっと してる。',
  fell: '……。ここ、すずしいよ。', stuck: 'べつに、おちたわけじゃ ないから。', time: '時計？ ずっと このはやさだよ。', cheer: 'おつかれさま！',
};
type Words = typeof ja;
export type ForestWord = 'wasp' | 'sting' | 'bite' | 'again' | 'float' | 'coins' | 'bump' | 'fell' | 'stuck' | 'time' | 'cheer';
export type Islander = keyof Words['names'];
export const FOREST_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    hello: ['早上好。', '中午好。', '都傍晚啦。', '晚上好。'], tagline: '这座岛上的现在，就是你的现在。',
    names: { mochi: '麻薯', clover: '苏打', biscuit: '曲奇', walnut: '核桃', pearl: '糯米', bean: '豆沙' },
    home: '回到封面', leaves: '选择作品', frames: '选择文章', read: '阅读文章', issued: '签发日期就是今天', to: '写给岛外的你', from: '糯米和豆沙 寄',
    eggs: { hive: '一棵在晃的树', fish: '栈桥上的钓竿', gift: '挂着礼物的气球', rock: '一块大石头', pit: '沙滩上的裂痕', clock: '广场的钟', party: '拉炮' },
    wasp: '咦，刚才那是什么声音？', sting: '……什么也没发生。眼睛？一直都这样啊。', bite: '来了来了来了……！', again: '钓到啦！……跟昨天那条长得一样。', float: '啊……。就当是送给鱼的吧。', coins: '原来这块石头是个钱包。', bump: '好痛。石头倒是没事。',
    fell: '……。这里还挺凉快的。', stuck: '我可不是掉下来的。', time: '钟？一直都走这么快呀。', cheer: '辛苦啦！',
  },
  en: {
    hello: ['Good morning.', 'Hello there.', 'Evening already.', 'Good evening.'], tagline: 'It’s the same time here as it is for you.',
    names: { mochi: 'Mochi', clover: 'Soda', biscuit: 'Biscuit', walnut: 'Walnut', pearl: 'Pearl', bean: 'Bean' },
    home: 'Back to the cover', leaves: 'Choose a work', frames: 'Choose an article', read: 'Read article', issued: 'Issued today', to: 'To you, off the island', from: 'From Pearl and Bean',
    eggs: { hive: 'A tree that sways', fish: 'A fishing rod on the pier', gift: 'A present on a balloon', rock: 'A big rock', pit: 'Cracks in the sand', clock: 'The clock on the plaza', party: 'Party poppers' },
    wasp: 'Hm? What was that sound?', sting: '…Nothing happened. My eye? It’s always like this.', bite: 'It’s biting, it’s biting…!', again: 'Got one! …Same face as yesterday’s.', float: 'Oh… I guess that one’s for the fish.', coins: 'Turns out this rock was a wallet.', bump: 'Ow. The rock looks fine, though.',
    fell: '…It’s nice and cool down here.', stuck: 'I didn’t fall. I’m just here.', time: 'The clock? It’s always gone this fast.', cheer: 'Well done, you!',
  },
};
