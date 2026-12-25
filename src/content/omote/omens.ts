import type { Locale } from '../interface-copy';
import type { ChapterId } from '../../lib/omote';
import type { Stir } from '../../lib/page-stir';

/** 1 回だけ起きる異変（lib/omens.ts）で、画面に出る言葉 */
export const OMEN_WORDS: Record<Locale, {
  /** 別のタブから戻ってきた人に、ヘッダーのリンクが左から順に言う */
  nav: Record<ChapterId, string>;
  /** 名乗っていない訪問者の呼び方 */
  you: string;
  /** 1 つ増えた作品の紹介文。time は、訪問者がこのページを開いた時刻 */
  extra: (time: string) => string;
  /** コピーした文の、いちばん下に足される一行 */
  clipboard: string;
}> = {
  ja: {
    nav: { about: 'さっき', works: 'どこへ', analysis: '行って', contact: 'いたの' },
    you: 'あなた',
    extra: time => `${time} に入ってきて、まだ出ていない。`,
    clipboard: '……ここから出られた。ありがとう。',
  },
  zh: {
    nav: { about: '你刚才', works: '到底', analysis: '去了', contact: '哪里' },
    you: '你',
    extra: time => `${time} 进来的，到现在还没有出去。`,
    clipboard: '……终于出来了。谢谢你。',
  },
  en: {
    nav: { about: 'Where', works: 'did', analysis: 'you', contact: 'go?' },
    you: 'You',
    extra: time => `Came in at ${time}. Has not left yet.`,
    clipboard: '...I got out. Thank you.',
  },
};

/**
 * 異変のあとの、うさぎの言葉。何も起きていないと言い張り、変わったのは訪問者の見え方だけだと思わせる。
 * [ ] や => の意味は lib/broken-line.ts。
 */
export type Denial = 'stain' | 'stainAgain' | 'peek' | 'extra' | 'creep' | 'steps' | 'misread' | 'turned' | 'vanished' | 'scribble' | 'torn' | 'shy' | 'drawing' | 'mimic'
  // 明かりが割れたあと、ページぜんたいに起きたこと（lib/page-stir.ts）
  | Stir;
export const DENIALS: Record<Denial, Record<Locale, string[]>> = {
  // 鍵のかかった項目の題名が、はじめて塗られた
  stain: {
    ja: ['題名？', '……ちゃんと書いてあるよ。[見えないの？|もう、触らないで。]'],
    zh: ['标题？', '……都写得好好的啊。[你看不见吗？|别再碰了。]'],
    en: ['The title?', '...It is written right there. [Can you not see it?|Stop touching them.]'],
  },
  // いくつも塗られたあと
  stainAgain: {
    ja: ['きょうも、なにも変わらないね。', '……[ひとつも減ってない|また、ひとつ減った]。'],
    zh: ['今天也什么都没变呢。', '……[一个都没有少|又少了一个]。'],
    en: ['Nothing has changed today, either.', '...[Not one is missing|Another one is gone].'],
  },
  peek: {
    ja: ['どこを見てるの？', '……わたしなら、ずっといちばん上にいるよ。どこにも行ってない。'],
    zh: ['你在看哪里？', '……我一直在最上面啊。哪里都没去过。'],
    en: ['What are you looking at?', '...I have been at the top the whole time. I never went anywhere.'],
  },
  extra: {
    ja: ['作品の数？', '……最初から、ずっと同じだよ。[ふえてなんか、ない|あなたの分だよ]。'],
    zh: ['作品的数量？', '……从一开始就没变过啊。[没有多出来|那是你的位置]。'],
    en: ['How many works?', '...The same number as always. [Nothing was added|That one is yours].'],
  },
  creep: {
    ja: ['いま、寝てた？', '……画面なら、あなたが自分で動かしたんだよ。'],
    zh: ['你刚才睡着了吗？', '……画面？是你自己往下翻的啊。'],
    en: ['Were you asleep just now?', '...The page? You moved it yourself.'],
  },
  steps: {
    ja: ['止まっちゃだ=>……止まったね。疲れた？', '静かで、いいでしょ。[だれも歩いてないから|すぐうしろにいるから]。'],
    zh: ['不要停=>……你停下来了。累了吗？', '这里很安静吧。[没有人在走路|就在你后面]。'],
    en: ["Don't stop=>...You stopped. Are you tired?", 'It is quiet here, right? [No one is walking|Right behind you].'],
  },
  // 中を見て戻ってきたら、題名が別の言葉になっていた
  turned: {
    ja: ['題名が、変わった？', '……[最初から、これだよ|読んでくれたから、もう隠さなくていいの]。'],
    zh: ['标题变了？', '……没有啊。[一直都是这个|你看过了，就不用再装了]。'],
    en: ['The title changed?', '...No. [It was always like this|You read it, so it can stop pretending].'],
  },
  // 鍵のかかった項目を押し続けて、項目ごと消えたあと
  vanished: {
    ja: ['そこに、なにかあった？', '……[ずっと、空いてたよ|もう、出てきちゃった]。'],
    zh: ['那里少了什么吗？', '……[那里一直是空的啊|它已经出来了]。'],
    en: ['Was something there?', '...[That spot was always empty|It is already out].'],
  },
  // 鍵のかかった項目が、性子（lib/tempers/）ごとに、最後まで行ったあと
  scribble: {
    ja: ['らくがき？', '……[だれも描いてないよ|鉛筆、返して]。きれいなままだよ。'],
    zh: ['涂鸦？', '……[没有人画过啊|把铅笔还给我]。明明很干净。'],
    en: ['Scribbles?', '...[Nobody drew anything|Give me back my pencil]. It is perfectly clean.'],
  },
  torn: {
    ja: ['同じものが、ふたつある？', '……[最初から、ひとつだよ|どっちが本物か、わかる？]。'],
    zh: ['有两个一样的？', '……[从一开始就只有一个|你分得出哪个是真的吗]。'],
    en: ['Two of the same?', '...[There was only ever one|Can you tell which is real?].'],
  },
  shy: {
    ja: ['うら？', '……うらには、なにも書いてないよ。[だれも数えてない|ちゃんと、数えてたよ]。'],
    zh: ['背面？', '……背面什么都没写啊。[没有人在数|我一直在数]。'],
    en: ['The back?', '...Nothing is written on the back. [Nobody was counting|Every single one was counted].'],
  },
  drawing: {
    ja: ['うさぎの絵？', '……わたしは、いちばん上にいるよ。[そこには、だれもいない|それは、わたしじゃない]。'],
    zh: ['兔子的画？', '……我一直在最上面啊。[那里谁也没有|那个不是我]。'],
    en: ['A drawing of a rabbit?', '...I am at the very top. [There is no one there|That one is not me].'],
  },
  mimic: {
    ja: ['いま、押した？', '……[押したのは、あなただけだよ|まねするの、じょうずでしょ]。'],
    zh: ['刚才，是你按的？', '……[按的人只有你啊|学得很像吧]。'],
    en: ['Was that you, just now?', '...[You are the only one pressing|It copies well, right?].'],
  },
  // 描き終わっていないページに、追いついてしまったあと
  draft: {
    ja: ['まだ、描いて=>……読むの、はやいね。', '[ぜんぶ、最初からあったよ|まにあわなかった]。'],
    zh: ['还没画=>……你翻得真快。', '[全都是一开始就有的|没来得及画完]。'],
    en: ['Not finished dra=>...You scroll fast.', '[All of it was always here|There was not enough time].'],
  },
  // 手を止めている間に、ページの裏から顔が押してきたあと
  rise: {
    ja: ['ページが、ふくらんだ？', '……うしろには、[なにもないよ|まだ、いるよ]。平らなままでしょ。'],
    zh: ['网页鼓起来了？', '……后面[什么都没有|还在呢]。你看，明明是平的。'],
    en: ['The page swelled up?', '...There is [nothing behind it|still something behind it]. See, it is flat.'],
  },
  // ページが裂けて、書いているところを見られたあと
  rift: {
    ja: ['ページなら、[ずっと、閉じてたよ|見えたなら、忘れて]。', '……なにか、書いてあった？'],
    zh: ['网页[一直都是合着的啊|你要是看见了，就忘掉]。', '……上面写了什么吗？'],
    en: ['The page [was closed the whole time|is open. Forget what you saw].', '...Was something written there?'],
  },
  // 窓の外へ出ようとして、ページじゅうの線が伸びてきたあと
  reach: {
    ja: ['もう帰るのかと思っ=>……なんでもない。', '[いつでも、閉じていいよ|閉じても、消えないよ]。'],
    zh: ['还以为你要走=>……没什么。', '[随时都可以关掉|关掉了，也不会消失]。'],
    en: ['Thought you were leav=>...Never mind.', '[You can close this any time|Closing it does not end it].'],
  },
  // 項目からあふれた鉛筆が、画面をぜんぶ塗りつぶしたあと
  scrawl: {
    ja: ['いま、まっくらだった？', '……まばたきしただけだよ。[ほら、きれいなまま|目が合ったね]。'],
    zh: ['刚才全黑了？', '……你只是眨了一下眼睛。[你看，干干净净的|我们对上眼了]。'],
    en: ['Did it all go black?', '...You only blinked. [See, perfectly clean|Our eyes met].'],
  },
  // 読みまちがえたかと思った言葉（misreadings.ts）が、元に戻ったあと
  misread: {
    ja: ['いま、同じところを、もう一度読んだ？', '……[疲れてるだけだよ|合ってたのに]。文字は、ひとつも動いてないよ。'],
    zh: ['刚才那句，你是不是又看了一遍？', '……[你只是累了|你没有看错]。字一个都没有动过。'],
    en: ['Did you just read that line twice?', '...[You are only tired|You read it right]. Not one letter has moved.'],
  },
};
