import type { Locale } from '../interface-copy';

export type ScarletWord = 'cone' | 'pot' | 'potAgain' | 'ask' | 'answer' | 'gift';
interface Words extends Record<ScarletWord, string> {
  home: string; read: string; tagline: string; slices: string; map: string;
  /** 場面に隠したものの、読み上げのための名前 */
  eggs: { cone: string; pot: string; talk: string; gift: string };
}

/** SCARLET NEXUS の世界だけの言葉 */
export const SCARLET_WORDS: Record<Locale, Words> = {
  ja: {
    home: '表紙へ戻る', read: 'この記事を読む', tagline: 'つながった相手の力を、少しだけ借りる。', slices: '作品を選ぶ', map: '記事を選ぶ',
    eggs: { cone: '霧の中の三角コーン', pot: '遠くの植木鉢', talk: 'フードのうさぎ', gift: 'プレゼントの箱' },
    cone: '……似合ってるよ。', pot: 'ただの植木鉢だった。', potAgain: '……いま、歩いた？', ask: '（声に出さなくても、聞こえてる？）', answer: '（聞こえてる。ちょっとうるさい。）', gift: '気に入ってくれたみたい。',
  },
  zh: {
    home: '回到封面', read: '读这篇文章', tagline: '接上线，借一点别人的力量。', slices: '选择作品', map: '选择文章',
    eggs: { cone: '雾里的路锥', pot: '远处的花盆', talk: '戴兜帽的兔子', gift: '礼物盒' },
    cone: '……挺适合你的。', pot: '只是个花盆而已。', potAgain: '……它刚才是不是走了？', ask: '（不说出声，你也听得到吗？）', answer: '（听得到，有点吵。）', gift: '看来很喜欢。',
  },
  en: {
    home: 'Back to the cover', read: 'Read this article', tagline: 'Plug in, and borrow a little of what somebody else can do.', slices: 'Choose a work', map: 'Choose an article',
    eggs: { cone: 'A traffic cone in the haze', pot: 'A flowerpot far away', talk: 'The rabbit in the hood', gift: 'A present' },
    cone: '… It suits you.', pot: 'Just a flowerpot after all.', potAgain: '… Did it just walk?', ask: '(Can you hear me if I don’t say it out loud?)', answer: '(I can. You’re a bit loud.)', gift: 'Somebody likes it.',
  },
};
