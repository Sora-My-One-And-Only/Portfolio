import type { Locale } from '../interface-copy';

/** Cyberpunk 2077 の世界だけの言葉。隠してある物（彩蛋）の名前（読み上げと、Tab で選んだとき用） */
export const CYBER_WORDS: Record<Locale, Record<'ads' | 'ghost' | 'vendor', string>> = {
  ja: { ads: '通りの広告', ghost: '看板に座っているうさぎ', vendor: 'おしゃべりな自動販売機' },
  zh: { ads: '街边的广告牌', ghost: '坐在招牌上的兔子', vendor: '爱聊天的售货机' },
  en: { ads: 'Billboards on the street', ghost: 'A rabbit sitting on the sign', vendor: 'A chatty vending machine' },
};

/** 看板に座っている、サングラスのうさぎのひとこと。\n は、札の中で改める行（語の途中で折れないように、書いて決める）。会うたびに、次のひとことになる。blackout は停電のあと、end は最後の章で、はじめに言う */
export const GHOST_LINES: Record<Locale, { talk: readonly string[]; blackout: string; end: string }> = {
  ja: {
    talk: [
      '俺を見てどうする。作品を見ろ。',
      '俺が見えてるのは、お前だけだ。\n人に話すと、早く寝ろって言われるぞ。',
      'この街の看板に、\n本当のことは一つも書いてない。',
      '昔、バンドをやってた。\nドラムはハムスターだ。聞くな。',
      '下にいる自販機のほうが、\nお前よりよくしゃべる。',
      'ずいぶんゆっくり読むな。\n……褒めてるんだ。',
    ],
    blackout: 'さっきの停電、お前か？\n……やるじゃねえか。',
    end: '最後まで見たのか。\nなら、迷わずメールを送れ。',
  },
  zh: {
    talk: [
      '看我干什么？看作品去。',
      '也就你看得见我。\n跟别人说，人家会劝你早点睡。',
      '这座城里，没有一块广告牌说过真话。',
      '我以前组过乐队，\n鼓手是只仓鼠。别问。',
      '下面那台售货机，比你会聊天。',
      '看得挺慢啊……我是在夸你。',
    ],
    blackout: '刚才停电是你干的？……干得漂亮。',
    end: '都看到底了？那就别磨蹭，写邮件去。',
  },
  en: {
    talk: [
      'Quit staring at me.\nThe work’s over there.',
      'Only you can see me.\nTell anyone, and they’ll tell you\nto get some sleep.',
      'Not one billboard in this city\never told the truth.',
      'Had a band once. The drummer\nwas a hamster. Don’t ask.',
      'That vending machine downstairs\ntalks more than you do.',
      'You read slow. …That’s a compliment.',
    ],
    blackout: 'That blackout. You? …Nice work.',
    end: 'Made it to the end?\nThen quit stalling and send the mail.',
  },
};

/** 自動販売機のひとこと。mood は、しゃべり終わったあとの顔、can は缶を出すとき。night は、夜ふけに来た人への、はじめのひとこと。again は、ひととおり話したあと */
export type VendorMood = 'smile' | 'wink' | 'shy' | 'cry';
export interface VendorLine { say: string; mood: VendorMood; can?: true }
export const VENDOR_LINES: Record<Locale, { night: VendorLine; talk: readonly VendorLine[]; again: readonly VendorLine[] }> = {
  ja: {
    night: { say: 'こんな時間まで、お仕事ですか。\n大変ですね。', mood: 'shy' },
    talk: [
      { say: 'あっ、止まってくれた！\n今日は 214 人が通りすぎて、\nあなたが最初です。', mood: 'smile' },
      { say: '何にします？ 味は 4 種類。\nぜんぶ、にんじん味です。', mood: 'wink' },
      { say: '前に、蹴っていった人がいて。\n缶は出なかったけど、昔のことを、\nいろいろ思い出しました。', mood: 'shy' },
      { say: '上にいるサングラスのうさぎ、\nいつもツケなんです。', mood: 'cry' },
      { say: 'メール、送ってあげてください。\nわたしに手があったら、\nとっくに送ってます。', mood: 'smile' },
      { say: 'これ、あげます。\n会社にはないしょですよ。', mood: 'wink', can: true },
      { say: 'お礼なんていいんです。\n話を聞いてもらえたから、\n今日はもう大もうけです。', mood: 'shy' },
    ],
    again: [
      { say: 'さっき、あげたでしょう。\nこれ以上は、さすがにばれます。', mood: 'wink' },
      { say: 'まだ、いてくれるんですか。\n……ちょっと、画面がにじみますね。', mood: 'cry' },
      { say: '雨の日は、お客さんが少ないんです。\nこの街、ずっと雨ですけど。', mood: 'shy' },
    ],
  },
  zh: {
    night: { say: '这么晚还在看作品集？\n你这份工作，也不轻松吧。', mood: 'shy' },
    talk: [
      { say: '啊，你停下来了！\n今天路过了 214 个人，\n你是第一个停下的。', mood: 'smile' },
      { say: '想喝点什么？\n一共四种口味，都是胡萝卜味。', mood: 'wink' },
      { say: '上回有人踢了我一脚。\n罐子没掉出来，\n以前的事我倒是想起来不少。', mood: 'shy' },
      { say: '上面那只戴墨镜的兔子，回回都赊账。', mood: 'cry' },
      { say: '写封邮件吧。\n我要是有手，早就替你写了。', mood: 'smile' },
      { say: '这罐送你。别告诉公司。', mood: 'wink', can: true },
      { say: '不用谢。\n有人肯听我说完，今天就算赚到了。', mood: 'shy' },
    ],
    again: [
      { say: '刚才不是送过你了吗？\n再送，公司真要发现了。', mood: 'wink' },
      { say: '你还在呀……\n哎，我的屏幕怎么有点花。', mood: 'cry' },
      { say: '下雨天客人少。\n不过这座城，天天下雨。', mood: 'shy' },
    ],
  },
  en: {
    night: { say: 'Still going through portfolios\nat this hour? Tough job you’ve got.', mood: 'shy' },
    talk: [
      { say: 'Oh! You stopped!\n214 people walked past today.\nYou’re the first.', mood: 'smile' },
      { say: 'What’ll it be? Four flavours.\nAll of them carrot.', mood: 'wink' },
      { say: 'Someone kicked me once.\nNo can came out, but I remembered\na lot of things.', mood: 'shy' },
      { say: 'That rabbit with the sunglasses?\nNever paid for a single can.', mood: 'cry' },
      { say: 'Go on, send that email.\nIf I had hands, I’d have done it.', mood: 'smile' },
      { say: 'Here, this one’s on me.\nDon’t tell head office.', mood: 'wink', can: true },
      { say: 'No need to thank me. You listened.\nBest sale I’ve made all day.', mood: 'shy' },
    ],
    again: [
      { say: 'I already gave you one.\nAny more and they’ll notice.', mood: 'wink' },
      { say: 'You’re still here?\n…Sorry, something’s wrong\nwith my screen.', mood: 'cry' },
      { say: 'Business is slow on rainy days.\nIt rains every day here.', mood: 'shy' },
    ],
  },
};
