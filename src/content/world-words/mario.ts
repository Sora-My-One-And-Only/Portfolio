import type { Locale } from '../interface-copy';

/** 超级马力欧 奥德赛 の世界だけの言葉。かぶったものが動きだす、旅する帽子の話 */
const ja = {
  tagline: 'ぼうしが のった相手は、みんな 動きだす。', home: '表紙へ', roll: '作品を選ぶ', cards: '記事を選ぶ', read: '記事を読む', turn: 'つぎの面へ',
  eggs: { cab: '黄色い車', wall: 'れんがの壁', case: '旅行かばん', dance: '電球のついた広告箱', spin: '絵はがきの棚', post: '青い郵便箱', photo: 'うさぎの写真機' },
  round: 'ちょっと、ひとまわり してくる。', back: 'ただいま。……運転手？ 乗ってないよ。', old: '壁の中では、昔のままなんだ。', pack: '荷づくりのコツは、かばんを もうひとつ 入れること。', dance: '見られていると、つい 踊っちゃう。', dizzy: '十二枚、ぜんぶ見えた。……たぶん。', letter: 'きみ宛てだよ。「ぼうしを見かけたら、返してください」だって。', pose: 'はい、そのまま！', again: '……もう一枚、いい？',
};
type Words = typeof ja;
export type MarioWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
export const MARIO_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: '帽子落在谁头上，谁就活过来。', home: '回到封面', roll: '选择作品', cards: '选择文章', read: '阅读文章', turn: '转到下一面',
    eggs: { cab: '黄色的车', wall: '红砖墙', case: '旅行箱', dance: '带灯泡的广告箱', spin: '明信片架', post: '蓝色邮筒', photo: '兔子的相机' },
    round: '我去兜一圈。', back: '回来了。……司机？我没带。', old: '在墙里，我还是老样子。', pack: '收拾行李的诀窍：再装一个箱子。', dance: '有人看着，就忍不住想跳两步。', dizzy: '十二张全看清了。……大概吧。', letter: '有你的信。「捡到我帽子的话，请还给我。」', pose: '好，别动！', again: '……再来一张，行吗？',
  },
  en: {
    tagline: 'Whatever wears the hat wakes up.', home: 'Back to the cover', roll: 'Choose a work', cards: 'Choose an article', read: 'Read article', turn: 'Turn to the next side',
    eggs: { cab: 'A yellow cab', wall: 'A brick wall', case: 'A suitcase', dance: 'A billboard with light bulbs', spin: 'A postcard rack', post: 'A blue mailbox', photo: 'The rabbit’s camera' },
    round: 'Just going round the block.', back: 'I’m back. …Driver? What driver?', old: 'On walls, I’m still old-school.', pack: 'The secret to packing: bring a spare suitcase.', dance: 'I can’t help it when people watch.', dizzy: 'I saw all twelve. …I think.', letter: 'One for you: “If you find my hat, please send it back.”', pose: 'Hold it right there!', again: '…One more?',
  },
};
