import type { Locale } from '../interface-copy';
import { inTurn } from './regulars';
import { VISITOR_TALK } from './visitor';
import { CHAPTERS, type Checkpoint, type SeenPoint, type ChapterId } from '../../lib/omote';

/**
 * どこまで見たかで変わる、うさぎの台詞。
 * 本文から上へ戻ってきたときに使う。次に来たときと、読み込み直したときの話は regulars.ts。
 */
interface CheckpointLines {
  names: Record<ChapterId, string>;
  /** その章を初めて見て、戻ってきたとき（about は 2 階層目を開いたとき。尋ね人のタブを見たら sawPoster） */
  reached: Record<ChapterId, string[]>;
  /** 「尋ね人」を見て、戻ってきたとき。ほかの章より先に話す */
  sawPoster: string[];
  /** 「作品を見に来た」と答えた人が、作品を見て戻ってきたとき（reached.works の 1 つ目と入れ替える） */
  cameForWorks: string;
  /** 次に見る章をすすめる（戻るたびに順に使う）。残りが最後の問いだけなら almost */
  onward: ((name: string) => string)[];
  almost: string[];
  /** 前に戻ったときから、新しく見た章がないとき（続けて戻るたびに順に使う） */
  again: ((name: string) => string)[];
  /** 自己紹介を開かず、ほかの章も見ずに戻ってきたとき（続けて戻るたびに順に使う） */
  none: string[];
  /** 最後の問いを見たのに、答えずに戻ってきたとき。尋ねるのは 1 回だけで、あとは pending */
  didYouFinish: string;
  /** 最後の問いに答えたあと、戻ってきた人へ（続けて戻るたびに順に使う）。もう一度見に行っても、問いかけは出ない */
  answered: string[];
  /** そのあと、何度も戻ってくる人へ。同じ話を聞かされていると思わせないよう、ひと回りするまで繰り返さない */
  pending: string[];
}

export const CHECKPOINT_TALK: Record<Locale, CheckpointLines> = {
  ja: {
    names: { about: 'プロフィール', works: '作品', analysis: 'ゲーム分析', contact: '連絡先' },
    reached: {
      about: ['作った人のこと、読んできたんだ。……ふつうの自己紹介だったでしょ。', 'カードの中も、[ふつうだった|ちがってた]でしょ。'],
      works: ['作品、見てきたんだ。……企画書のあるのは、ちゃんと残ってたでしょ。', '最後のふたつは、まだ公開してないだけ。……名前？　ちゃんと書いてあったよ。'],
      analysis: ['分析も、読んできたんだ。……黒い線？　どこに？', '前はね、にぎやかだったの。夜おそくまで、書いてる音がしてた。'],
      contact: ['連絡先、見つけたんだね。', '……あそこから届くのは、ほんとうの人。わたしは、ここにいるだけ。'],
    },
    cameForWorks: '見に来たって言ってた作品、見てきたんだ。……企画書も、読んでくれた？',
    sawPoster: ['あのページ、ふつうの自己紹介だよ。', '……尋ね人？　なんのこと？'],
    onward: [
      name => `次は「${name}」。ここで待ってるね。`,
      name => `「${name}」も、あるからね。……行ってきて。わたしは、動かないから。`,
      name => `下に「${name}」があるよ。……途中で、振り返らなくていいからね。`,
    ],
    almost: [
      'あとは、いちばん下だけ。……着いたら、聞きたいことがあるの。',
      'のこりは、いちばん下。……途中が長いけど、[なにもないよ|だれもいないはず]。',
      'いちばん下まで、あとすこし。……先に着いた人は、まだ戻ってきてない。',
    ],
    again: [
      name => `おかえり。……「${name}」まで見たこと、ちゃんと覚えてるよ。`,
      name => `「${name}」の続きからで、いいんだよ。毎回、会いに来なくても。`,
      () => '……もしかして、わたしのこと、気になってる？',
      name => `「${name}」のページ、あなたが離れたあとも、明かりがついてた。……つけたの、わたしじゃないよ。`,
      () => '上がってくるとき、いつも同じ所で、すこし止まるよね。……[なんでもない|そこに、なにかいた？]。',
      () => 'あなたが下にいる間、ここは静かだったよ。……[ずっと静か|足音だけ、してた]。',
    ],
    none: ['早かったね。……下、まだあんまり見てないでしょ。', '……また、すぐ戻ってきた。こわいものは、ないよ。たぶん。',
      '見るところ、ちゃんとあるよ。……[ほんとうだよ|前の人にも、そう言った]。', 'またここ？　……下に行かない人は、はじめてじゃないよ。その人、まだここにいるもの。'],
    didYouFinish: '……ほんとうに、最後まで見た？',
    answered: [
      '答えてくれて、ありがとう。……あとは、好きなだけ見ていって。',
      'あなたの答え、ちゃんとしまってあるよ。……[だれにも見せない|下の子には、もう見せた]。',
      'もう、聞きたいことはないよ。……[ほんとうに|ひとつだけ、残ってるけど]。',
      '見るものも、答えることも、もうないのに。……まだ、ここにいてくれるんだね。',
    ],
    pending: [
      'いちばん下の質問、まだ待ってるよ。……わたしも、待ってる。',
      'いそがなくていいよ。……あの質問は、[なくならないから|あなたを、覚えたから]。',
      'あなたが上がってくる間に、段を数えてたの。……さっきより、一段多かった。',
      'わたしは、せかしてないよ。……[聞いてみただけ|せかしてるのは、下の子]。',
      'あなたがいない間に、だれかが代わりにボタンを押したみたい。……名前の欄は、空っぽだった。',
      'どっちを選んでもいいよ。……ただ、選んだら、見なかったことにはできない。',
      'この話、さっきもしたっけ。……してないよね。[はじめてだよ|七回目だよ]。',
      '下、すこし暗くなってなかった？　……そう。じゃあ、わたしの見まちがい。',
      '上と下を、行ったり来たり。……ついて歩いてるほうも、疲れてきたみたい。',
    ],
  },
  zh: {
    names: { about: '个人档案', works: '作品', analysis: '游戏分析', contact: '联系方式' },
    reached: {
      about: ['你看过做网站的人的介绍了啊。……看起来很普通吧。', '卡片里面，也[很普通|不一样了]吧。'],
      works: ['你看过作品了啊。……有企划书的那些，都还好好的吧。', '最后那两个，只是还没公开。……名字？不是好好地写在那里吗。'],
      analysis: ['文章你也看过了啊。……黑条？哪里有黑条？', '以前这里很热闹的。写字的声音，一直响到很晚。'],
      contact: ['你找到联系方式了啊。', '……从那里能联系到的，是真正的人。我只是待在这里而已。'],
    },
    cameForWorks: '你说要来看的作品，看过了啊。……企划书，也翻了吗？',
    sawPoster: ['那一页是自我介绍啊。', '……寻人启事？你在说什么？'],
    onward: [
      name => `接下来是「${name}」。我在这里等你。`,
      name => `还有「${name}」呢。……去吧，我不会动的。`,
      name => `下面还有「${name}」。……路上不用回头。`,
    ],
    almost: [
      '只剩最下面了。……到了那里，我有件事想问你。',
      '还剩最下面。……中间那段路有点长，[什么都没有|应该没有人才对]。',
      '离最下面，只差一点了。……先到的那个人，到现在还没回来。',
    ],
    again: [
      name => `欢迎回来。……你看到「${name}」了，我都记着呢。`,
      name => `从「${name}」接着看就好。不用每次都来看我的。`,
      () => '……你该不会，是在意我吧？',
      name => `你离开「${name}」以后，那一页的灯还亮着。……不是我开的。`,
      () => '你每次上来，都会在同一个地方停一下。……[没什么|那里有什么吗]。',
      () => '你在下面的时候，这里很安静。……[一直很安静|只有脚步声]。',
    ],
    none: ['这么快就回来了。……下面，还没怎么看吧。', '……又马上回来了。下面没有可怕的东西。大概。',
      '下面真的有东西可以看。……[不骗你|我对上一个人也是这么说的]。', '又是这里啊。……不肯下去的人，你不是第一个。那个人现在还在这里。'],
    didYouFinish: '……你真的看完了吗？',
    answered: [
      '谢谢你回答我。……剩下的，你想看多久都可以。',
      '你的回答，我好好收着呢。……[不会给别人看的|下面那个，已经看过了]。',
      '我没有别的要问你了。……[真的|其实还剩一个]。',
      '该看的、该答的，都没有了。……可你还是在这里啊。',
    ],
    pending: [
      '最下面的问题，还在等你。……我也在等。',
      '不用急。……那个问题[不会不见的|已经记住你了]。',
      '你上来的时候，我在数台阶。……比刚才多了一级。',
      '我没有催你。……[只是问问|在催你的，是下面那个]。',
      '你不在的时候，好像有人替你按了按钮。……名字那一栏，是空的。',
      '选哪个都可以。……只是选了以后，就不能当作没看见了。',
      '这句话，我刚才说过吗？……没有吧。[这是第一次|这是第七次]。',
      '下面是不是比刚才暗了一点？……没有啊。那是我看错了。',
      '你就这样上上下下。……跟在你后面的那个，好像也走累了。',
    ],
  },
  en: {
    names: { about: 'Profile', works: 'Works', analysis: 'Game Analysis', contact: 'Contact' },
    reached: {
      about: ['You read about the person who made this. ...It looked ordinary, right?', 'It was [ordinary|different] inside the cards, too, right?'],
      works: ['You saw the works. ...The ones with proposals are all still here, right?', "The last two just aren't public yet. ...The names? They are written right there."],
      analysis: ['You read the analyses, too. ...Black bars? Where?', 'It used to be lively here. I could hear writing until late at night.'],
      contact: ['You found the contact page.', '...That reaches the real person. I am only here.'],
    },
    cameForWorks: 'You saw the works you came for. ...Did you read the proposals, too?',
    sawPoster: ['That page is just a profile.', '...A missing person? What are you talking about?'],
    onward: [
      name => `Next is "${name}". I will wait here.`,
      name => `There is "${name}", too. ...Go on. I won't move.`,
      name => `"${name}" is still down there. ...No need to look back on the way.`,
    ],
    almost: [
      'Only the very bottom is left. ...When you get there, I have something to ask.',
      'Just the very bottom now. ...It is a long way down, but [nothing is there|no one should be there].',
      "It's not far to the very bottom now. ...The one who got there first still isn't back.",
    ],
    again: [
      name => `Welcome back. ...You got as far as "${name}". I remember.`,
      name => `You can go on from "${name}". You don't have to visit me every time.`,
      () => '...Are you, maybe, curious about me?',
      name => `After you left "${name}", the light stayed on in there. ...I didn't turn it on.`,
      () => 'You always stop at the same spot on the way up. ...[Never mind|Was something there?].',
      () => 'It was quiet here while you were down there. ...[Quiet the whole time|Except for the footsteps].',
    ],
    none: ["That was quick. ...You haven't seen much down there yet, have you?", '...Back again already. There is nothing scary down there. Probably.',
      'There really are things to see. ...[I promise|I told the last person that, too].', "Here again? ...You aren't the first who wouldn't go down. That one is still here."],
    didYouFinish: '...Did you really see everything?',
    answered: [
      'Thank you for answering me. ...Look around for as long as you like.',
      'I put your answer away safely. ...[No one will see it|The one below has already seen it].',
      "There is nothing else I want to ask you. ...[Really|There is one left].",
      'Nothing left to see, nothing left to answer. ...And you are still here.',
    ],
    pending: [
      'The question at the very bottom is still waiting. ...So am I.',
      "No hurry. ...That question [isn't going anywhere|remembers you now].",
      'I counted the steps while you came up. ...There was one more than before.',
      "I'm not rushing you. ...[Just asking|The one below is].",
      'Someone seems to have pressed a button for you while you were away. ...The name was left blank.',
      "Either answer is fine. ...Only, once you choose, you can't say you never saw it.",
      "Did I say this already? ...I don't think so. [This is the first time|This is the seventh time].",
      'Was it a little darker down there than before? ...No? Then I was mistaken.',
      'Up and down, up and down. ...The one following you seems tired, too.',
    ],
  },
};

/** 本文から戻ってきた人への話。fresh は、前に戻ったときより後に見た、いちばん先の章 */
export function returnLines(
  locale: Locale,
  { returned, stale = 0, seen, fresh, freshPoster, from, cameForWorks }: {
    returned: number; stale?: number; seen: readonly SeenPoint[]; fresh: Checkpoint | ''; freshPoster: boolean; from: string; cameForWorks: boolean;
  },
) {
  const lines = CHECKPOINT_TALK[locale];
  const furthest = CHAPTERS.filter(chapter => seen.includes(chapter)).at(-1);
  // 先の章をすすめる。自己紹介は開かずに通り過ぎる人が多いので、先が無くなってから、あらためてすすめる。
  const unseen = CHAPTERS.filter(chapter => !seen.includes(chapter));
  const next = unseen.find(chapter => !furthest || CHAPTERS.indexOf(chapter) > CHAPTERS.indexOf(furthest)) ?? unseen[0];
  const onward = next ? inTurn(lines.onward, returned - 1)(lines.names[next]) : inTurn(lines.almost, returned - 1);
  if (seen.includes('answered')) return [inTurn(lines.answered, stale - 1)];
  if (seen.includes('ending')) return [inTurn(lines.pending, stale - 1)];
  if (freshPoster) return [...lines.sawPoster, onward];
  if (fresh && fresh !== 'ending' && fresh !== 'answered') {
    const [first, ...rest] = lines.reached[fresh];
    const report = fresh === 'contact' && from ? [VISITOR_TALK[locale].contact(from)] : [];
    return [fresh === 'works' && cameForWorks ? lines.cameForWorks : first, ...rest, ...report, onward];
  }
  if (!furthest) return [inTurn(lines.none, stale - 1)];
  return [inTurn(lines.again, stale - 1)(lines.names[furthest]), onward];
}
