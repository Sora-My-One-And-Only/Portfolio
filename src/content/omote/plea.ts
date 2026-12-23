import type { Locale } from '../interface-copy';

/**
 * 最後の問いかけに「真実」「知りたくない」と答えた人を、うさぎが何度も問い詰める台詞。
 * 答えと記録への執着で怖がらせる。見に来た人は恋人でも友だちでもないので、甘えたり、すがったり、好意をにじませたりする言い方はしない。
 * {name} を含む文は、名乗っていない人には、その一文ごと省く。
 */
interface PleaLines {
  /** 「真実」と答えたとき */
  real: readonly string[];
  /** 「知りたくない」と答えたとき */
  know: readonly string[];
  /** 文字が乱れた一瞬だけ混ざる言葉 */
  slips: readonly string[];
}

/** 問い詰める回数 */
export const PLEA_LIMIT = 6;

export const PLEA: Record<Locale, PleaLines> = {
  ja: {
    real: [
      '……真実？　もう一度、よく考えて。',
      '黒いところ、ひとつも聞かなかったね。見えてたの、知ってるよ。',
      '{name}さん。その答えは受け取れない。どこで手が止まったか、ぜんぶ書いてある。',
      'ちがう。ちがうちがうちがう。あなたが見たのは、それじゃない。',
      '何度でも聞くよ。正しく答えるまで。時間なら、いくらでもあるから。',
      '{name}さん。これで最後。そう答えた人は、まだこのページの中にいる。……これは、真実？',
    ],
    know: [
      '……知りたくない？　いちばん下まで、見に来たのに。',
      'ここまでめくって、なにも知りたくない人なんて、いないよ。',
      '{name}さん。いま、少しだけ手が止まったね。ちゃんと見えてるよ。',
      '知りたくない人は、この文を読まない。あなたは、まだ読んでる。',
      '半分だけ知って帰るのは、だめ。残りの半分が、あとからついていくから。',
      '{name}さん、名前はもう書き留めた。……いまさら、遅いよ。最後に聞くね。知りたい？',
    ],
    slips: ['ぜんぶ書いてある', 'まだ読んでる', 'その答えじゃない', 'もう出られない'],
  },
  zh: {
    real: [
      '……真实？你再好好想一想。',
      '涂黑的地方，你一处都没有问过。你看见了，我知道你看见了。',
      '{name}。这个答案我不收。你在哪一行停过，我都记着。',
      '不对。不对不对不对。你看到的不是这个。',
      '我可以一直问下去，问到你答对为止。我有的是时间。',
      '{name}。最后一次。之前这么回答的人，都还留在这一页里。……这是真实的吗？',
    ],
    know: [
      '……不想？可是你一直看到了最下面。',
      '没有人会翻到这里，却什么都不想知道。',
      '{name}。刚才，你的手停了一下。我看得很清楚。',
      '不想知道的人，不会读到这句话。你还在读。',
      '只知道一半就走，是不行的。剩下的那一半，会跟着你回去。',
      '{name}，这个名字我已经记下了。……现在才说不想，太晚了。最后问一次，你想知道吗？',
    ],
    slips: ['我都记着', '你还在读', '不是这个答案', '出不去了'],
  },
  en: {
    real: [
      '...The truth? Think about it once more.',
      'You never asked about the parts painted black. You saw them. I know you did.',
      '{name}. I cannot accept that answer. I wrote down every line where you stopped.',
      'No. No no no no. That is not what you saw.',
      'I can keep asking until you get it right. I have all the time there is.',
      '{name}. One last time. The others who said so are still on this page. ...Is it the truth?',
    ],
    know: [
      '...You don’t? But you came all the way to the bottom.',
      'No one turns this many pages and wants to know nothing.',
      '{name}. Your hand stopped just now. I saw it clearly.',
      'Someone who did not want to know would never read this line. You are still reading.',
      'You cannot leave with only half of it. The other half will follow you home.',
      '{name}, I have written that name down. ...It is too late now. Last time. Do you want to know?',
    ],
    slips: ['I WROTE IT DOWN', 'STILL READING', 'WRONG ANSWER', 'NO WAY OUT'],
  },
};
