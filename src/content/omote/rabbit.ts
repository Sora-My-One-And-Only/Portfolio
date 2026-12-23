import type { Locale } from '../interface-copy';

/**
 * 本文を読んでいるあいだの、うさぎの、その場かぎりの返事（表紙での会話は talk.ts、章ごとに話しかけてくるのは whispers.ts）。
 */
interface RabbitLines {
  /** 謎解きの間に、封鎖された項目を押されたとき */
  sealed: string[];
  wrong: string[];
  remembered: string;
  idle: string;
  welcomeBack: string;
  leavingTitle: string;
}

export const RABBIT: Record<Locale, RabbitLines> = {
  ja: {
    sealed: [
      'そこは、まだ開かないの。名前がないと。',
      '……何回押しても、同じだよ。',
      'わたしも、中を見たことがないの。',
    ],
    wrong: ['……それ、わたしの名前じゃない。', 'ちがう。……だれの名前？', 'ううん。もう一度、よく見て。'],
    remembered: '……思い出した。',
    idle: '……まだ、そこにいる？',
    welcomeBack: 'おかえり。……ほかのページ、見てたでしょ。',
    leavingTitle: '……行っちゃうの？',
  },
  zh: {
    sealed: [
      '那里还打不开。要先有名字才行。',
      '……按多少次都一样哦。',
      '里面是什么，我也没见过。',
    ],
    wrong: ['……那不是我的名字。', '不对。……那是谁的名字？', '不是哦。再仔细看看。'],
    remembered: '……我想起来了。',
    idle: '……你还在吗？',
    welcomeBack: '欢迎回来。……你刚才在看别的页面吧。',
    leavingTitle: '……你要走了吗？',
  },
  en: {
    sealed: [
      "That won't open yet. Not without my name.",
      '...It is the same no matter how often you press it.',
      'I have never seen inside, either.',
    ],
    wrong: ["...That isn't my name.", 'No. ...Whose name is that?', 'Not quite. Look again, carefully.'],
    remembered: '...I remember.',
    idle: '...Are you still there?',
    welcomeBack: 'Welcome back. ...You were looking at another page, weren’t you?',
    leavingTitle: '...Leaving already?',
  },
};
