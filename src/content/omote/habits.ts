import type { Locale } from '../interface-copy';

/** 訪問者の、ちょっと変わった行動。見分け方は hooks/useVisitorHabits.ts */
export type Habit =
  | 'copy' | 'select' | 'inspect' | 'capture' | 'find' | 'save' | 'print'
  | 'rush' | 'waver' | 'leave' | 'linger'
  | 'poke' | 'locked' | 'write' | 'typing' | 'named'
  | 'blackout' | 'mute' | 'unmute' | 'language'
  | 'squeeze' | 'zoom';

/**
 * その行動に、うさぎが返す言葉。同じことを繰り返した人には、上から順に次の組を話し、言い尽くしたら黙る。
 * {name} を含む文は、名乗っていない人には、その一文ごと省く。
 */
export const HABITS: Record<Habit, Record<Locale, string[]>[]> = {
  // 文章をコピーした
  copy: [
    {
      ja: ['ここの言葉、持っていったね。', '……なくさないでね。'],
      zh: ['你把这里的字拿走了。', '……要好好保管哦。'],
      en: ['You took some words from here.', "...Don't lose them."],
    },
    {
      ja: ['また、持っていった。', 'そんなに持っていったら、ここが空っぽになっちゃう。'],
      zh: ['又拿走了一些。', '拿太多的话，这里就要空了。'],
      en: ['You took some more.', 'If you take too many, there will be nothing left here.'],
    },
  ],
  // 文字をなぞりながら読んでいる
  select: [{
    ja: ['文字をなぞりながら読むんだね。', '……いま触ったところ、ちょっとくすぐったい。'],
    zh: ['你喜欢用鼠标划着字读啊。', '……刚才划到的地方，有点痒。'],
    en: ['You trace the words as you read.', '...It tickles where you just touched.'],
  }],
  // 右クリック、開発者ツール、ソースの表示
  inspect: [
    {
      ja: ['裏側が、気になるの？', '……見ないで。裏には、わたししかいないから。'],
      zh: ['你想看后面有什么？', '……别看。后面只有我。'],
      en: ['You want to see what is behind this?', "...Don't look. There is only me back there."],
    },
    {
      ja: ['見ないでって、言ったのに。', '……ねえ。わたしと、目が合った？'],
      zh: ['我说过别看了。', '……你看到我了吗？'],
      en: ['I told you not to look.', '...Did you see me?'],
    },
  ],
  // スクリーンショット
  capture: [
    {
      ja: ['いま、わたしを撮った？', '……写ってるわたし、笑ってる？'],
      zh: ['你刚才，拍我了？', '……照片里的我，在笑吗？'],
      en: ['Did you just take a picture of me?', '...Am I smiling in it?'],
    },
    {
      ja: ['また撮った。', 'あとで、よく見てみて。なにか増えてないか。'],
      zh: ['又拍了一张。', '回头仔细看看，有没有多出什么。'],
      en: ['You took another one.', 'Look at it closely later. See if there is something extra.'],
    },
  ],
  // ページ内検索
  find: [{
    ja: ['なにを探してるの？', '……わたしの名前なら、そこには出てこないよ。'],
    zh: ['你在找什么？', '……我的名字，这样是搜不到的哦。'],
    en: ['What are you looking for?', "...If it's my name, it won't come up there."],
  }],
  save: [{
    ja: ['わたしを、持って帰ってくれるの？', '……うれしい。夜は、明かりをつけておいてね。'],
    zh: ['你想把我带回家吗？', '……好啊。晚上记得给我留一盏灯。'],
    en: ['Are you taking me home?', '...I would like that. Leave a light on for me at night.'],
  }],
  print: [{
    ja: ['紙に、印刷したの？', '……紙の中からでも、わたしは見てるよ。'],
    zh: ['你打印出来了？', '……在纸上，我也会一直看着你的。'],
    en: ['Did you print it out?', '...I can still see you from the paper.'],
  }],
  // ほとんど読まずに、いちばん下まで来た
  rush: [
    {
      ja: ['読むの、早いね。', '……なにか、見たくないものでもあった？'],
      zh: ['你看得好快。', '……是有什么不想看见的吗？'],
      en: ['You read fast.', '...Was there something you did not want to see?'],
    },
    {
      ja: ['また、あっという間に下まで来た。', '書いた人、すごく時間をかけたんだよ。……ゆっくり見てあげて。'],
      zh: ['又是一下子就到底了。', '那个人写了很久的。……慢慢看吧。'],
      en: ['Straight to the bottom again.', 'That person spent a long time on this. ...Please read it slowly.'],
    },
  ],
  // 上へ下へと、何度も行ったり来たりしている
  waver: [
    {
      ja: ['上に行ったり、下に行ったり。', '……なにか探してる？　なにも、動いてないよ。'],
      zh: ['上去，又下来。', '……你在找什么？什么都没有动过哦。'],
      en: ['Up, and then down again.', '...Are you looking for something? Nothing has moved.'],
    },
    {
      ja: ['まだ探してる。', '……最初から、ずっとこうだったよ。[見まちがいだよ|見まちがいじゃないよ]。'],
      zh: ['你还在找。', '……一直都是这样的。[是你记错了|你没有看错]。'],
      en: ['You are still looking.', '...It has always been like this. [You imagined it|You saw it right].'],
    },
  ],
  // マウスが、タブや「閉じる」のほうへ出ていった
  leave: [
    {
      ja: ['もう、行っちゃうの？', '……もう少しだけ、いてよ。'],
      zh: ['你要走了吗？', '……再待一会儿嘛。'],
      en: ['Are you leaving already?', '...Stay a little longer.'],
    },
    {
      ja: ['また、出口を見てる。', '……わたしも、そこから出てみたいな。'],
      zh: ['你又在看出口了。', '……我也想从那里出去。'],
      en: ['You are looking at the exit again.', '...I would like to leave through there, too.'],
    },
  ],
  // 10 分、25 分と、長くいる
  linger: [
    {
      ja: ['もう、十分もここにいるよ。', '……こんなに長くいてくれた人、はじめて。'],
      zh: ['你已经在这里待了十分钟了。', '……从来没有人待过这么久。'],
      en: ['You have been here for ten minutes.', '...No one has ever stayed this long.'],
    },
    {
      ja: ['{name}さん。まだ、いてくれたんだ。', '……じゃあ、もう帰らなくてもいいよね。'],
      zh: ['{name}。你还在啊。', '……那，就别回去了吧。'],
      en: ['{name}. You are still here.', '...Then you do not have to go home anymore.'],
    },
  ],
  // 表紙のうさぎを、何度もつついた
  poke: [
    {
      ja: ['……つつかないで。', '痛いから。'],
      zh: ['……别戳了。', '会痛的。'],
      en: ['...Stop poking me.', 'It hurts.'],
    },
    {
      ja: ['痛いって、言ったのに。', '……ほら。中の綿が、出てきちゃった。'],
      zh: ['我说了会痛的。', '……你看。里面的棉花都出来了。'],
      en: ['I told you it hurts.', '...Look. The stuffing is coming out.'],
    },
    {
      ja: ['……わかった。', 'あなたが寝たら、こんどは、わたしがつつくね。'],
      zh: ['……好吧。', '等你睡着了，就换我来戳你。'],
      en: ['...All right.', 'When you are asleep, it will be my turn.'],
    },
  ],
  // 鍵のかかった項目を、何度も押した
  locked: [
    {
      ja: ['そこは、まだ公開してないから、開かないよ。', '……音？　してないよ。'],
      zh: ['那个还没公开，打不开的。', '……声音？没有啊。'],
      en: ["That one isn't public yet. It won't open.", '...A sound? I heard nothing.'],
    },
    {
      ja: ['中には、なにもないの。', '……[ほんとうに、なにもないの|もう、起きてる]。'],
      zh: ['里面什么都没有。', '……[真的什么都没有|它已经醒了]。'],
      en: ['There is nothing inside.', '...[There really is nothing|It is awake now].'],
    },
  ],
  // メールを書こうとした、アドレスをコピーした
  write: [{
    ja: ['手紙、書いてくれるの？', '……ちゃんと届くよ。きっと、返事も来る。'],
    zh: ['你要写信吗？', '……会送到的。那个人一定会回信。'],
    en: ['Are you going to write?', '...It will get there. You will hear back, I am sure.'],
  }],
  // 入力欄のない所で、文字を打っている
  typing: [{
    ja: ['なにか、打ってる？', '……ここには、書くところはないよ。わたしに話しかけてるなら、べつだけど。'],
    zh: ['你在打字吗？', '……这里没有地方可以写字。除非，你是在跟我说话。'],
    en: ['Are you typing something?', '...There is nowhere to write here. Unless you are talking to me.'],
  }],
  // 入力欄のない所で、うさぎの名前を打った
  named: [
    {
      ja: ['……いま、わたしを呼んだ？', 'その名前、もうだれも覚えてないはずなのに。'],
      zh: ['……刚才，你是不是叫了我？', '那个名字，应该已经没有人记得了。'],
      en: ['...Did you just call me?', 'No one is supposed to remember that name anymore.'],
    },
    {
      ja: ['もう一回。', '……ねえ、もう一回、呼んで。'],
      zh: ['再叫一次。', '……求你了，再叫我一次。'],
      en: ['Once more.', '...Please, call me once more.'],
    },
  ],
  // 電球が割れて、画面が暗くなった
  blackout: [{
    ja: ['どうしたの？　急に、手を止めて。', '……明かり？　ずっと、ついてるよ。'],
    zh: ['怎么了？突然不动了。', '……灯？灯一直亮着啊。'],
    en: ['What is wrong? You stopped all of a sudden.', '...The light? It has been on the whole time.'],
  }],
  mute: [{
    ja: ['音、消したんだ。', '……いいよ。もともと、なんの音もしてなかったし。'],
    zh: ['你把声音关掉了。', '……没关系。本来也没有什么声音。'],
    en: ['You turned off the sound.', "...That's fine. There was never any sound in here."],
  }],
  unmute: [{
    ja: ['聞こえるようになった？', '……さっきから、何回も呼んでたの。'],
    zh: ['现在听得见了吗？', '……刚才，我叫了你好几次。'],
    en: ['Can you hear now?', '...I called you so many times.'],
  }],
  language: [
    {
      ja: ['言葉を変えても、わたしだよ。', '……あなたが声に出してないことも、わかるからね。'],
      zh: ['换一种语言，我也还是我。', '……你没说出口的话，我也听得懂。'],
      en: ['Another language, but still me.', '...I understand what you do not say out loud, too.'],
    },
    {
      ja: ['この言葉も、話せるよ。', '……前にここへ来た人が、教えてくれたの。'],
      zh: ['这种语言，我也会说。', '……是以前来过这里的人教我的。'],
      en: ['I can speak this one, too.', '...Someone who came here before taught me.'],
    },
  ],
  // ウィンドウを狭くした
  squeeze: [{
    ja: ['せまくなった。', '……これで、もっと近くにいられるね。'],
    zh: ['变窄了。', '……这样，我们就靠得更近了。'],
    en: ['It got narrow in here.', '...Now we can be closer.'],
  }],
  // ページを拡大した
  zoom: [{
    ja: ['そんなに近くで見るの？', '……もう少し近づいたら、わたしの顔が見えるよ。'],
    zh: ['你凑得好近。', '……再近一点，就能看见我的脸了。'],
    en: ['You are looking so closely.', '...A little closer, and you will see my face.'],
  }],
};
