import type { Locale } from './interface-copy';

/** 里版の入口（宇宙の中を標志が流れる画面）で、うさぎが話しかける言葉。ここは「多元宇宙の乗り換え駅」で、標志 1 つが、行き先 1 つ */
export const GATE_VOICE: Record<Locale, {
  /** はじめて着いた人へ。順に 3 つ話す */
  welcome: { place: string; /** 標志が流れているときだけ話す */ marks: string; galaxy: string };
  /** 世界のページから戻ってきた人へ。戻るたびに 1 つずつ、順に話す */
  back: string[];
  /** 前にも来た人が、サイトを開き直したとき。来るたびに 1 つずつ、順に話す */
  again: string[];
}> = {
  ja: {
    welcome: {
      place: 'ようこそ、多元宇宙の乗り換え駅へ。',
      marks: '真ん中のマークは、つぎつぎ変わるよ。行きたい世界が出たら、押してみて。',
      galaxy: '自分で選びたいときは、下の小さな銀河を押してね。',
    },
    back: ['おかえり。次は、どの世界へ行く？', '戻ってきたね。乗り換えは、何回でもできるよ。', 'おかえり。ひと休みしてからでも、だいじょうぶ。', 'また乗り換え？　行き先が決まったら、押してね。'],
    again: ['また会えたね。今日は、どの世界へ行く？', 'いらっしゃい。乗り換え駅は、いつでも開いてるよ。', 'ここは、多元宇宙の乗り換え駅。……もう知ってるよね。'],
  },
  zh: {
    welcome: {
      place: '欢迎来到多元宇宙中转站。',
      marks: '中间的标志会一直换。看到想去的世界，点它就能进去。',
      galaxy: '想自己挑的话，点下面那个小银河。',
    },
    back: ['欢迎回来。下一站去哪个世界？', '你回来啦。在这里换乘多少次都可以。', '欢迎回来。歇一会儿再走也行。', '又来换乘了？想好去哪儿，就点它。'],
    again: ['又见面了。今天想去哪个世界？', '你来啦。中转站一直都开着。', '这里是多元宇宙中转站。……你已经知道了吧。'],
  },
  en: {
    welcome: {
      place: 'Welcome to Multiverse Junction.',
      marks: 'The mark keeps changing. See a world you like? Press it.',
      galaxy: 'Or press the little galaxy below and choose one.',
    },
    back: ['Welcome back. Which world is next?', 'You’re back. Change lines as often as you like.', 'Welcome back. No rush, take a break first.', 'Changing again? Press the one you want.'],
    again: ['Good to see you again. Which world today?', 'Hello again. The junction never closes.', 'This is Multiverse Junction. ...But you knew that.'],
  },
};
