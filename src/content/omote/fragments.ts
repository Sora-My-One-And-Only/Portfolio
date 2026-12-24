import type { Locale } from '../interface-copy';

/** 隠れた文字 1 つ分の手がかり */
interface Fragment {
  /** どこにあるか。名前を間違えるまでは、これだけを話す */
  place: string;
  /** 見つけ方。一度間違えた人にだけ、場所のあとに続けて話す */
  how: string[];
}

/**
 * 「知りたい」と答えた人に、表紙のうさぎが繰り返し話す、とりとめのない世間話。【】の中は、話している途中で色が変わる。
 * ふつうにおしゃべりしているだけに聞こえて、よく考えると手がかりになっている、という話し方にする（「ひとつめは」のような、なぞなぞの口調にしない）。
 * pieces は lib/omote.ts の SIGNS と同じ順。はじめは場所だけを、それも何をする所かで言い、呼び間違えると、そこで見たことも話す
 * （ふるえる目 → 暗くなると出るもの → じっとしていられない文字 → 何度も送ろうとすると書かれるもの）。考えて見つけてもらうため、
 * ページの名前も、探すものが文字であることも言わず、どうすれば暗くなるのかは、うさぎの愚痴の中だけに混ぜる。
 */
const FRAGMENTS: Record<Locale, {
  pieces: Fragment[];
  /** 話した順に、ひとつも抜かさないこと、名前がわかったらここで呼ぶこと。うさぎは表紙から離れられないので、自分で見に行くとは言わせない */
  outro: string[];
  /**
   * 最後の一言。間違える前は、間違えてもよいと言いかけて、途中で切れる。
   * spills は、その続きの黒塗りの下に見える、うさぎではないものの言葉（before のすぐ後ろにつながる、ごく短い言葉。出し方は lib/spill.ts）。1 周ごとに次へ替わる
   */
  close: { before: string; after: string; spills: string[] };
}> = {
  ja: {
    pieces: [
      {
        place: 'ねえ。話してるあいだ、【あなた、ずっとわたしの顔を見てるね】。……ううん、いいの。そのままで。',
        how: [
          'この目？　前に取れちゃって、縫ってもらったの。もう、いたくないよ。',
          'ただ、片方だけね、【ふるえると、勝手にひらいちゃう】の。……見えちゃったら、ごめんね。',
        ],
      },
      {
        place: 'はじめて会った人には、なにを聞く？　【名前とか、好きなものとか、どんな人なのかとか】。……ここにも書いてあるよ。【中まで入らないと、読めないけど】。',
        how: [
          'あ、その中にね、わたしの写真も貼ってあるの。「さがしています」って。……へんだよね。ここにいるのに。',
          '写真のそばには、まるい子たちが住んでるの。はずかしがりで、【明るいと、出てきてくれない】。',
          'そういえば、あそこの明かり、調子がわるいの。【だれかが長くいると、すぐ切れちゃう】。……わたしじゃないよ？',
        ],
      },
      {
        place: 'ゲームは、好き？　ここの人は、遊びおわると、【考えたことを長々と書いて、一列ずつ並べておく】の。きちんとしてるよね。',
        how: [
          'でも、ずっと並んでるのって、つかれるでしょ。【同じ顔のふたりが、すぐ、うしろを向いたり、逆立ちしたり】するの。どの列でも。',
          '暗くなると、もっとふざけるの。注意しても、聞いてくれない。……ほかの子は、いい子なのに。',
        ],
      },
      {
        place: 'わたしだって、たまには、【外の人とおしゃべりしたくなる】よ。道のいちばん先に、それができる所があるの。……わたしは、行けないんだけど。',
        how: [
          '前にね、そこで【なんども、なんども、言葉を送ろうとしてた】人がいたの。返事、来なかったみたい。',
          'もう、まっ暗だったのに。……かわいそうだったから、【わたしが、代わりに書いてあげた】。',
        ],
      },
    ],
    outro: [
      'わたし、どこにも行けないから。いま話したことを、毎日、順番に数えてるの。ひとつでも抜けると、【自分の名前が、わからなくなっちゃう】。',
      'あなたは、歩けるでしょ。かわりに、見てきてくれる？　……わたしの名前がわかったら、ここで呼んでね。待ってるから。',
    ],
    close: {
      before: 'まちがえても、いいよ。……こわがらないで。………わた',
      after: 'よくわからなかった？　いいの、いいの。ただの、おしゃべりだから。……何回でも、話すから。',
      spills: ['しじゃないよ。', 'しから、見えるよ。', 'しは、出られない。'],
    },
  },
  zh: {
    pieces: [
      {
        place: '对了，【你跟我说话的时候，一直看着我的脸】呢。……没事，不用移开。',
        how: [
          '你说这个眼睛？以前掉过，后来缝上了。早就不疼了。',
          '就是有一边啊，【一发抖，就会自己睁开】。……要是吓到你了，对不起哦。',
        ],
      },
      {
        place: '刚认识一个人的时候，你会先问什么？【叫什么名字、喜欢什么、是个什么样的人】。……这里也有人写好了。不过【要走进里面才看得到】。',
        how: [
          '啊，里面还贴着我的照片，写着“请帮忙找一找”。……很奇怪吧，我明明就在这里。',
          '照片旁边住着几个圆圆的小家伙。它们怕生，【亮着的时候，不肯出来】。',
          '说起来，那里的灯不太好。【有人待久了，它就会坏】。……不是我弄的哦。',
        ],
      },
      {
        place: '你喜欢玩游戏吗？这里的人玩完一个，就会【把想到的写成长长的一篇，再一排一排摆整齐】。很认真吧。',
        how: [
          '不过一直站着排队，谁都会累的。【长得一样的那两个，动不动就背过身去，或者倒立】。每一排都这样。',
          '天黑以后闹得更厉害，我说了也不听。……别的都挺乖的。',
        ],
      },
      {
        place: '我偶尔也会【想跟外面的人聊聊天】。路的尽头，有个地方可以聊。……可惜，我去不了。',
        how: [
          '以前有个人，在那里【一遍一遍地想把话寄出去】。好像一直没有等到回信。',
          '那时候天都黑了。……我看那个人可怜，就【替他写了】。',
        ],
      },
    ],
    outro: [
      '我哪里也去不了，就每天在心里，把刚才说的按顺序数一遍。少数一个，就会【想不起自己叫什么】。',
      '你能到处走，替我去看看吧。……知道我叫什么了，就回来叫我。我等你。',
    ],
    close: {
      before: '叫错了也没关系。……别害怕。………我',
      after: '没听明白？没关系，只是随便聊聊。……我可以再说一遍，说多少遍都行。',
      spills: ['不是兔子。', '看得见你。', '出不去了。'],
    },
  },
  en: {
    pieces: [
      {
        place: 'You know, 【you keep looking at my face while we talk】. ...No, it’s fine. Don’t look away.',
        how: [
          'This eye? It came off once, and someone sewed it back on. It doesn’t hurt anymore.',
          'It’s just that one of them 【opens by itself when it shakes】. ...Sorry if it startles you.',
        ],
      },
      {
        place: 'What do you ask when you first meet someone? 【Their name, what they like, what kind of person they are】. ...Someone wrote all that down here, too. But 【you have to go inside to read it】.',
        how: [
          'Oh, my photo is up in there as well. It says, "Please help us find..." ...Isn’t that odd? I’m right here.',
          'Some little round ones live next to the photo. They’re shy. 【They won’t come out while it’s bright】.',
          'Come to think of it, the lamp in there is old. 【It breaks when someone stays too long】. ...It wasn’t me.',
        ],
      },
      {
        place: 'Do you like games? When people here finish one, they 【write down everything they thought, and line it all up in rows】. So tidy.',
        how: [
          'But anyone would get tired of standing in line. 【The two with the same face keep turning their backs, or doing handstands】. In every row.',
          'They get worse after dark. I tell them to stop, and they won’t listen. ...The others behave.',
        ],
      },
      {
        place: 'Sometimes I 【want to chat with someone outside】, too. There’s a place for that, where the path ends. ...I can’t go there, though.',
        how: [
          'There was someone there once who 【kept trying to send their words, again and again】. I don’t think anyone ever wrote back.',
          'It was dark by then. ...I felt sorry for them, so 【I wrote it for them】.',
        ],
      },
    ],
    outro: [
      'I can’t go anywhere. So every day I count the things I just told you, in order. If I miss one, 【I forget what I’m called】.',
      'You can walk around, can’t you? Go and see them for me. ...When you know my name, come back and call me. I’ll wait.',
    ],
    close: {
      before: 'It’s fine to get it wrong. ...Don’t be afraid. ......I',
      after: 'Didn’t follow? That’s all right. We’re only chatting. ...I can tell you again, as many times as you like.',
      spills: [' am not the rabbit.', ' can see you.', ' can’t get out.'],
    },
  },
};

/** 繰り返し話す手がかり。missed は、名前を一度でも呼び間違えたか */
export function fragmentsOf(locale: Locale, missed: boolean): string[] {
  const { pieces, outro, close } = FRAGMENTS[locale];
  return [...pieces.flatMap(({ place, how }) => (missed ? [place, ...how] : [place])), ...outro, missed ? close.after : close.before];
}

/** 最後の一言が切れたあとに、別のものが書く続き */
export const spillsOf = (locale: Locale) => FRAGMENTS[locale].close.spills;
