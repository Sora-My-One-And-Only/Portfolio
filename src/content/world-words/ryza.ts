import type { Locale } from '../interface-copy';

export type RyzaWord = 'made' | 'prick' | 'barrel' | 'jelly';
interface Words extends Record<RyzaWord, string> {
  home: string; read: string; tagline: string; orbs: string; book: string; next: string; back: string;
  /** 場面に隠したものの、読み上げのための名前 */
  eggs: { pot: string; burr: string; barrel: string; jelly: string };
}

/** ライザのアトリエの世界だけの言葉 */
export const RYZA_WORDS: Record<Locale, Words> = {
  ja: {
    home: '表紙へ戻る', read: 'この記事を読む', tagline: 'ありふれたものを、ひとつの釜で混ぜてみる。', orbs: '作品を選ぶ', book: '記事を選ぶ', next: '次のページ', back: '前のページ',
    eggs: { pot: '湯気の立つ大きな釜', burr: 'とげとげの実', barrel: '戸口の樽', jelly: 'ゼリーのうさぎ' },
    made: '……なにか、できた。', prick: '海のものでは、ないらしい。', barrel: 'どう見ても、樽。', jelly: '増えても、味は同じ。',
  },
  zh: {
    home: '回到封面', read: '读这篇文章', tagline: '把平常的东西，放进同一口锅里搅一搅。', orbs: '选择作品', book: '选择文章', next: '下一页', back: '上一页',
    eggs: { pot: '冒着热气的大锅', burr: '带刺的果实', barrel: '门口的木桶', jelly: '果冻兔子' },
    made: '……好像，做出了什么。', prick: '看来，它不是海里的东西。', barrel: '怎么看都是桶。', jelly: '变多了，味道还是一样。',
  },
  en: {
    home: 'Back to the cover', read: 'Read this article', tagline: 'Ordinary things, stirred together in one pot.', orbs: 'Choose a work', book: 'Choose an article', next: 'Next page', back: 'Previous page',
    eggs: { pot: 'A big steaming cauldron', burr: 'A spiky fruit', barrel: 'The barrel by the door', jelly: 'A jelly rabbit' },
    made: '… Well, it made something.', prick: 'Not from the sea, apparently.', barrel: 'Clearly a barrel.', jelly: 'More of them. Same flavour.',
  },
};
