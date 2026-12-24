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
      ja: ['ここは、このサイトを作った人のこと。', 'ゆっくり見ていって。ここには[あなたしかいない|まだだれかいる]から。'],
      zh: ['这里写的是做这个网站的人。', '慢慢看吧。[这里只有你|后面还有人]。'],
      en: ['This is about the person who made this site.', 'Take your time. [You are alone here|Someone is behind you].'],
    },
    {
      ja: ['このページ、書いてる途中で、██が——', '……なんでもない。よく書けてるでしょ。'],
      zh: ['这一页写到一半的时候，██——', '……没什么。写得很好吧。'],
      en: ['Halfway through writing this page, ███...', '...Never mind. It is well written, right?'],
    },
    {
      ja: ['名前と、学校と、卒業の時期。……まだ、ぜんぶある。', 'ほかのところも、[なんともない|もう、ない]よ。'],
      zh: ['姓名、学校、毕业时间。……都还在。', '别的地方，[也都好好的|早就没有了]。'],
      en: ['The name, the school, the graduation date. ...All still here.', 'The rest is [perfectly fine|already gone].'],
    },
    {
      ja: ['下に、カードが四枚あるでしょ。', '一枚目は、開いてみて。', '……それで、なんて書いてあったか、教えて。'],
      zh: ['下面有四张卡片。', '第一张，你点开看看。', '……然后告诉我，上面写了什么。'],
      en: ['There are four cards below.', 'Open the first one.', '...Then tell me what it says.'],
    },
    {
      ja: ['いま、あなたの……', 'うしろ、見ないで=>なんでもない。続き、読んでて。'],
      zh: ['你刚才……', '别回头=>没什么。继续看吧。'],
      en: ['Just now, you...', "Don't look back=>Never mind. Keep reading."],
    },
    {
      ja: ['{name}さんは、この人のこと、知ってる？', '……知らなくてもいいよ。読めば、[わかるから|忘れられなくなるから]。'],
      zh: ['{name}，你认识这个人吗？', '……不认识也没关系。看完[就认识了|就忘不掉了]。'],
      en: ['{name}, do you know this person?', "...It's fine if you don't. Read this and [you will know|you will never forget]."],
    },
  ],
  works: [
    {
      ja: ['企画書のある作品は、ぜんぶ残ってる。', '……ほかのは、まだ公開してないだけ。[中は空っぽ|中にいるよ]。'],
      zh: ['有企划书的作品，都还留着。', '……其他的，只是还没公开而已。[里面是空的|里面有人]。'],
      en: ['The works with proposals are all still here.', "...The others just aren't public yet. [They are empty|Someone is inside]."],
    },
    {
      ja: ['ここのゲーム、こっそり遊んだことがあるの。', '……██には、一回も勝てなかった。'],
      zh: ['这里的游戏，我偷偷玩过。', '……一次都没赢过██。'],
      en: ['I played these games in secret.', "...I never once beat ███."],
    },
    {
      ja: ['カードを開くと、企画書が読めるよ。', 'めくるときは、そっとね。……起きちゃうから。'],
      zh: ['点开卡片，能看到企划书。', '翻页的时候轻一点。……会吵醒别人的。'],
      en: ['Open a card and you can read the proposal.', "Turn the pages quietly. ...You'll wake someone."],
    },
    {
      ja: ['最後のふたつも、名前はちゃんと書いてあるよ。', '……あなたにも、[そう見えてるよね|見えてないんだ]？'],
      zh: ['最后那两个，名字都好好地写着。', '……你看到的，[也是这样吧|不是这样吧]？'],
      en: ['The names of the last two are written there, clear as day.', '...That is [what you see, too|not what you see], right?'],
    },
    {
      ja: ['作品がいくつあるか、数えてみて。', '……あとで、もう一回、数えてみて。', '何回数えても、同じだから。'],
      zh: ['你数一数，这里有几个作品。', '……等一下，再数一次。', '不管数几次，都一样的。'],
      en: ['Count how many works there are.', '...Then count them again later.', 'It is always the same number.'],
    },
    {
      ja: ['{name}さんなら、どれから見る？', '……わたしは、一つ目が好き。音がするから。'],
      zh: ['{name}，你会先看哪一个？', '……我喜欢第一个。里面有声音。'],
      en: ['Which one will you open first, {name}?', '...I like the first one. I can hear something inside.'],
    },
  ],
  analysis: [
    {
      ja: ['上のほうは、ぜんぶ読めるよ。', '下のほうは、……[まだ公開してないだけ|見せちゃいけないの]。'],
      zh: ['上面的可以看全文。', '下面的，……[只是还没公开|不能让你看见]。'],
      en: ['You can read everything at the top.', 'The ones below ...[are just not public yet|must not be seen].'],
    },
    {
      ja: ['この一覧、黒いところなんて、どこにもないよ。', '……ないよ。'],
      zh: ['这一排，没有哪里是黑的。', '……没有。'],
      en: ['There is nothing black anywhere in this list.', '...There is not.'],
    },
    {
      ja: ['これ、ぜんぶ、遊んだあとに書いたの。', '朝まで書いてた日もあった。……ずっと、明かりがついてた。'],
      zh: ['这些，都是玩过之后写的。', '有时候会写到天亮。……灯一直亮着。'],
      en: ['These were all written after playing.', 'Some nights went on until morning. ...The light never went out.'],
    },
    {
      ja: ['この中に、遊んだことのあるゲーム、ある？', '……じゃあ、最後にだれが██か、知ってるよね。'],
      zh: ['这里面有你玩过的游戏吗？', '……那你应该知道，最后谁██了。'],
      en: ['Have you played any of these?', '...Then you must know who ██ in the end.'],
    },
    {
      ja: ['おなじところ、ずっと見てるね。', 'そこにいるのは=>そこには、なにもないよ。'],
      zh: ['你在同一个地方，看了很久。', '那里有=>那里什么都没有。'],
      en: ['You have been looking at the same spot for a while.', 'That one is=>There is nothing there.'],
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
      ja: ['わたしも、██に手紙を出したことがあるの。', '……まだ、[返事|あの人]を待ってる。'],
      zh: ['我也给██寄过信。', '……现在还在等[回信|那个人回来]。'],
      en: ['I sent a letter to ███ once, too.', '...I am still waiting for [the reply|that person].'],
    },
    {
      ja: ['{name}さんは、手紙、書いてくれる？', '……むこうの人、きっと喜ぶよ。'],
      zh: ['{name}，你会写信来吗？', '……那边的人，会很高兴的。'],
      en: ['Will you write, {name}?', '...The person over there would be glad.'],
    },
  ],
  poster: [
    {
      ja: ['ここは、ふつうの自己紹介だよ。', '……どうして、そんな顔してるの？'],
      zh: ['这一页是自我介绍。', '……你怎么这个表情？'],
      en: ['This is just a normal profile page.', '...Why are you making that face?'],
    },
    {
      ja: ['この写真、██が撮ってくれたの。', '……ずっと、[笑ってる|あなたを見てる]よね。'],
      zh: ['这张照片，是██拍的。', '……那个人一直[在笑|在看你]。'],
      en: ['This photo was taken by ███.', '...That person keeps [smiling|staring at you].'],
    },
    {
      ja: ['尋ね人？', '……そんなの、どこにもないよ。ここにあるのは、学校と、好きなもののこと。'],
      zh: ['寻人启事？', '……没有那种东西啊。这里写的是学校和兴趣。'],
      en: ['A missing person?', '...There is no such thing here. Only a school and some hobbies.'],
    },
    {
      ja: ['{name}さん、いま、声に出して読んだ？', '……あなたの名前なんて、書いてないよ。[ほんとうに|ここにある]。'],
      zh: ['{name}，你刚才念出声了吗？', '……这里没写你的名字。[真的|写了]。'],
      en: ['{name}, did you just read that out loud?', '...Your name is not on this page. [Really|It is].'],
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
