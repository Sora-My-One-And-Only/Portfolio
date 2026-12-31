import type { Locale } from '../interface-copy';

/** 星之卡比 探索发现 の世界だけの言葉。小さくてやわらかいもちが、置き去りの大きな物を、ひと口でほおばる話 */
const ja = {
  tagline: '大きすぎるものほど、ほおばりたい。', home: '表紙へ', fence: '作品を選ぶ', doors: '記事を選ぶ', read: '記事を読む',
  eggs: { drive: '草に埋もれた車', drop: '自動販売機の取り出し口', tube: 'テレビのアンテナ', gacha: 'カプセルの販売機', nap: '番号のない小さな扉', ring: '電話の受話器', float: '街灯の灯り' },
  ride: 'ちょっと、ひとっ走り。', back: 'ただいま。……頭の上？ なにも のせてないよ。', drink: '冷たいのを たのんだら、あったかいのが 出てきた。', glass: 'このチャンネル、せまい。', badge: 'よその世界の バッジだ。どこで 落としたんだろう。', busy: '……使用中です。', out: 'もう ちょっとだけ 寝かせて。', hello: 'もしもし。……うん、いま むかえに行く。', deep: 'すーーーっ。', leak: 'ぷしゅるるる。',
};
type Words = typeof ja;
export type KirbyWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
export const KIRBY_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: '越是塞不下的，越想一口含住。', home: '回到封面', fence: '选择作品', doors: '选择文章', read: '阅读文章',
    eggs: { drive: '埋在草里的小汽车', drop: '贩卖机的取货口', tube: '电视机的天线', gacha: '扭蛋机', nap: '没有编号的小门', ring: '电话听筒', float: '路灯' },
    ride: '我去兜一圈。', back: '回来啦。……头上？我头上什么都没有啊。', drink: '明明点的是冷饮，怎么掉出来个热乎的。', glass: '这个频道好挤。', badge: '别的世界的徽章。是谁掉在这儿的？', busy: '……使用中。', out: '再睡五分钟嘛。', hello: '喂？……嗯，这就来接你。', deep: '吸——', leak: '噗噜噜噜噜——',
  },
  en: {
    tagline: 'The bigger it is, the wider I open.', home: 'Back to the cover', fence: 'Choose a work', doors: 'Choose an article', read: 'Read article',
    eggs: { drive: 'A car deep in the grass', drop: 'The vending machine slot', tube: 'The TV antenna', gacha: 'A capsule machine', nap: 'A small door with no number', ring: 'The telephone receiver', float: 'The street lamp' },
    ride: 'Just a quick spin.', back: 'I’m back. …On my head? There’s nothing on my head.', drink: 'I ordered a cold one. This one’s warm.', glass: 'It’s cramped on this channel.', badge: 'A badge from some other world. Who dropped it?', busy: '…Occupied.', out: 'Five more minutes.', hello: 'Hello? …Okay, I’ll come and get you.', deep: 'Hooooo…', leak: 'Pfffffffft!',
  },
};
