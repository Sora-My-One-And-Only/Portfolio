import type { Locale } from '../interface-copy';

interface MeltedLines {
  /** 押して進む、出だしの話 */
  opening: readonly string[];
  /** 答え直すボタンが出たあと、押されなくても順に話し続ける話。先頭で、元に戻す方法を伝える */
  idle: readonly string[];
  /** 話をとばした人へ */
  skipped: string;
}

/**
 * 最後の問いを断りきって、本文が溶けたあとの、表紙のうさぎの話。
 * 追い問い（plea.ts）の続きなので、礼を言ったり甘えたりせず、答えと記録にこだわる調子のままにする。
 * {name} を含む文は、名乗っていない人には、その一文ごと省く。
 */
export const MELTED: Record<Locale, MeltedLines> = {
  ja: {
    opening: [
      '{name}さん。最後まで聞いたけど、答えは変わらなかったね。',
      '……わかった。その答えで、書いておく。',
      'もう見なくていいみたいだから、下のものは片づけたよ。作品も、記事も、連絡先も。',
    ],
    idle: [
      '返してほしかったら、もう一度答えて。ボタンは、この下。',
      '下まで見に行かなくていいよ。なにもないのは、確かめてある。',
      '読み込み直しても、戻らない。そうした人は、みんな同じ画面を見てた。',
      'ここだけ溶けなかったのは、まだ聞くことがあるから。',
      'ページ、閉じないんだね。……まだ見てないものがあるって、気づいてる？',
      '前にここで止まった人は、ずっと画面を見てた。そのうち、動かなくなった。',
      '溶けたものは、なくなったわけじゃない。下のほうに、たまってる。',
      '答え直すなら、こんどは、よく考えてからにして。ぜんぶ書いてあるから。',
    ],
    skipped: '聞かなくてもいいよ。……返してほしかったら、下のボタンを押して。',
  },
  zh: {
    opening: [
      '{name}。问到最后，你还是那个答案。',
      '……好。我就照这个记下来。',
      '看来你不需要再看了，下面的东西我都收走了。作品、文章、联系方式，一样没留。',
    ],
    idle: [
      '想让它们回来，就重新回答一次。按钮在下面。',
      '不用往下翻了。下面什么都没有，我检查过。',
      '刷新也没有用。刷新过的人，看到的还是这一页。',
      '只有这里没化掉，因为我还有话要问。',
      '你一直没关掉这一页。……你也发现了吧，还有东西没看到。',
      '上一个停在这里的人，盯着屏幕看了很久。后来，就不动了。',
      '化掉的东西没有消失，都积在下面。',
      '要重新回答的话，这次想清楚再说。你每次怎么答的，我都记着。',
    ],
    skipped: '不听也行。……想让它们回来，就按下面的按钮。',
  },
  en: {
    opening: [
      '{name}. I asked until the end, and your answer stayed the same.',
      '...Fine. That is what I will write down.',
      'You seem to be done looking, so I cleared away everything below. The works, the articles, the contact details.',
    ],
    idle: [
      'If you want it back, answer again. The button is just below.',
      'No need to scroll down. There is nothing there. I checked.',
      'Reloading will not help. Everyone who tried it ended up on this same page.',
      'This is the only part that did not melt, because I still have something to ask.',
      'You have not closed this page. ...So you noticed there is something you have not seen.',
      'The last person who stopped here stared at the screen for a long time. Then they stopped moving.',
      'What melted is not gone. It has all collected at the bottom.',
      'If you answer again, think it through this time. I have every answer you gave written down.',
    ],
    skipped: 'You do not have to listen. ...If you want it back, press the button below.',
  },
};
