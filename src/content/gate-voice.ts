import type { Locale } from './interface-copy';

/**
 * 里版の入口（多元宇宙の乗り換え駅）で、うさぎが話しかける言葉。
 * どの世界の標志もうさぎなので、「どの世界にも、わたしがいる」という話にする。標志が替わる・どこを押す、のような、画面の使い方の説明は言わせない。
 */
export const GATE_VOICE: Record<Locale, {
  /** はじめて着いた人へ。順に話す */
  welcome: string[];
  /** 世界のページから戻ってきた人へ。戻るたびに 1 つずつ、順に話す */
  back: string[];
  /** 前にも来た人が、サイトを開き直したとき。来るたびに 1 つずつ、順に話す */
  again: string[];
}> = {
  ja: {
    welcome: ['ようこそ、多元宇宙の乗り換え駅へ。', 'どの世界にも、わたしがいるよ。格好はちがうけどね。', '好きなところへ行っておいで。向こうで待ってる。'],
    back: ['おかえり。向こうは楽しかった？', 'おかえり。次はどこに行く？', 'おかえり。向こうのわたし、いい子にしてた？', '疲れたら、ここで休んでいっていいよ。'],
    again: ['また会えたね。今日はどこに行く？', 'いらっしゃい。ちょうど退屈してたの。', 'まだ行ってない世界、ある？'],
  },
  zh: {
    welcome: ['欢迎来到多元宇宙中转站。', '每个世界里都有个我，就是打扮不太一样。', '挑一个去玩吧，我在那边等你。'],
    back: ['回来啦。那边好玩吗？', '回来啦。接下来想去哪儿？', '回来啦。那边的我没给你添乱吧？', '累了就在这儿歇会儿，不着急。'],
    again: ['又见面了。今天去哪儿？', '你来啦，我正无聊呢。', '还有哪个世界没去过？'],
  },
  en: {
    welcome: ['Welcome to Multiverse Junction.', 'There’s a me in every world out there. Different outfit, that’s all.', 'Go on, pick one. I’ll be waiting on the other side.'],
    back: ['Welcome back. Was it fun over there?', 'Welcome back. Where to next?', 'Welcome back. Did the other me behave?', 'Tired? Rest here a while. No hurry.'],
    again: ['We meet again. Where to today?', 'Oh good, you’re here. I was getting bored.', 'Any worlds you haven’t been to yet?'],
  },
};
