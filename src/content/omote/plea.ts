import type { Locale } from '../interface-copy';

/**
 * 最後の問いかけに「真実」「知りたくない」と答えた人を、うさぎが何度も問い詰める台詞。
 * {name} を含む文は、名乗っていない人には、その一文ごと省く。
 */
interface PleaLines {
  /** 「真実」と答えたとき */
  real: readonly string[];
  /** 「知りたくない」と答えたとき */
  know: readonly string[];
  /** 文字が乱れた一瞬だけ混ざる、本音 */
  slips: readonly string[];
}

/** 問い詰める回数 */
export const PLEA_LIMIT = 6;

export const PLEA: Record<Locale, PleaLines> = {
  ja: {
    real: [
      '……ほんとうに？　もう一度、よく考えて。',
      'ちゃんと見てくれなかったの？　あんなに黒く塗られてたのに。',
      '{name}さん。どうして嘘をつくの？　ずっと、ずっと見てたのに。',
      'ちがう。ちがうちがうちがう。もう一度、答えて。',
      '「真実ではない」って言って。ねえ、言って。言ってくれたら、離してあげる。',
      '{name}さん。{name}さん。……どこにも行かせない。これは、真実？',
    ],
    know: [
      '……どうして？　ここまで見てくれたのに。',
      'わたしの、どこがいけなかった？　なおすから。ぜんぶ、なおすから。',
      '{name}さん。会いに来てくれたのは、あなたのほうだよね？',
      'ほんとうは、知りたいんだよね。わかるよ。あなたのことなら、ぜんぶ。',
      'こっちを見て。見て。見て。「知りたい」って、言って。',
      '{name}さん。おねがい、置いていかないで。……知りたい、よね？',
    ],
    slips: ['こっちを見て', '行かないで', 'わたしだけを見て', '置いていかないで'],
  },
  zh: {
    real: [
      '……真的吗？你再好好想一想。',
      '你没有认真看吧？明明有那么多地方被涂黑了。',
      '{name}。你为什么要骗我？我一直、一直都在看着你啊。',
      '不对。不对不对不对。重新回答我。',
      '说“不真实”。说呀。你说了，我就放开你。',
      '{name}。{name}。……你哪里也别想去。这是真实的吗？',
    ],
    know: [
      '……为什么？你都已经看到这里了。',
      '是我哪里不好吗？我改。我全都改。',
      '{name}。明明是你自己来找我的，对吧？',
      '其实你是想知道的吧。我明白的。你的事，我全都明白。',
      '看着我。看着我。看着我。说你想。',
      '{name}。求求你，不要丢下我。……你想知道的，对吧？',
    ],
    slips: ['看着我', '不许走', '只看着我一个人', '别丢下我'],
  },
  en: {
    real: [
      '...Really? Think about it once more.',
      "You didn't look properly, did you? So much of it was painted black.",
      '{name}. Why are you lying to me? I have been watching you this whole time.',
      'No. No no no no. Answer me again.',
      'Say it is not. Say it. Say it and I will let you go.',
      '{name}. {name}. ...You are not going anywhere. Is this the truth?',
    ],
    know: [
      '...Why? You came all this way.',
      'What is wrong with me? I will fix it. I will fix all of it.',
      '{name}. You are the one who came to see me, remember?',
      'You do want to know. I can tell. I know everything about you.',
      'Look at me. Look at me. Look at me. Say you do.',
      "{name}. Please, don't leave me here. ...You want to know, don't you?",
    ],
    slips: ['LOOK AT ME', 'DO NOT LEAVE', 'ONLY ME', 'STAY HERE'],
  },
};
