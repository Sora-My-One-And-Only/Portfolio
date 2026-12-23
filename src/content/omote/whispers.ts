import type { Locale } from '../interface-copy';
import type { ChapterId } from '../../lib/omote';

/** うさぎが話しかけてくる場所。章と、2 階層目の poster（尋ね人）、最後の問いかけの ending、名前を探し始めたあとの、ページの終わりの riddles */
export type WhisperPlace = ChapterId | 'poster' | 'ending' | 'riddles';

/**
 * 本文を読んでいると、勝手に始まって消えていく、うさぎの短い話。
 * 場所ごとに何組か用意し、読み込み直すたびに違う組を選ぶ（lib/omote-whispers.ts）。
 * {name} は名乗ってもらった名前。この印がある組は、名乗った人にだけ話す。
 */
export const WHISPERS: Record<WhisperPlace, Record<Locale, string[]>[]> = {
  about: [
    {
      ja: ['ここは、このサイトを作った人のこと。', '消されてないところだけ、読めるよ。'],
      zh: ['这里写的是做这个网站的人。', '没被抹掉的部分，你可以看。'],
      en: ['This is about the person who made this site.', 'You can read whatever was not erased.'],
    },
    {
      ja: ['このページは、あの人が自分で書いたの。', '……書いてるあいだ、わたし、となりで見てた。'],
      zh: ['这一页是那个人自己写的。', '……写的时候，我就在旁边看着。'],
      en: ['That person wrote this page.', '...I was right there, watching.'],
    },
    {
      ja: ['名前と、学校と、卒業の時期。……まだ、ぜんぶある。', 'ほかのところは、わからないけど。'],
      zh: ['姓名、学校、毕业时间。……都还在。', '别的地方，就不一定了。'],
      en: ['The name, the school, the graduation date. ...All still here.', "I can't promise that for the rest."],
    },
    {
      ja: ['下に、カードが四枚あるでしょ。', '一枚目は、開いてみて。', '……それで、なんて書いてあったか、教えて。'],
      zh: ['下面有四张卡片。', '第一张，你点开看看。', '……然后告诉我，上面写了什么。'],
      en: ['There are four cards below.', 'Open the first one.', '...Then tell me what it says.'],
    },
    {
      ja: ['いま、なにか聞こえた？', '……ううん、なんでもない。続き、読んでて。'],
      zh: ['你刚才听见什么了吗？', '……没什么。继续看吧。'],
      en: ['Did you hear something just now?', '...Never mind. Keep reading.'],
    },
    {
      ja: ['{name}さんは、この人のこと、知ってる？', '……知らなくてもいいよ。読めば、わかるから。'],
      zh: ['{name}，你认识这个人吗？', '……不认识也没关系。看完就认识了。'],
      en: ['{name}, do you know this person?', "...It's fine if you don't. You will, once you read this."],
    },
  ],
  works: [
    {
      ja: ['企画書のある作品は、ぜんぶ残ってる。', '……ほかのは、名前を消されちゃった。わたしじゃないよ。'],
      zh: ['有企划书的作品，都还留着。', '……其他的，名字被涂掉了。不是我干的哦。'],
      en: ['The works with proposals are all still here.', "...The others had their names erased. It wasn't me."],
    },
    {
      ja: ['ここのゲーム、こっそり遊んだことがあるの。', '……一回も、勝てなかった。'],
      zh: ['这里的游戏，我偷偷玩过。', '……一次都没赢。'],
      en: ['I played these games in secret.', "...I didn't win once."],
    },
    {
      ja: ['カードを開くと、企画書が読めるよ。', 'めくるときは、そっとね。……起きちゃうから。'],
      zh: ['点开卡片，能看到企划书。', '翻页的时候轻一点。……会吵醒别人的。'],
      en: ['Open a card and you can read the proposal.', "Turn the pages quietly. ...You'll wake someone."],
    },
    {
      ja: ['最後のふたつ、名前、読める？', '……前に来たときは、もう何文字か残ってたの。'],
      zh: ['最后那两个，你看得清名字吗？', '……我上次来看的时候，还多剩几个字。'],
      en: ['The last two. Can you read their names?', '...There were a few more letters the last time I looked.'],
    },
    {
      ja: ['作品がいくつあるか、数えてみて。', '……あとで、もう一回、数えてみて。'],
      zh: ['你数一数，这里有几个作品。', '……等一下，再数一次。'],
      en: ['Count how many works there are.', '...Then count them again later.'],
    },
    {
      ja: ['{name}さんなら、どれから見る？', '……わたしは、一つ目が好き。音がするから。'],
      zh: ['{name}，你会先看哪一个？', '……我喜欢第一个。里面有声音。'],
      en: ['Which one will you open first, {name}?', '...I like the first one. I can hear something inside.'],
    },
  ],
  analysis: [
    {
      ja: ['いっぱい書いてあったのに。', '……途中から、黒くなっちゃった。'],
      zh: ['明明写了很多的。', '……从中间开始，就变黑了。'],
      en: ['There used to be so much writing here.', '...Partway down, it turned black.'],
    },
    {
      ja: ['上のほうは、まだ読めるよ。', '下のほうは、……想像して。'],
      zh: ['上面的，还能读。', '下面的，……就靠猜吧。'],
      en: ['You can still read the ones at the top.', 'The ones below, ...you will have to guess.'],
    },
    {
      ja: ['これ、ぜんぶ、遊んだあとに書いたの。', '朝まで書いてた日もあった。……ずっと、明かりがついてた。'],
      zh: ['这些，都是玩过之后写的。', '有时候会写到天亮。……灯一直亮着。'],
      en: ['These were all written after playing.', 'Some nights went on until morning. ...The light never went out.'],
    },
    {
      ja: ['この中に、遊んだことのあるゲーム、ある？', '……じゃあ、黒いところに何が書いてあったか、わかるよね。'],
      zh: ['这里面有你玩过的游戏吗？', '……那黑条下面写的是什么，你应该知道吧。'],
      en: ['Have you played any of these?', '...Then you must know what is under the black bars.'],
    },
    {
      ja: ['黒いところ、あんまり長く見ないで。', '……のびるから。'],
      zh: ['黑条不要盯着看太久。', '……它们会变长的。'],
      en: ["Don't stare at the black bars for too long.", '...They grow.'],
    },
  ],
  contact: [
    {
      ja: ['ここに送ると、作った人に届くよ。', 'わたしじゃなくて、ほんとうの人に。'],
      zh: ['寄到这里，做网站的人就会收到。', '不是我，是真正的人。'],
      en: ['Write here and it reaches the person who made this.', 'Not me. The real one.'],
    },
    {
      ja: ['言いたいことは、メールに書いてね。', '……わたしのことは、書かないで。'],
      zh: ['想说的话，写在邮件里就好。', '……不要提到我。'],
      en: ['Put whatever you want to say in the mail.', "...Just don't mention me."],
    },
    {
      ja: ['もうすぐ、いちばん下。', '……着いたら、ひとつ聞いてもいい？'],
      zh: ['快到最下面了。', '……到了之后，我能问你一件事吗？'],
      en: ['You are almost at the bottom.', '...Can I ask you something when you get there?'],
    },
    {
      ja: ['わたしも、手紙を出したことがあるの。', '……まだ、返事を待ってる。'],
      zh: ['我也寄过信。', '……现在还在等回信。'],
      en: ['I sent a letter once, too.', '...I am still waiting for the reply.'],
    },
    {
      ja: ['{name}さんは、手紙、書いてくれる？', '……むこうの人、きっと喜ぶよ。'],
      zh: ['{name}，你会写信来吗？', '……那边的人，会很高兴的。'],
      en: ['Will you write, {name}?', '...The person over there would be glad.'],
    },
  ],
  poster: [
    {
      ja: ['これ、ずっと前からここにあるの。', '……だれも、消しに来ない。'],
      zh: ['这个，很早以前就在这里了。', '……谁也没有来删掉它。'],
      en: ['This has been here for a long time.', '...No one ever comes to remove it.'],
    },
    {
      ja: ['写真の人、見たことある？', '……もう一回、見て。ゆっくり。'],
      zh: ['照片上的人，你见过吗？', '……再看一眼。慢慢看。'],
      en: ['Have you seen the person in the photo?', '...Look again. Slowly.'],
    },
    {
      ja: ['これを書いた人、いまも探してるの。', '……だれなのかは、言えない。'],
      zh: ['写这张启事的人，现在还在找。', '……是谁写的，我不能说。'],
      en: ['Whoever wrote this is still searching.', "...I can't tell you who it is."],
    },
    {
      ja: ['最後にこれを見た人の名前も、書いてあるの。', '……{name}さん。あなただよ。'],
      zh: ['最后看到这份启事的人，名字也写在上面。', '……{name}，是你呢。'],
      en: ['It also says who saw this notice last.', "...{name}. That's you."],
    },
  ],
  ending: [
    {
      ja: ['……来てくれた。', 'ここまで来るの、ずっと待ってたの。'],
      zh: ['……你来了。', '我一直在等你走到这里。'],
      en: ['...You came.', 'I have been waiting for you to get here.'],
    },
    {
      ja: ['この下には、もうなにもないよ。', '……ここまで来た人の数は、数えてあるの。'],
      zh: ['这下面，已经什么都没有了。', '……走到这里的人，我都数过。'],
      en: ['There is nothing below this.', '...I have counted everyone who came this far.'],
    },
    {
      ja: ['ゆっくり考えていいよ。', '……わたし、どこにも行けないから。'],
      zh: ['慢慢想，不着急。', '……反正，我哪里也去不了。'],
      en: ['Take your time.', "...I can't go anywhere, after all."],
    },
    {
      ja: ['{name}さんは、ほんとうのことを言ってくれるよね。', '……嘘は、わかるよ。'],
      zh: ['{name}，你会对我说实话的，对吧？', '……你说谎的话，我听得出来。'],
      en: ['{name}, you will tell me the truth, right?', '...I can tell when you lie.'],
    },
  ],
  riddles: [
    {
      ja: ['答えは、ぜんぶ、あなたが見てきたところにあるの。', '……さがしてきて。待ってるから。'],
      zh: ['答案，全都在你看过的地方。', '……去找吧。我等你。'],
      en: ['Every answer is somewhere you have already looked.', '...Go and find them. I will wait.'],
    },
    {
      ja: ['そのまま教えることは、できないの。', '……言おうとすると、消されちゃうから。'],
      zh: ['我没办法直接告诉你。', '……一说出口，就会被涂掉。'],
      en: ["I can't just tell you.", '...If I try to say it, it gets erased.'],
    },
    {
      ja: ['わかったら、いちばん上に来て、呼んで。', '……ぜったいに、来てね。'],
      zh: ['找到了，就到首页来叫我。', '……一定要来哦。'],
      en: ['When you know, come to the top and call me.', '...Promise you will come.'],
    },
    {
      ja: ['{name}さんなら、見つけられるよ。', '……見つけるまで、ここは閉じないから。'],
      zh: ['{name}，你一定能找到的。', '……没找到之前，这里不会关门。'],
      en: ['You can find them, {name}.', '...This place will not close until you do.'],
    },
  ],
};
