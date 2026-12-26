import type { Locale } from '../interface-copy';

/** モンスターハンターワイルズの世界だけの言葉。台詞は、どれも、うさぎの猟師と、まわりのものの声 */
const ja = {
  tagline: '企画書から、動くゲームまで。', home: '表紙へ戻る',
  sheets: '依頼書', target: '担当', stamp: '受注',
  tags: '記事の札', read: '記事を読む', posts: '{n} 本の記録',
  card: 'ハンターカード', hunter: '狩猟者',
  eggs: { sneeze: '崖のうさぎ', roast: '火にかけた肉', post: '板で寝ている鳥', roar: '嵐の中の獣', flare: '信号弾を持ったうさぎ', barrel: '寝ている大きな獣' },
  achoo: 'は、は……', grassy: '（草です）', tasty: '上手に、焼けた！', burnt: '……これは、非常食。', late: '寝てない。目を閉じて運んでただけ。', loud: '声、でかい……', carried: '三回目までは、かすり傷。', friends: '呼んだ？', kicked: 'おかしいな。起きない。',
};
type Words = typeof ja;
export type WildsWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
export const WILDS_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: '从策划案，到能玩的游戏。', home: '回到封面',
    sheets: '任务书', target: '负责', stamp: '接下',
    tags: '文章的牌子', read: '看这篇', posts: '{n} 篇记录',
    card: '猎人证', hunter: '猎人',
    eggs: { sneeze: '崖边的兔子', roast: '火上的肉', post: '板子上打瞌睡的鸟', roar: '风暴里的巨兽', flare: '拿着信号枪的兔子', barrel: '睡着的巨兽' },
    achoo: '阿、阿……', grassy: '（我是草）', tasty: '烤得刚刚好！', burnt: '……这个，当应急粮。', late: '没睡。我是闭着眼在送信。', loud: '嗓门真大……', carried: '三次以内，都算擦伤。', friends: '叫我们？', kicked: '怪了，怎么叫不醒。',
  },
  en: {
    tagline: 'From the pitch to a game you can play.', home: 'Back to the cover',
    sheets: 'Quests', target: 'Role', stamp: 'Taken',
    tags: 'Article tags', read: 'Read it', posts: '{n} field notes',
    card: 'Hunter’s card', hunter: 'Hunter',
    eggs: { sneeze: 'The rabbit on the ledge', roast: 'The meat on the fire', post: 'The bird asleep on the board', roar: 'The beast in the storm', flare: 'The rabbit with the flare gun', barrel: 'The big sleeping beast' },
    achoo: 'Ah… ah…', grassy: '(I am grass.)', tasty: 'Done to a turn!', burnt: '…Emergency rations.', late: 'Not asleep. Just flying with my eyes shut.', loud: 'That is one big voice…', carried: 'Up to three times, it’s only a scratch.', friends: 'You called?', kicked: 'Funny. Still asleep.',
  },
};
