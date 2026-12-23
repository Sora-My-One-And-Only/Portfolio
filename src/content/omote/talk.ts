import type { Locale } from '../interface-copy';
import { ANSWERS, type Checkpoint, type SeenPoint, type VisitorAnswer } from '../../lib/omote';
import type { Visitor, VisitorField } from '../../lib/omote-visitor';
import type { Absence } from '../../lib/visitor-traces';
import { readMarks, type Mark } from '../../lib/marked-text';
import { CHECKPOINT_TALK, resumeLine, returnLines } from './checkpoints';
import { fragmentsOf, spillsOf } from './fragments';
import { NIGHTMARE } from './nightmare';
import { META_TALK } from './meta';
import { VISITOR_TALK, callByName } from './visitor';

/** うさぎの台詞 1 つ分。クリックで次へ進む */
export interface Beat {
  /** █ は、書いたそばから黒く塗りつぶされる文字 */
  say: string;
  /** 途中まで書いて消される、言いかけの言葉。このあと say に書き直される */
  draft?: string;
  /** 台詞の下に選択肢を出し、答えを待つ */
  ask?: readonly Reply[];
  /** 台詞の下に入力欄を出し、名前やどこから来たかを教えてもらう */
  field?: VisitorField;
  /** マウスの動きに反応する。touch はマウスのない端末での台詞 */
  pointer?: { touch: string };
  /** 話している途中で色を変える、手がかりの範囲 */
  marks?: readonly Mark[];
  /** 押されなくても先へ進み、最後まで話したら、この印の付いた最初の台詞へ戻る */
  loops?: boolean;
  /** 言いかけたまま切れる台詞の、続きの黒塗りの下に見える言葉。繰り返すたびに、次の言葉になる */
  spills?: readonly string[];
}

export type TalkStage = 'home' | 'puzzle';
/** 選べる答え。seen / notYet は「最後まで見た？」、me / notMe は「〇〇さんだよね？」への返事 */
export type Reply = VisitorAnswer | 'seen' | 'notYet' | 'me' | 'notMe';

export type PointerPlace = 'left' | 'right' | 'rabbit' | 'top' | 'bottom';

export interface TalkContext {
  stage: TalkStage;
  hour: number;
  visits: number;
  /** 前に来てから経った時間。短いときと、分からないときは無し */
  absence?: Absence | null;
  /** 本文から上へ戻ってきた回数と、そのときまでに見た所、前に戻ったときから新しく見た所 */
  returned: number;
  seen: readonly SeenPoint[];
  fresh: Checkpoint | '';
  freshPoster: boolean;
  /** ページを開いたときに残っていた、前に見た所の記録 */
  mark: Checkpoint | '';
  /** 最後の問いを断りきって、悪夢の中にいるか。tries は、抜け出そうとした回数（lib/nightmare.ts） */
  finished: boolean;
  tries?: number;
  /** 名前を一度でも呼び間違えたか。間違えた人には、手がかりを増やす */
  missed?: boolean;
  answer: VisitorAnswer | '';
  visitor: Visitor;
  /** この話の中で名前を尋ねるか。答えた瞬間に台詞の数が変わらないよう、話の始めに決めておく */
  introducing: boolean;
}

type ByAnswer = Record<VisitorAnswer, string>;
interface TalkLines {
  time: { midnight: string; morning: string; day: string; night: string };
  question: string;
  choices: Record<Reply, string>;
  replies: Record<Reply, string>;
  /** introduce は名前を尋ねる台詞、written は名乗ってくれた人へのひとこと */
  first: (time: string, question: Beat, extra: { introduce: Beat[]; written: Beat[] }) => Beat[];
  again: (visits: number, time: string, remembered: Beat) => Beat[];
  /** 前に選んだ答えを覚えていて、次の訪問で持ち出す */
  recall: ByAnswer;
  /** 最後の問いのあと、名前を探してもらう話の出だし（このあと fragments.ts を繰り返す） */
  search: string[];
  pointer: Record<PointerPlace, string>;
  hasty: string;
  waiting: string;
  skipped: Record<TalkStage, string>;
}

export const TALK: Record<Locale, TalkLines> = {
  ja: {
    time: {
      midnight: 'こんな時間まで、起きてるんだ。',
      morning: 'そっちは、朝なんだね。',
      day: 'そっちは、まだ明るいんだね。',
      night: 'そっちも、もう夜だね。',
    },
    question: 'ねえ。作品を見に来たの？　それとも、迷子？',
    choices: { work: '作品を見に来た', lost: '迷子になった', who: 'きみは、だれ？', seen: '最後まで見た', notYet: 'まだ', me: 'うん、わたし', notMe: 'ちがう人' },
    replies: {
      work: '作品を見に来たんだ。……作った人、よろこぶと思う。',
      lost: 'わたしも。……ずっと前から。',
      who: '……わたしも、それが知りたいの。',
      seen: '……うそ。いちばん下の質問に、まだ答えてないでしょ。',
      notYet: 'じゃあ、もう少しだけ、下を見てきて。最後に、聞きたいことがあるの。',
      me: '……やっぱり。また来てくれたんだ。',
      notMe: '……ごめんね。同じところから来たから、まちがえちゃった。',
    },
    first: (time, question, { introduce, written }) => [
      { say: '……あ。' },
      { say: 'だれか、来た。' },
      { say: `はじめまして、だよね。${time}` },
      ...introduce,
      question,
      { say: 'あなたのマウス、わたしの言葉の上にあるね。……動かしてみて。', pointer: { touch: 'いま、画面にさわったでしょ。……わかるよ。こっち側から見てるから。' } },
      { draft: 'このサイトを作った人は、わたしを置いて', say: 'このサイトを作った人は、いまも元気だよ。' },
      { say: 'わたしの名前は、████。' },
      { say: '……ほら。言おうとすると、いつも消されちゃう。' },
      ...written,
      { say: 'この下は、このサイトを作った人が置いていったもの。わたしにも開けないところがあるの。' },
      { say: '最後まで見てくれたら、ひとつだけ、聞きたいことがあるの。' },
    ],
    again: (visits, time, remembered) => [
      { say: '……また来てくれた。' },
      { say: `${visits} 回目だね。ちゃんと数えてるよ。${time}` },
      remembered,
      { say: '今日は、いちばん下まで見ていってね。' },
    ],
    recall: {
      work: 'この前は、作品を見に来たって言ってたね。……見られた？',
      lost: 'この前は、迷子だって言ってたね。……今日も？',
      who: 'この前、わたしがだれか聞いてくれたね。……答え、まだ見つからないの。',
    },
    search: [
      '……ありがとう。わたしのこと、知りたいって思ってくれて。',
      'でも、なにから話そうかな。……だれかとおしゃべりするの、ひさしぶりなの。',
      'わたしの名前？　……あれ。さっきまで、覚えてたのに。',
      '話してるうちに、思い出すかも。……ちょっとだけ、つきあってね。',
    ],
    pointer: {
      left: '……左に行った。見えてるよ。',
      right: '……右に行った。見えてるよ。',
      rabbit: '……そこ、わたし。くすぐったい。',
      top: '……上には、なにもないよ。',
      bottom: '……下が気になる？　そっちに落ちてるの、わたしの名前。',
    },
    hasty: '……ねえ、聞いてないでしょ。',
    waiting: '……押してくれないと、続きが話せないの。',
    skipped: {
      home: '聞きたくないなら、いいよ。……最後まで見てくれたら、それで。',
      puzzle: '聞きたくないなら、いいよ。……名前だけ、見つけてくれたら。',
    },
  },
  zh: {
    time: {
      midnight: '这么晚了，你还没睡啊。',
      morning: '你那边，是早上呢。',
      day: '你那边，天还亮着呢。',
      night: '你那边，也已经是晚上了。',
    },
    question: '那个……你是来看作品的，还是迷路了？',
    choices: { work: '来看作品的', lost: '迷路了', who: '你是谁？', seen: '看完了', notYet: '还没有', me: '是我', notMe: '我是别人' },
    replies: {
      work: '来看作品的啊。……做网站的人会高兴的。',
      lost: '我也是。……很久以前就是了。',
      who: '……我也想知道。',
      seen: '……骗人。最下面的问题，你还没有回答呢。',
      notYet: '那就再往下看看吧。最后，我有件事想问你。',
      me: '……果然是你。你又来了。',
      notMe: '……对不起。你们是从同一个地方来的，我认错人了。',
    },
    first: (time, question, { introduce, written }) => [
      { say: '……啊。' },
      { say: '有人来了。' },
      { say: `我们是第一次见面吧。${time}` },
      ...introduce,
      question,
      { say: '你的鼠标，就停在我说的话上面呢。……动一动看看。', pointer: { touch: '你刚才碰了屏幕吧。……我知道的。因为我在这一侧看着。' } },
      { draft: '做这个网站的人，把我丢在', say: '做这个网站的人，现在也过得很好。' },
      { say: '我的名字是████。' },
      { say: '……你看。每次想说出来，都会被涂掉。' },
      ...written,
      { say: '下面是做这个网站的人留下的东西。有些地方，我也打不开。' },
      { say: '如果你能看到最后，我有一件事想问你。' },
    ],
    again: (visits, time, remembered) => [
      { say: '……你又来了。' },
      { say: `这是第 ${visits} 次。我都有好好数着。${time}` },
      remembered,
      { say: '今天，请一直看到最下面吧。' },
    ],
    recall: {
      work: '上次你说，是来看作品的。……看到了吗？',
      lost: '上次你说迷路了。……今天也是吗？',
      who: '上次你问过我是谁。……答案，还没有找到。',
    },
    search: [
      '……谢谢你，想要了解我。',
      '可是，从哪里说起呢。……我好久没跟人聊天了。',
      '我的名字？……咦。刚才还记得的。',
      '说着说着，也许就想起来了。……你陪我聊一会儿吧。',
    ],
    pointer: {
      left: '……往左边去了。我看得见哦。',
      right: '……往右边去了。我看得见哦。',
      rabbit: '……那里是我。有点痒。',
      top: '……上面什么都没有哦。',
      bottom: '……在意下面吗？掉在那里的，就是我的名字。',
    },
    hasty: '……喂，你没在听吧。',
    waiting: '……你不点一下，我就没法继续说。',
    skipped: {
      home: '不想听也没关系。……你能看到最后就好。',
      puzzle: '不想听也没关系。……只要帮我找到名字就好。',
    },
  },
  en: {
    time: {
      midnight: "You're up very late.",
      morning: "It's morning where you are.",
      day: "It's still light where you are.",
      night: "It's night where you are, too.",
    },
    question: 'Um... did you come to see the works? Or are you lost?',
    choices: { work: 'I came to see the works', lost: "I'm lost", who: 'Who are you?', seen: 'I saw it all', notYet: 'Not yet', me: "Yes, it's me", notMe: 'Someone else' },
    replies: {
      work: 'To see the works. ...The person who made this will be happy.',
      lost: 'So am I. ...I have been for a long time.',
      who: '...I would like to know that, too.',
      seen: "...That's not true. You haven't answered the question at the very bottom.",
      notYet: 'Then please look a little further down. There is something I want to ask you at the end.',
      me: '...I knew it. You came back.',
      notMe: '...I am sorry. You came from the same place, so I mixed you up.',
    },
    first: (time, question, { introduce, written }) => [
      { say: '...Oh.' },
      { say: 'Someone is here.' },
      { say: `We haven't met before, have we? ${time}` },
      ...introduce,
      question,
      { say: 'Your mouse is resting on my words. ...Try moving it.', pointer: { touch: 'You touched the screen just now. ...I can tell. I am watching from this side.' } },
      { draft: 'The person who made this site left me', say: 'The person who made this site is doing well.' },
      { say: 'My name is ████.' },
      { say: '...See? Whenever I try to say it, it gets erased.' },
      ...written,
      { say: "Below is what the person who made this site left behind. Some of it, even I can't open." },
      { say: 'If you make it to the end, there is one thing I want to ask you.' },
    ],
    again: (visits, time, remembered) => [
      { say: '...You came back.' },
      { say: `Visit number ${visits}. I have been counting. ${time}` },
      remembered,
      { say: 'Please go all the way to the bottom today.' },
    ],
    recall: {
      work: 'Last time you said you came to see the works. ...Did you?',
      lost: 'Last time you said you were lost. ...Today as well?',
      who: 'Last time you asked who I am. ...I still have no answer.',
    },
    search: [
      '...Thank you for wanting to know me.',
      'Where should I start, though? ...It’s been so long since I talked with anyone.',
      'My name? ...Huh. I knew it a moment ago.',
      'Maybe it will come back while we talk. ...Stay and chat with me for a bit.',
    ],
    pointer: {
      left: '...It went left. I can see it.',
      right: '...It went right. I can see it.',
      rabbit: "...That's me. It tickles.",
      top: '...There is nothing up there.',
      bottom: '...Curious about down there? That is where my name fell.',
    },
    hasty: "...Hey. You aren't listening, are you?",
    waiting: "...I can't go on unless you press.",
    skipped: {
      home: "It's fine if you don't want to listen. ...Just stay until the end.",
      puzzle: "It's fine if you don't want to listen. ...Just find my name.",
    },
  },
};

const say = (text: string): Beat => ({ say: text });

/** うさぎの台本。場面・訪問回数・時刻・見た所・前に選んだ答えで変わる */
export function coverTalk(locale: Locale, context: TalkContext): Beat[] {
  const { stage, hour, visits, absence, returned, seen, fresh, freshPoster, mark, finished, tries = 0, missed, answer, visitor, introducing } = context;
  const lines = TALK[locale];
  const meta = VISITOR_TALK[locale];
  const { name, from } = visitor;
  if (stage === 'puzzle') {
    return [
      ...[name ? meta.search(name) : lines.search[0], ...lines.search.slice(1)].map(say),
      ...fragmentsOf(locale, Boolean(missed)).map((line, i, all) => ({ ...readMarks(line), loops: true, spills: !missed && i === all.length - 1 ? spillsOf(locale) : undefined })),
    ];
  }
  if (finished) {
    const { openings, idle } = NIGHTMARE[locale];
    return [...openings[Math.min(tries, openings.length - 1)].map(line => say(callByName(line, name))), ...idle.map(line => ({ say: line, loops: true }))];
  }
  if (returned > 0) {
    // 「最後まで見た？」と尋ねるのは、最後の問いを見たのに答えなかった人が、戻ってきたときの 1 回だけ。
    if (fresh === 'ending') return [{ say: CHECKPOINT_TALK[locale].didYouFinish, ask: ['seen', 'notYet'] }];
    const back = returnLines(locale, { returned, seen, fresh, freshPoster, from, cameForWorks: answer === 'work' });
    return (name && returned === 1 ? [meta.welcomeBack(name), ...back] : back).map(say);
  }
  const time = hour < 5 ? lines.time.midnight : hour < 11 ? lines.time.morning : hour < 17 ? lines.time.day : lines.time.night;
  const question: Beat = { say: lines.question, ask: ANSWERS };
  const introduce: Beat[] = introducing ? [{ say: meta.ask.name, field: 'name' }, { say: meta.ask.from, field: 'from' }] : [];
  if (visits > 1) {
    const [hello, count, ...others] = lines.again(visits, time, answer ? say(lines.recall[answer]) : question);
    const rest = absence ? [say(META_TALK[locale][absence.unit](absence.count)), ...others] : others;
    const beats = introducing || !name ? [hello, count, ...introduce, ...rest]
      : [{ say: meta.isItYou(name), ask: ['me', 'notMe'] as const }, count, ...(from ? [say(meta.recallFrom(from))] : []), ...rest];
    return mark ? [...beats.slice(0, -1), say(resumeLine(locale, mark))] : beats;
  }
  // 記録があるのに初めての訪問なら、同じタブで読み込み直した人。「はじめまして」からやり直さない。
  if (mark) return [...CHECKPOINT_TALK[locale].blinked, resumeLine(locale, mark)].map(say);
  return lines.first(time, question, { introduce, written: name ? [say(meta.written(name))] : [] });
}
