import type { Locale } from '../interface-copy';
import { VISITOR_TALK } from './visitor';
import { CHAPTERS, type Checkpoint, type SeenPoint, type ChapterId } from '../../lib/omote';

/**
 * どこまで見たかで変わる、うさぎの台詞。
 * 本文から上へ戻ってきたときと、次に来たとき（読み込み直したとき）に使う。
 */
interface CheckpointLines {
  names: Record<ChapterId, string>;
  /** その章を初めて見て、戻ってきたとき（about は 2 階層目を開いたとき。尋ね人のタブを見たら sawPoster） */
  reached: Record<ChapterId, string[]>;
  /** 「尋ね人」を見て、戻ってきたとき。ほかの章より先に話す */
  sawPoster: string[];
  /** 「作品を見に来た」と答えた人が、作品を見て戻ってきたとき（reached.works の 1 つ目と入れ替える） */
  cameForWorks: string;
  /** 次に見る章をすすめる。残りが最後の問いだけなら almost */
  onward: (name: string) => string;
  almost: string;
  /** 前に戻ったときから、新しく見た章がないとき（戻るたびに順に使う） */
  again: ((name: string) => string)[];
  /** 自己紹介を開かず、ほかの章も見ずに戻ってきたとき（1 回目と、2 回目から） */
  none: [string, string];
  /** 最後の問いを見たのに、答えずに戻ってきたとき。尋ねるのは 1 回だけで、あとは pending */
  didYouFinish: string;
  pending: string;
  /** 読み込み直した人への、最初のひとこと */
  blinked: string[];
  /** 前に見た所を覚えている */
  resume: (name: string) => string;
  resumeEnding: string;
  resumeAnswered: string;
}

export const CHECKPOINT_TALK: Record<Locale, CheckpointLines> = {
  ja: {
    names: { about: 'プロフィール', works: '作品', analysis: 'ゲーム分析', contact: '連絡先' },
    reached: {
      about: ['作った人のこと、読んできたんだ。……ふつうの自己紹介だったでしょ。', '一枚目のカード、開いてみた？　……開くと、ちょっとちがうの。'],
      works: ['作品、見てきたんだ。……企画書のあるのは、ちゃんと残ってたでしょ。', '最後のふたつは、名前が消えかけてたでしょ。わたしも、ぜんぶは思い出せない。'],
      analysis: ['あの黒い線、あなたにも見えたんだ。', '前はね、にぎやかだったの。夜おそくまで、書いてる音がしてた。'],
      contact: ['連絡先、見つけたんだね。', '……あそこから届くのは、ほんとうの人。わたしは、ここにいるだけ。'],
    },
    cameForWorks: '見に来たって言ってた作品、見てきたんだ。……企画書も、読んでくれた？',
    sawPoster: ['あの「尋ね人」、見つけたんだ。', '写真の人、笑ってたでしょ。……だれが撮ったのか、思い出せないの。'],
    onward: name => `次は「${name}」。ここで待ってるね。`,
    almost: 'あとは、いちばん下だけ。……着いたら、聞きたいことがあるの。',
    again: [
      name => `おかえり。……「${name}」まで見たこと、ちゃんと覚えてるよ。`,
      name => `「${name}」の続きからで、いいんだよ。毎回、会いに来なくても。`,
      () => '……もしかして、わたしのこと、気になってる？',
    ],
    none: ['早かったね。……下、まだあんまり見てないでしょ。', '……また、すぐ戻ってきた。こわいものは、ないよ。たぶん。'],
    didYouFinish: '……ほんとうに、最後まで見た？',
    pending: 'いちばん下の質問、まだ待ってるよ。……わたしも、待ってる。',
    blinked: ['……いま、いっしゅん、なにも見えなくなった。', 'まだいる。……よかった。'],
    resume: name => `「${name}」まで見てくれたんだよね。……覚えてるよ。`,
    resumeEnding: 'いちばん下まで行ったのに、答えてくれなかったよね。……こんどは、教えてくれる？',
    resumeAnswered: '最後まで見て、答えてくれたよね。……今日も、同じ答え？',
  },
  zh: {
    names: { about: '个人档案', works: '作品', analysis: '游戏分析', contact: '联系方式' },
    reached: {
      about: ['你看过做网站的人的介绍了啊。……看起来很普通吧。', '第一张卡片，你点开过吗？……点开之后，会有点不一样。'],
      works: ['你看过作品了啊。……有企划书的那些，都还好好的吧。', '最后那两个，名字快被涂掉了。我也想不起全名。'],
      analysis: ['那些黑条，你也看到了啊。', '以前这里很热闹的。写字的声音，一直响到很晚。'],
      contact: ['你找到联系方式了啊。', '……从那里能联系到的，是真正的人。我只是待在这里而已。'],
    },
    cameForWorks: '你说要来看的作品，看过了啊。……企划书，也翻了吗？',
    sawPoster: ['那张寻人启事，你找到了啊。', '照片上的人在笑，对吧。……可我想不起来，是谁拍的。'],
    onward: name => `接下来是「${name}」。我在这里等你。`,
    almost: '只剩最下面了。……到了那里，我有件事想问你。',
    again: [
      name => `欢迎回来。……你看到「${name}」了，我都记着呢。`,
      name => `从「${name}」接着看就好。不用每次都来看我的。`,
      () => '……你该不会，是在意我吧？',
    ],
    none: ['这么快就回来了。……下面，还没怎么看吧。', '……又马上回来了。下面没有可怕的东西。大概。'],
    didYouFinish: '……你真的看完了吗？',
    pending: '最下面的问题，还在等你。……我也在等。',
    blinked: ['……刚才，有一瞬间什么都看不见了。', '你还在。……太好了。'],
    resume: name => `你看到「${name}」了，对吧。……我记着呢。`,
    resumeEnding: '你明明走到了最下面，却没有回答我。……这次，能告诉我吗？',
    resumeAnswered: '你看到了最后，也回答了我。……今天的答案，还一样吗？',
  },
  en: {
    names: { about: 'Profile', works: 'Works', analysis: 'Game Analysis', contact: 'Contact' },
    reached: {
      about: ['You read about the person who made this. ...It looked ordinary, right?', 'Did you open the first card? ...It is a little different inside.'],
      works: ['You saw the works. ...The ones with proposals are all still here, right?', "The names of the last two are half gone. I can't remember them, either."],
      analysis: ['So you can see those black bars, too.', 'It used to be lively here. I could hear writing until late at night.'],
      contact: ['You found the contact page.', '...That reaches the real person. I am only here.'],
    },
    cameForWorks: 'You saw the works you came for. ...Did you read the proposals, too?',
    sawPoster: ['You found that notice.', "The person in the photo was smiling, right? ...I can't remember who took it."],
    onward: name => `Next is "${name}". I will wait here.`,
    almost: 'Only the very bottom is left. ...When you get there, I have something to ask.',
    again: [
      name => `Welcome back. ...You got as far as "${name}". I remember.`,
      name => `You can go on from "${name}". You don't have to visit me every time.`,
      () => '...Are you, maybe, curious about me?',
    ],
    none: ["That was quick. ...You haven't seen much down there yet, have you?", '...Back again already. There is nothing scary down there. Probably.'],
    didYouFinish: '...Did you really see everything?',
    pending: 'The question at the very bottom is still waiting. ...So am I.',
    blinked: ['...Just now, everything went dark for a moment.', "You're still here. ...Good."],
    resume: name => `You got as far as "${name}", didn't you? ...I remember.`,
    resumeEnding: 'You reached the very bottom, but you never answered me. ...Will you tell me this time?',
    resumeAnswered: 'You stayed until the end, and you answered me. ...Is it the same answer today?',
  },
};


/** 前に見た所を持ち出すひとこと */
export function resumeLine(locale: Locale, mark: Checkpoint) {
  const lines = CHECKPOINT_TALK[locale];
  if (mark === 'answered') return lines.resumeAnswered;
  return mark === 'ending' ? lines.resumeEnding : lines.resume(lines.names[mark]);
}

/** 本文から戻ってきた人への話。fresh は、前に戻ったときより後に見た、いちばん先の章 */
export function returnLines(
  locale: Locale,
  { returned, seen, fresh, freshPoster, from, cameForWorks }: {
    returned: number; seen: readonly SeenPoint[]; fresh: Checkpoint | ''; freshPoster: boolean; from: string; cameForWorks: boolean;
  },
) {
  const lines = CHECKPOINT_TALK[locale];
  const furthest = CHAPTERS.filter(chapter => seen.includes(chapter)).at(-1);
  // 先の章をすすめる。自己紹介は開かずに通り過ぎる人が多いので、先が無くなってから、あらためてすすめる。
  const unseen = CHAPTERS.filter(chapter => !seen.includes(chapter));
  const next = unseen.find(chapter => !furthest || CHAPTERS.indexOf(chapter) > CHAPTERS.indexOf(furthest)) ?? unseen[0];
  const onward = next ? lines.onward(lines.names[next]) : lines.almost;
  if (seen.includes('ending')) return [lines.pending];
  if (freshPoster) return [...lines.sawPoster, onward];
  if (fresh && fresh !== 'ending' && fresh !== 'answered') {
    const [first, ...rest] = lines.reached[fresh];
    const report = fresh === 'contact' && from ? [VISITOR_TALK[locale].contact(from)] : [];
    return [fresh === 'works' && cameForWorks ? lines.cameForWorks : first, ...rest, ...report, onward];
  }
  if (!furthest) return [lines.none[returned > 1 ? 1 : 0]];
  return [lines.again[returned % lines.again.length](lines.names[furthest]), onward];
}
