import type { Locale } from '../interface-copy';
import type { VisitorField } from '../../lib/omote-visitor';
import type { Checkpoint, VisitorAnswer } from '../../lib/omote';

/**
 * 何度も見に来る人への、うさぎの台詞。同じ人に同じことを言わないよう、どれも並んだ順に使い、ひと回りしたら最初へ戻る。
 * 初めて会う人への話は talk.ts と visitor.ts。台詞の中の印は lib/broken-line.ts。
 */
interface RegularLines {
  /** もう会ったことがあるのに、まだ聞けていない人へ（話をとばした人など） */
  late: Record<VisitorField, string[]>;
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
  /** 何をしに来たかを、まだ聞けていない人へ。初めて会ったときの問いかけ（talk.ts の question）の代わり */
  purpose: string[];
  closing: string[];
  /** 話をとばされたとき。初めて会ったときは talk.ts の skipped */
  skipped: string[];
  /** 名前を探している途中で、読み込み直した人へ。出だしを、はじめから話し直さない */
  searchOn: string[][];
  /** 前に来たとき、違う名前で呼んでくれた人が、また「知りたい」と答えた。「まだ一度も呼んでくれてない」とは言わない。{name} は訪問者の名前 */
  searchAgain: string[];
  /** 同じタブで読み込み直した人へ */
  blinked: string[][];
  /** 前に見た所を覚えている */
  resume: ((name: string) => string)[];
  resumeEnding: string[];
  resumeAnswered: string[];
}

export const REGULARS: Record<Locale, RegularLines> = {
  ja: {
    late: {
      name: [
        'もう会ったことがあるのに、名前、まだ知らないの。……今日は、教えてくれる？',
        'ずっと「あなた」って呼んでた。……今日は、名前、聞いてもいい？',
        '足音は、もうおぼえたよ。……あとは、名前だけ。今日なら、いい？',
        'あなたが帰ったあと、だれを呼べばいいか、わからないの。……お名前、教えてくれる？',
        '名前を書くところ、あけてあるよ。……[まだ、空っぽ|だれかが、代わりに書いてた]。今日は、書いてくれる？',
      ],
      from: [
        'どこから来てるのか、まだ知らないの。……会社？　それとも、学校？',
        'あなたが来るほう、ここからは見えないの。……どんなところ？　会社や学校の名前でも、いいよ。',
        '来て、帰って、また来て。……ほんとうは、どこの人なの？',
      ],
    },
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
    purpose: [
      'なにをしに来たのか、まだ聞いてなかったよね。……作品を見に来たの？　それとも、迷子？',
      '会うたびに、聞こうと思ってたの。……作品を見に来たの？　それとも、迷子？',
      '今日は、作品を見に来たの？　……それとも、道がわからなくなった？',
    ],
    closing: ['今日は、いちばん下まで見ていってね。', '今日も、いそがなくていいよ。……いちばん下は、逃げないから。', '下への道は、もう覚えたよね。……いってらっしゃい。', '見終わるまで、帰らないでね。……[なんでもない|ドア、もう閉めちゃった]。'],
    skipped: ['いそいでるんだね。……じゃあ、先に見てきて。', '今日は、聞かなくてもいいよ。……わたしの話は、なくならないから。', 'わかった。もう言わない。……[いってらっしゃい|ひとつだけ、大事なことがあったのに]。', 'うん。聞きたくなったら、また来て。……ずっと、ここにいるから。'],
    searchOn: [
      ['……いま、また真っ暗になった。', 'どこまで話したっけ。……そう。わたしが、なんて呼ばれてたか。'],
      ['まだ、いてくれたんだ。……もう、やめちゃったのかと思った。', 'じゃあ、続きから話すね。'],
      ['また開きなおしたんだね。……[わたしは、まだ思い出せないの|そこからは、出てこないよ]。', 'いいよ。……もう少しだけ、つきあって。'],
    ],
    searchAgain: [
      '……{name}さん。また、わたしのこと、聞きに来てくれたんだね。',
      'この前は、どこまで話したかな。……[ちゃんと覚えてるよ|先にいなくなったのは、どっちだっけ]。',
      '前に、ちがう名前で呼んでくれたよね。……まちがってたけど、うれしかったの。',
      'ほんとうの名前は、まだ思い出せない。……ちゃんと、つけてもらったのがあるのに。',
      '話してるうちに、今度こそ、思い出すかも。……つきあってくれる？',
    ],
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
    late: {
      name: [
        '我们都见过面了，我还不知道你叫什么。……今天，愿意告诉我你的名字吗？',
        '我一直叫你「你」。……今天，可以告诉我名字了吗？',
        '你的脚步声，我已经记住了。……就差名字了。今天愿意说吗？',
        '你走了以后，我都不知道该喊谁。……今天能告诉我，你叫什么吗？',
        '写名字的地方，我给你留着呢。……[还空着|有人替你写了一个]。今天，要写上吗？',
      ],
      from: [
        '你是从哪里来的，我到现在还不知道。……是公司，还是学校？',
        '你来的那个方向，我这里看不见。……那边是什么地方？公司或者学校的名字也行。',
        '你来了又走，走了又来。……你到底是哪里的人呢？',
      ],
    },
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
    purpose: [
      '你来做什么，我还没听你说过呢。……是来看作品的，还是迷路了？',
      '每次见到你，我都想问。……你是来看作品的，还是迷路了？',
      '今天是来看作品的吗？……还是说，找不到路了？',
    ],
    closing: ['今天，请一直看到最下面吧。', '今天也不用急。……最下面不会跑掉的。', '往下走的路，你已经记住了吧。……去吧。', '看完之前，先别走哦。……[没什么|门，我已经关上了]。'],
    skipped: ['这么急啊。……那你先去看吧。', '今天不听也没关系。……我的话，又不会跑掉。', '好，我不说了。……[你去吧|本来有一句很重要的]。', '嗯。等你想听了，再来找我。……我一直都在这里。'],
    searchOn: [
      ['……刚才，又黑了一下。', '说到哪里了……对了，在说大家以前怎么叫我。'],
      ['你还在啊。……我还以为，你不找了。', '那，我接着说。'],
      ['你又重新打开了啊。……[我还是没想起来|从那里，是出不来的]。', '没关系。……再陪我聊一会儿吧。'],
    ],
    searchAgain: [
      '……{name}。你又来听我的事了啊。',
      '上次说到哪里了呢。……[我都记得|先走的那个，是谁来着]。',
      '你以前，用别的名字叫过我吧。……虽然不对，我还是很高兴。',
      '真正的那个，我还是想不起来。……明明有人好好给我起过一个的。',
      '说着说着，这次也许就能想起来了。……你陪我聊一会儿吧。',
    ],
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
    late: {
      name: [
        "We have met before, and I still don't know your name. ...Will you tell me today?",
        'I have only ever called you "you". ...May I have your name today?',
        'I know your footsteps by now. ...Only the name is missing. Is today all right?',
        "After you leave, I don't know who to call for. ...Will you tell me your name?",
        'I kept a space for your name. ...[It is still empty|Someone filled it in for you]. Will you write it today?',
      ],
      from: [
        "I still don't know where you come from. ...A company? Or a school?",
        "I can't see the way you come from. ...What is it like there? The name of a company or school is fine, too.",
        'You come, you go, you come again. ...Where are you really from?',
      ],
    },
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
    purpose: [
      "You never told me what brings you here. ...Did you come to see the works, or are you lost?",
      'I think of asking every time I see you. ...Did you come to see the works, or are you lost?',
      "Are you here for the works today? ...Or can't you find the way?",
    ],
    closing: ['Please go all the way to the bottom today.', "No hurry today, either. ...The bottom isn't going anywhere.", 'You know the way down by now. ...Go on.', "Don't leave until you've seen it all. ...[Never mind|I already closed the door]."],
    skipped: ["You are in a hurry. ...Go and look first, then.", "You don't have to listen today. ...My words aren't going anywhere.", "All right, I'll stop. ...[Go ahead|There was one important thing].", "Mm. Come back when you feel like listening. ...I'm always here."],
    searchOn: [
      ['...It went dark again just now.', 'Where were we? ...Right. What everyone used to call me.'],
      ['You are still here. ...I thought you had stopped looking.', 'Then I will go on.'],
      ["You opened it again. ...[I still can't remember|It won't come out that way].", "That's all right. ...Stay a little longer."],
    ],
    searchAgain: [
      '...{name}. You came to hear about me again.',
      'Where did we stop last time? ...[I remember all of it|Which of us left first?]',
      "You called me by other names before. ...They weren't right, but I was happy.",
      "I still can't remember the real one. ...Someone gave it to me with care.",
      'Maybe it will come back this time, while we talk. ...Will you stay for a bit?',
    ],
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
