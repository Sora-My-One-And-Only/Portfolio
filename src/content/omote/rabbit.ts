import type { Locale } from '../interface-copy';

/**
 * 本文を読んでいるあいだの、うさぎの、その場かぎりの返事（表紙での会話は talk.ts、章ごとに話しかけてくるのは whispers.ts）。
 */
interface RabbitLines {
  /** 謎解きの間に、封鎖された項目を押されたとき */
  sealed: string[];
  /** 訪問者が、名乗った自分の名前を入れた。探しているのは、うさぎの名前だと気づいてもらう */
  yours: string;
  /** 名前を、はじめて呼び間違えられた。このあと、手がかりが増える（fragments.ts） */
  firstWrong: string;
  /** 続けて呼び間違えた回数ごとの返事（lib/miscall.ts）。間違った名前に、別のものが返事をして、近づいてくる */
  wrong: string[];
  /** 最後まで呼び間違えて、いつもの表紙に戻ったあと。何も覚えていない */
  forgot: string;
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
    yours: '……それは、{name}さんの名前でしょ。ちゃんと、覚えてるよ。……思い出せないのは、わたしのほう。',
    firstWrong: '……それ、わたしの名前じゃない。……でも、呼ばれたら、すこし思い出した。',
    wrong: [
      '……それ、わたしの名前じゃない。',
      'ちがう。……それ、だれの名前？',
      'その名前で呼ばないで。……[知らない人だから|いま、起きちゃった]。',
      '……聞こえた？　その名前に、返事をした子がいる。わたしじゃないよ。',
      'もう呼ばないで。歩いてくる。……[まだ、遠い|もう、近い]。',
      'ふりむかな=>もう、あなたのうしろに立ってる。',
    ],
    forgot: '……いま、わたしを呼んだ？　ずっと、静かだったけど。',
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
    yours: '……{name}，那是你的名字呀。我记得很清楚。……想不起来的，是我自己的。',
    firstWrong: '……那不是我的名字。……不过，被你这么一叫，我又想起来一点。',
    wrong: [
      '……那不是我的名字。',
      '不对。……你叫的是谁？',
      '别用那个名字叫我。……[我不认识|它刚刚醒了]。',
      '……听见了吗？有人答应了这个名字。不是我。',
      '别再叫了。它正往这边走。……[还很远|已经很近了]。',
      '别回头=>它已经站在你后面了。',
    ],
    forgot: '……你刚才叫我了吗？这里一直很安静。',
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
    yours: '...{name} is your name. I remember it well. ...Mine is the one I can’t remember.',
    firstWrong: "...That isn't my name. ...But hearing you call, I remember a little more.",
    wrong: [
      "...That isn't my name.",
      'No. ...Who are you calling?',
      "Don't call me that. ...[I don't know them|It just woke up].",
      '...Did you hear that? Something answered to that name. It was not me.',
      'Stop calling. It is walking this way. ...[Still far off|Very close now].',
      "Don't turn aro=>It is standing right behind you.",
    ],
    forgot: '...Did you just call me? It has been quiet here the whole time.',
    remembered: '...I remember.',
    idle: '...Are you still there?',
    welcomeBack: 'Welcome back. ...You were looking at another page, weren’t you?',
    leavingTitle: '...Leaving already?',
  },
};
