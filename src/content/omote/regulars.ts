import type { Locale } from '../interface-copy';
import type { VisitorField } from '../../lib/omote-visitor';
import type { Checkpoint, VisitorAnswer } from '../../lib/omote';

/**
 * 何度も見に来る人への、うさぎの台詞。同じ人に同じことを言わないよう、どれも並んだ順に使い、ひと回りしたら最初へ戻る。
 * 初めて会う人への話は talk.ts と visitor.ts。台詞の中の印は lib/broken-line.ts。
 */
interface RegularLines {
  /** 前に尋ねたが、答えを聞く前にいなくなった人へ */
  unheard: Record<VisitorField, string[]>;
  /** 前に「言わない」と答えた人へ。今日なら教えてくれるか、尋ねる */
  today: Record<VisitorField, string[]>;
  /** また「言わない」と答えられた */
  declined: string[];
  /** 前は言ってくれなかった人が、教えてくれた */
  finally: Record<VisitorField, (value: string) => string>;
  /** 悪夢が終わって、元どおりになった人への、最初のひとこと。何も覚えていない */
  again: (name: string) => string;
  /** 名前を探すのをやめて、はじめからにした人へ。このあと、初めて会ったときと同じ話をする */
  restart: string[];
  /** 名乗っていない人への、最初のひとこと */
  hello: string[];
  /** 本人だと確かめたことのある人へ。もう「〜だよね？」とは尋ねない */
  greet: ((name: string) => string)[];
  from: ((from: string) => string)[];
  /** 何回目か。time は、いまの時刻に触れる一文 */
  count: ((visits: number, time: string) => string)[];
  /** 何をしに来たかの答えを覚えている */
  recall: Record<VisitorAnswer, string[]>;
  closing: string[];
  /** 同じタブで読み込み直した人へ */
  blinked: string[][];
  /** 前に見た所を覚えている */
  resume: ((name: string) => string)[];
  resumeEnding: string[];
  resumeAnswered: string[];
}

export const REGULARS: Record<Locale, RegularLines> = {
  ja: {
    unheard: {
      name: ['名前、聞いたのに、返事の前にいなくなっちゃったよね。……いま、聞いてもいい？', 'まだ、なんて呼べばいいか、わからないの。……一文字だけでも、いいよ。', 'また、名前の前でいなくなった。……[待ってるね|そこで、なにがあったの]。お名前は？'],
      from: ['どこから来たのか、まだ聞けてなかったよね。……会社？　それとも、学校？', 'そっちは、どんなところ？　……会社や学校の名前でも、いいよ。', 'どこから来たの？　……答えがなかったら、ずっとここにいた人だと思うことにする。'],
    },
    today: {
      name: [
        '今日は、名前を教えてくれる気になった？',
        'この前は、言いたくないって言ってたね。……今日も、まだだめ？',
        '名前がないと、呼び止められないの。……今日なら、いい？',
        'あなたの名前、当ててみようとしたの。……[ぜんぶ、はずれ|ひとつ、返事があった]。答え、教えてくれる？',
        '今日も聞くだけ、聞いてみるね。……お名前は？',
      ],
      from: [
        '今日は、どこから来たか、教えてくれる？',
        'この前、どこから来たか、言わなかったよね。……今日なら、いい？',
        'あなたが帰っていくほう、いつも見えないの。……どこの人なのか、聞いてもいい？',
        '窓の外、なにが見える？　……会社？　学校？　それだけでも、いいよ。',
      ],
    },
    declined: ['そっか。……また、今度聞くね。', 'うん。……聞くのは、わたしの勝手だから。', '……わかった。じゃあ、今日も「あなた」って呼ぶね。', '言わなくていいよ。……[急がないから|もう、聞こえちゃったから]。'],
    finally: { name: name => `${name}さん。……やっと、教えてくれた。`, from: from => `${from}。……そっか、そこから来てたんだ。` },
    again: name => (name ? `……${name}さん。また、来てくれたんだ。` : '……また、来てくれたんだ。'),
    restart: ['……もう、探さないの？', 'いいよ。じゃあ、はじめから、やり直そう。', '今度は、[あなたのこと、知らないふりをするね|もっと、うまくやるね]。'],
    hello: ['……また来てくれた。', 'あ、あなただ。……足音で、わかったよ。', '……██が、今日あなたが来るって言ってた。', 'ちょうどよかった。……[静かだったの|いま、だれかがそこに座ってた]。'],
    greet: [
      name => `${name}さん、来てくれたんだ。`,
      name => `……${name}さん。いま、あなたの名前を書く練習をしてたの。`,
      name => `${name}さんだ。……入ってくるときの感じ、この前とおんなじ。`,
      name => `${name}さん、だね。……[待ってたよ|さっきも、その名前の人が来たよ]。`,
    ],
    from: [
      from => `${from}の人だよね。……忘れてないよ。`,
      from => `${from}のほうは、今日はどんな感じ？　……行ったことがないから、気になるの。`,
      from => `${from}からここまで、遠い？　……いつも、すぐ着くよね。`,
    ],
    count: [
      (visits, time) => `${visits} 回目だね。ちゃんと数えてるよ。${time}`,
      (visits, time) => `これで ${visits} 回目。……こんなに来る人、あんまりいないの。${time}`,
      (visits, time) => `${time}……${visits} 回目。前に帰ってから、[ずっと、静かだったよ|ずっと、明かりをつけてた]。`,
      (visits, time) => `${visits} 回目。……数えるの、くせになっちゃった。${time}`,
    ],
    recall: {
      work: ['この前は、作品を見に来たって言ってたね。……見られた？', '今日も、作品を見に来たんだよね。……ゆっくりで、いいよ。', '作品は、ぜんぶ前と同じ所にあるよ。……[見張ってたから|動かないように、おさえてたから]。'],
      lost: ['この前は、迷子だって言ってたね。……今日も？', '何度も来てるなら、もう迷子じゃないよね。……それとも、出られないの？', '迷子だって言ってた人、道は見つかった？　……わたしは、まだ。'],
      who: ['この前、わたしがだれか聞いてくれたね。……答え、まだ見つからないの。', 'わたしがだれか、って話。……わたし、██だったみたい。', 'わたしのこと、ほかの子にも聞いてみたの。……[だれも知らないって|みんな、だまっちゃった]。'],
    },
    closing: ['今日は、いちばん下まで見ていってね。', '今日も、いそがなくていいよ。……いちばん下は、逃げないから。', '下への道は、もう覚えたよね。……いってらっしゃい。', '見終わるまで、帰らないでね。……[なんでもない|ドア、もう閉めちゃった]。'],
    blinked: [
      ['……いま、いっしゅん、なにも見えなくなった。', 'まだいる。……よかった。'],
      ['また、暗くなった。……あなたが押したの？', '……まあ、いいや。続き、話そう。'],
      ['開き直したら、わたしが忘れると思った？', '……むだだよ。[覚えてるもの|ぜんぶ、数えてるもの]。'],
      ['……何度開いても、ここにいるよ。', '[なにも変わってないよ|ひとつだけ、変えておいたよ]。'],
    ],
    resume: [
      name => `「${name}」まで見てくれたんだよね。……覚えてるよ。`,
      name => `この前は「${name}」までだったね。……続き、そのままにしてあるよ。`,
      name => `「${name}」に、しおりをはさんでおいたの。……[落ちてない|だれかが、動かした]かな。`,
    ],
    resumeEnding: ['いちばん下まで行ったのに、答えてくれなかったよね。……こんどは、教えてくれる？', 'いちばん下の質問、この前のまま残ってるよ。……今日は、どうする？', 'あの質問に、答えないで帰る人は多いの。……[また来るけど|帰れたかは、知らない]。'],
    resumeAnswered: ['最後まで見て、答えてくれたよね。……今日も、同じ答え？', 'この前の答え、ちゃんと取ってあるよ。……変えたくなったら、下でね。', '最後まで見たのに、また来たんだ。……[うれしいよ|なにか、忘れもの？]。'],
  },
  zh: {
    unheard: {
      name: ['我问过你的名字，可是还没听到，你就不见了。……现在可以说吗？', '我还是不知道该怎么叫你。……只说一个字也可以。', '一问到名字，你又不见了。……[我等你说|那边发生什么了吗]。你叫什么？'],
      from: ['你从哪里来，我还没听你说呢。……是公司，还是学校？', '你那边是什么样的地方？……公司或者学校的名字也行。', '你是从哪里来的？……不说的话，我就当你一直都在这里。'],
    },
    today: {
      name: [
        '今天，愿意告诉我你的名字了吗？',
        '上次你说不想说名字。……今天呢，还是不行吗？',
        '不知道名字，我就没办法叫住你。……今天可以告诉我吗？',
        '我猜过你叫什么。……[一个都没猜对|有一个，有人答应了]。能告诉我答案吗？',
        '今天我也只是问问。……你叫什么名字？',
      ],
      from: [
        '今天，愿意告诉我你是从哪里来的吗？',
        '上次你没说自己从哪里来。……今天可以说了吗？',
        '你每次离开的方向，我都看不见。……可以问问你是哪里的人吗？',
        '你窗外能看见什么？……是公司，还是学校？只说这个也行。',
      ],
    },
    declined: ['这样啊。……那我下次再问。', '嗯。……反正是我自己想问的。', '……知道了。那今天，我还是叫你「你」吧。', '不说也没关系。……[不着急|我已经听见了]。'],
    finally: { name: name => `${name}。……你终于肯告诉我了。`, from: from => `${from}。……原来你是从那里来的啊。` },
    again: name => (name ? `……${name}，你又来了。` : '……你又来了。'),
    restart: ['……不找了吗？', '好吧。那我们重新认识一次。', '这一次，我会[假装不记得你|装得更像一点]。'],
    hello: ['……你又来了。', '啊，是你。……听脚步声就知道了。', '……██说过，你今天会来。', '你来得正好。……[刚才这里很安静|刚才有人坐在你的位置上]。'],
    greet: [
      name => `${name}，你来了啊。`,
      name => `……${name}。我刚才正在练习写你的名字。`,
      name => `是${name}啊。……你进来时的感觉，和上次一样。`,
      name => `${name}，对吧。……[我在等你|刚才也来过一个叫这个名字的人]。`,
    ],
    from: [
      from => `你是${from}的人，对吧。……我没有忘记。`,
      from => `${from}那边，今天怎么样？……我没去过，所以有点好奇。`,
      from => `从${from}到这里，远吗？……你每次都来得很快。`,
    ],
    count: [
      (visits, time) => `这是第 ${visits} 次。我都有好好数着。${time}`,
      (visits, time) => `已经是第 ${visits} 次了。……来过这么多次的人，不多。${time}`,
      (visits, time) => `${time}……第 ${visits} 次了。你上次走了以后，[这里一直很安静|灯一直给你开着]。`,
      (visits, time) => `第 ${visits} 次。……数你来了几次，已经成习惯了。${time}`,
    ],
    recall: {
      work: ['上次你说，是来看作品的。……看到了吗？', '今天也是来看作品的吧。……慢慢看就好。', '作品都还在原来的地方。……[我帮你看着呢|我一直按着，不让它们动]。'],
      lost: ['上次你说迷路了。……今天也是吗？', '来了这么多次，应该不算迷路了吧。……还是说，你出不去？', '你说过自己迷路了，后来找到路了吗？……我还没有。'],
      who: ['上次你问过我是谁。……答案，还没有找到。', '你问我是谁的那件事。……我以前，好像是██。', '我是谁，我也问过别的孩子。……[都说不知道|大家都不说话了]。'],
    },
    closing: ['今天，请一直看到最下面吧。', '今天也不用急。……最下面不会跑掉的。', '往下走的路，你已经记住了吧。……去吧。', '看完之前，先别走哦。……[没什么|门，我已经关上了]。'],
    blinked: [
      ['……刚才，有一瞬间什么都看不见了。', '你还在。……太好了。'],
      ['又黑了一下。……是你按的吗？', '……算了。我们接着说吧。'],
      ['你以为重新打开，我就会忘记吗？', '……没用的。[我都记得|我都数着呢]。'],
      ['……不管你打开几次，我都在这里。', '[什么都没变|有一个地方，我改过了]。'],
    ],
    resume: [
      name => `你看到「${name}」了，对吧。……我记着呢。`,
      name => `上次你看到了「${name}」。……后面的，我都没动过。`,
      name => `我在「${name}」那里夹了书签。……应该[还在|被人动过了]吧。`,
    ],
    resumeEnding: ['你明明走到了最下面，却没有回答我。……这次，能告诉我吗？', '最下面的那个问题，还停在上次的地方。……今天要怎么办？', '不回答就走的人，其实很多。……[后来都又来了|走没走成，我就不知道了]。'],
    resumeAnswered: ['你看到了最后，也回答了我。……今天的答案，还一样吗？', '你上次的回答，我好好留着呢。……想改的话，就在下面。', '都看到最后了，你还是又来了。……[我很高兴|是忘了什么东西吗]。'],
  },
  en: {
    unheard: {
      name: ['I asked your name, but you were gone before I heard it. ...Can you tell me now?', "I still don't know what to call you. ...Even one letter is fine.", 'You vanished again, right at your name. ...[I can wait|What happened over there?]. What is it?'],
      from: ["I never got to hear where you came from. ...A company? Or a school?", 'What is it like where you are? ...The name of a company or school is fine, too.', "Where did you come from? ...If you don't say, I'll decide you were always here."],
    },
    today: {
      name: [
        'Will you tell me your name today?',
        "Last time you said you'd rather not say your name. ...Still no, today?",
        "Without a name, I can't call out to stop you. ...Would today be all right?",
        "I tried to guess your name. ...[All wrong|One of them got an answer]. Will you tell me?",
        "I'll just ask again today. ...What is your name?",
      ],
      from: [
        'Will you tell me where you come from today?',
        "Last time you didn't say where you came from. ...Is today all right?",
        'I can never see which way you go when you leave. ...May I ask where you are from?',
        "What can you see from your window? ...A company? A school? That's enough for me.",
      ],
    },
    declined: ["I see. ...I'll ask again next time.", "All right. ...I only ask because I want to.", "...Okay. Then I'll just call you \"you\" today, too.", "You don't have to say it. ...[There's no hurry|I already heard it]."],
    finally: { name: name => `${name}. ...You finally told me.`, from: from => `${from}. ...So that is where you come from.` },
    again: name => (name ? `...${name}. You came again.` : '...You came again.'),
    restart: ['...You are not looking anymore?', 'All right. Then let us meet again from the start.', 'This time, I will [pretend not to remember you|pretend a little better].'],
    hello: ['...You came back.', "Oh, it's you. ...I knew by the footsteps.", '...███ said you would come today.', 'Good timing. ...[It was quiet here|Someone was just sitting in your place].'],
    greet: [
      name => `${name}, you came.`,
      name => `...${name}. I was just practicing how to write your name.`,
      name => `It's ${name}. ...You came in just like last time.`,
      name => `${name}, right. ...[I was waiting|Someone else with that name was just here].`,
    ],
    from: [
      from => `You are from ${from}, right? ...I did not forget.`,
      from => `How are things at ${from} today? ...I've never been, so I wonder.`,
      from => `Is it far from ${from} to here? ...You always arrive so quickly.`,
    ],
    count: [
      (visits, time) => `Visit number ${visits}. I have been counting. ${time}`,
      (visits, time) => `This makes ${visits} visits. ...Not many people come this often. ${time}`,
      (visits, time) => `${time} ...Visit ${visits}. Since you left, [it has been quiet|I kept the light on].`,
      (visits, time) => `Visit ${visits}. ...Counting you has become a habit. ${time}`,
    ],
    recall: {
      work: ['Last time you said you came to see the works. ...Did you?', 'You came for the works again today, right? ...Take your time.', 'The works are all where they were. ...[I kept watch|I held them down so they would not move].'],
      lost: ['Last time you said you were lost. ...Today as well?', "If you've come this many times, you aren't lost anymore. ...Or can't you get out?", 'You said you were lost. Did you find the way? ...I still have not.'],
      who: ['Last time you asked who I am. ...I still have no answer.', 'About who I am. ...It seems I used to be ███.', 'I asked the others who I am, too. ...[Nobody knows|They all went quiet].'],
    },
    closing: ['Please go all the way to the bottom today.', "No hurry today, either. ...The bottom isn't going anywhere.", 'You know the way down by now. ...Go on.', "Don't leave until you've seen it all. ...[Never mind|I already closed the door]."],
    blinked: [
      ['...Just now, everything went dark for a moment.', "You're still here. ...Good."],
      ['It went dark again. ...Was that you?', "...Never mind. Let's go on."],
      ['Did you think I would forget if you opened this again?', "...It won't work. [I remember|I'm counting every time]."],
      ['...However many times you open it, I am here.', '[Nothing has changed|I changed one thing].'],
    ],
    resume: [
      name => `You got as far as "${name}", didn't you? ...I remember.`,
      name => `Last time you stopped at "${name}". ...I left the rest as it was.`,
      name => `I put a bookmark at "${name}". ...It should [still be there|have been moved].`,
    ],
    resumeEnding: ['You reached the very bottom, but you never answered me. ...Will you tell me this time?', 'The question at the very bottom is still where you left it. ...What will you do today?', 'Many people leave without answering it. ...[They come back|I do not know if they got out].'],
    resumeAnswered: ['You stayed until the end, and you answered me. ...Is it the same answer today?', "I kept your last answer safe. ...If you want to change it, it's down there.", 'You saw it all, and still you came back. ...[I am glad|Did you forget something?].'],
  },
};

/** count 番目（0〜）の台詞。使い切ったら、最初へ戻る */
export const inTurn = <T,>(lines: readonly T[], count: number) => lines[Math.max(0, count) % lines.length];

/** 前に見た所を持ち出すひとこと。turn は、何度目に持ち出すか（0〜） */
export function resumeLine(locale: Locale, mark: Checkpoint, names: Record<string, string>, turn: number) {
  const lines = REGULARS[locale];
  if (mark === 'answered') return inTurn(lines.resumeAnswered, turn);
  return mark === 'ending' ? inTurn(lines.resumeEnding, turn) : inTurn(lines.resume, turn)(names[mark]);
}
