import type { Locale } from '../interface-copy';

/** Hi-Fi RUSH の世界だけの言葉。bangs は、作品が替わるときの、大きな擬音（作品と同じ順）。cover・topics・horn は、絵の中の、描き文字の擬音 */
const ja = {
  tagline: 'この世界は、ぜんぶ拍子に乗っている。', home: '表紙へ', set: '作品を選ぶ', tracks: '記事を選ぶ', side: (name: string) => `${name}面`, read: '記事を読む',
  bangs: ['ドガッ！', 'バーン！', 'ガシャーン！', 'ドゴォ！', 'ズドン！'], cover: 'ジャーン！', topics: ['キーン！', 'ガガッ', 'ドン！', 'ギャイーン！'], horn: 'プァーン！',
  /** 社員証：はじめと、書き直したあと */ card: { name: '荷物係 7号', like: '趣味', none: 'なし', now: 'バンド' },
  eggs: { player: '磁石につるされた、小さな音楽プレーヤー', coffee: '意見の多いコーヒー機', sweep: '床をはく、丸いロボット', deck: 'まわるレコード盤', badge: '壁の社員証', wave: '客席のロボットたち' },
  player: '……あ。はまった。', coffee1: '砂糖は入れません。自分で決めました。', coffee2: '二杯目は、有料です。', coffee3: '三杯目？ ……心配になってきました。', sweep: 'いま、掃いたところなのに。', deck: '目が、回る……', badge: 'うん。このほうがいい。', wave: 'もう一回！',
};
type Words = typeof ja;
export type HifiWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
export const HIFI_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: '这世界的一切，都在踩拍子。', home: '回到封面', set: '选择作品', tracks: '选择文章', side: name => `${name} 面`, read: '阅读文章',
    bangs: ['轰！', '啪——！', '哐当！', '咚锵！', '砰！'], cover: '锵——！', topics: ['喂喂！', '沙沙', '咚！', '滋啦——！'], horn: '叭——！',
    card: { name: '搬运工 7号', like: '爱好', none: '无', now: '玩乐队' },
    eggs: { player: '磁铁吊着的小播放器', coffee: '很有主见的咖啡机', sweep: '扫地的圆机器人', deck: '转着的唱片', badge: '墙上的员工证', wave: '台下的机器人们' },
    player: '……啊，卡进去了。', coffee1: '我不加糖。这是我自己决定的。', coffee2: '第二杯要收钱。', coffee3: '第三杯？……我开始担心你了。', sweep: '这里我刚扫完。', deck: '转晕了……', badge: '嗯，这样好多了。', wave: '再来一次！',
  },
  en: {
    tagline: 'Everything here keeps time.', home: 'Back to the cover', set: 'Choose a work', tracks: 'Choose an article', side: name => `Side ${name}`, read: 'Read article',
    bangs: ['KRANG!', 'BAM!', 'CRASH!', 'THWOK!', 'BOOM!'], cover: 'JAANG!', topics: ['TEST!', 'KSSH', 'BOOM!', 'WAAAH!'], horn: 'BRAAAP!',
    card: { name: 'Porter No. 7', like: 'Hobbies', none: 'none', now: 'in a band' },
    eggs: { player: 'A small music player hanging from a magnet', coffee: 'A coffee machine with opinions', sweep: 'A round robot sweeping the floor', deck: 'The spinning record', badge: 'A staff card on the wall', wave: 'Robots in the crowd' },
    player: '…Oh. It stuck.', coffee1: 'No sugar. I decided that myself.', coffee2: 'The second cup costs extra.', coffee3: 'A third? …Now I’m worried about you.', sweep: 'I just swept there.', deck: 'Everything is… spinning…', badge: 'There. Much better.', wave: 'One more time!',
  },
};
