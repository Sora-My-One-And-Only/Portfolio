import type { Locale } from '../interface-copy';

/** The Last of Us の世界の、彩蛋の言葉 */
export interface LastWords {
  /** 押す物の名前（読み上げのため。画面には出さない） */
  leaves: string;
  giraffe: string;
  reader: string;
  /** うさぎが読み上げる、だじゃれの本。問いと、答え。最後まで読んだら、はじめに戻る */
  jokes: readonly (readonly [string, string])[];
}

export const LAST_WORDS: Record<Locale, LastWords> = {
  ja: {
    leaves: '垂れたつた。葉の向こうで、何かが食べている',
    giraffe: '葉をかき分けて、顔を出したキリン',
    reader: 'だじゃれの本を読んでいる、うさぎのぬいぐるみ',
    jokes: [
      ['うさぎとかめが、もう一度競走した。', '今度は、かめが寝た。まだ終わっていない。'],
      ['にんじんが、夜遊びをしないのは？', '根が、まじめだから。'],
      ['頭に、きのこが生えた。どうする？', 'どうもしない。木にしない。'],
      ['この通りは、なぜもう渋滞しない？', 'みんな、とめる所が見つかったから。'],
      ['キリンが、いつも早く来るのは？', '首を長くして、待ちたいから。'],
      ['ぬいぐるみは、しかられても平気。', 'わたしじゃなくて、わたのせいだから。'],
      ['企画書は、何回直したら終わる？', '「最終版」と書いてから、あと四回。'],
      ['最後のページは、だれかが破っていった。', '……たぶん、それがいちばん面白い。'],
    ],
  },
  zh: {
    leaves: '垂下来的常春藤，叶子后面有什么在吃东西',
    giraffe: '从叶子里探出头来的长颈鹿',
    reader: '捧着笑话书在念的兔子布偶',
    jokes: [
      ['兔子和乌龟又比了一场。', '这回是乌龟睡着了。到现在还没比完。'],
      ['萝卜走着走着，突然不走了。为什么？', '找到自己的坑了。'],
      ['头上长了蘑菇以后，我升官了。', '现在大家都叫我“将菌”。'],
      ['这条街为什么再也不堵车了？', '都找到车位了。'],
      ['长颈鹿上班，为什么从来不迟到？', '脸总是先到。'],
      ['布偶挨了骂，为什么从不往心里去？', '里面塞满了棉花，进不去。'],
      ['策划案改到第几版才算完？', '叫“最终版”的那一版。后面还有四版。'],
      ['最后一页让人撕走了。', '……我赌那个最好笑。'],
    ],
  },
  en: {
    leaves: 'Hanging ivy. Something is eating behind the leaves',
    giraffe: 'A giraffe poking its head through the leaves',
    reader: 'A stuffed rabbit reading from a joke book',
    jokes: [
      ['The tortoise and the hare had a rematch.', 'This time the tortoise fell asleep. Still no winner.'],
      ['Why can’t the carrots come out tonight?', 'They’re grounded.'],
      ['There’s a mushroom on my head.', 'Hated it at first. It’s grown on me.'],
      ['Why are there no more traffic jams here?', 'Everybody found parking.'],
      ['Why is the giraffe never late?', 'Its face always gets there first.'],
      ['Why don’t stuffed rabbits take things to heart?', 'No room in there. It’s all cotton.'],
      ['How do you know a design doc is done?', 'It says “final”. Only four more after that.'],
      ['Somebody tore out the last page.', '…Bet that was the good one.'],
    ],
  },
};
