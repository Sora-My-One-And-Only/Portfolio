import type { Locale } from '../interface-copy';
import { ANSWERS, LOST_NAME, type Checkpoint, type SeenPoint, type VisitorAnswer } from '../../lib/omote';
import { VISITOR_FIELDS, type AskPlan, type Visitor, type VisitorField } from '../../lib/omote-visitor';
import type { Absence } from '../../lib/visitor-traces';
import { readMarks, type Mark } from '../../lib/marked-text';
import { CHECKPOINT_TALK, returnLines } from './checkpoints';
import { REGULARS, inTurn, resumeLine } from './regulars';
import { fragmentsOf, spillsOf } from './fragments';
import { NIGHTMARE } from './nightmare';
import { META_TALK } from './meta';
import { VISITOR_TALK, askLine, callByName } from './visitor';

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
  /** 悪夢が終わって、元どおりになったあとか。うさぎは何も覚えておらず、また来た人として迎える */
  reborn?: boolean;
  /** 名前を探すのをやめて、はじめからにしたあとか。覚えていないふりをして、初めて会ったときの話をする */
  restarted?: boolean;
  /** 本文から上へ戻ってきた回数と、そのときまでに見た所、前に戻ったときから新しく見た所 */
  returned: number;
  seen: readonly SeenPoint[];
  fresh: Checkpoint | '';
  freshPoster: boolean;
  /** 新しく見た所がないまま、続けて何回戻ってきたか */
  stale?: number;
  /** 前に来たときのことで、覚えていた台詞（content/omote/recollections.ts） */
  recalled?: readonly string[];
  /** 戻ってきた人への、この訪問の中で覚えたこと */
  aside?: string;
  /** ページを開いたときに残っていた、前に見た所の記録 */
  mark: Checkpoint | '';
  /** 最後の問いを断りきって、悪夢の中にいるか。tries は、抜け出そうとした回数（lib/nightmare.ts） */
  finished: boolean;
  tries?: number;
  /** 名前を一度でも呼び間違えたか。間違えた人には、手がかりを増やす */
  missed?: boolean;
  answer: VisitorAnswer | '';
  visitor: Visitor;
  /** この話の中で尋ねること（lib/omote-visitor.ts の planAsking）。答えた瞬間に台詞の数が変わらないよう、話の始めに決めておく */
  asking: AskPlan;
  /** 前に、本人だと答えてくれたか。何度も「〜だよね？」とは尋ねない */
  sure?: boolean;
  /** 一度でも話したあと、同じタブで読み込み直した回数 */
  reloaded?: number;
  /** 名前を探している途中で、読み込み直したか */
  resumed?: boolean;
  /** 前に来たとき、違う名前で呼んでくれたか */
  called?: boolean;
}

interface TalkLines {
  time: { midnight: string; morning: string; day: string; night: string };
  question: string;
  choices: Record<Reply, string>;
  replies: Record<Reply, string>;
  /** うさぎの名前が、言おうとすると消される */
  naming: string[];
  /** introduce は名前を尋ねる台詞、naming は、うさぎの名前の話（同じ名前を名乗った人には、別の話になる） */
  first: (time: string, question: Beat, extra: { introduce: Beat[]; naming: Beat[] }) => Beat[];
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
    naming: ['わたしの名前は、████。', '……ほら。言おうとすると、いつも消されちゃう。'],
    first: (time, question, { introduce, naming }) => [
      { say: '……あ。' },
      { say: 'だれか、来た。' },
      { say: `はじめまして、だよね。${time}` },
      ...introduce,
      question,
      { say: 'あなたのマウス、わたしの言葉の上にあるね。……動かしてみて。', pointer: { touch: 'いま、画面にさわったでしょ。……わかるよ。こっち側から見てるから。' } },
      { draft: 'このサイトを作った人は、わたしを置いて', say: 'このサイトを作った人は、いまも元気だよ。' },
      ...naming,
      { say: 'この下は、このサイトを作った人が置いていったもの。わたしにも開けないところがあるの。' },
      { say: '最後まで見てくれたら、ひとつだけ、聞きたいことがあるの。' },
    ],
    search: [
      '……ありがとう。わたしのこと、知りたいって思ってくれて。',
      'でも、なにから話そうかな。……だれかとおしゃべりするの、ひさしぶりなの。',
      'そういえば、まだ一度も、わたしのことを呼んでくれてないよね。……そっか。なんて呼ぶのか、知らないんだ。',
      'うさぎ、じゃないよ。ちゃんと、つけてもらったのがあるの。……あれ。さっきまで、覚えてたのに。',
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
      puzzle: '聞きたくないなら、いいよ。……わたしがだれなのか、思い出させてくれたら。',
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
    naming: ['我的名字是████。', '……你看。每次想说出来，都会被涂掉。'],
    first: (time, question, { introduce, naming }) => [
      { say: '……啊。' },
      { say: '有人来了。' },
      { say: `我们是第一次见面吧。${time}` },
      ...introduce,
      question,
      { say: '你的鼠标，就停在我说的话上面呢。……动一动看看。', pointer: { touch: '你刚才碰了屏幕吧。……我知道的。因为我在这一侧看着。' } },
      { draft: '做这个网站的人，把我丢在', say: '做这个网站的人，现在也过得很好。' },
      ...naming,
      { say: '下面是做这个网站的人留下的东西。有些地方，我也打不开。' },
      { say: '如果你能看到最后，我有一件事想问你。' },
    ],
    search: [
      '……谢谢你，想要了解我。',
      '可是，从哪里说起呢。……我好久没跟人聊天了。',
      '说起来，你一次都没有叫过我呢。……也对，你还不知道该怎么叫我。',
      '我不叫“兔子”哦。有人好好给我起过一个。……咦。刚才还记得的。',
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
      puzzle: '不想听也没关系。……只要能帮我想起来，我是谁就好。',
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
    naming: ['My name is ████.', '...See? Whenever I try to say it, it gets erased.'],
    first: (time, question, { introduce, naming }) => [
      { say: '...Oh.' },
      { say: 'Someone is here.' },
      { say: `We haven't met before, have we? ${time}` },
      ...introduce,
      question,
      { say: 'Your mouse is resting on my words. ...Try moving it.', pointer: { touch: 'You touched the screen just now. ...I can tell. I am watching from this side.' } },
      { draft: 'The person who made this site left me', say: 'The person who made this site is doing well.' },
      ...naming,
      { say: "Below is what the person who made this site left behind. Some of it, even I can't open." },
      { say: 'If you make it to the end, there is one thing I want to ask you.' },
    ],
    search: [
      '...Thank you for wanting to know me.',
      'Where should I start, though? ...It’s been so long since I talked with anyone.',
      'Come to think of it, you haven’t called me anything yet. ...Right. You don’t know what I’m called.',
      'It isn’t "Rabbit", you know. Someone gave me a real one. ...Huh. I knew it a moment ago.',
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
      puzzle: "It's fine if you don't want to listen. ...Just help me remember who I am.",
    },
  },
};

const say = (text: string): Beat => ({ say: text });

/** うさぎの台本。場面・訪問回数・時刻・見た所・前に選んだ答えで変わる */
export function coverTalk(locale: Locale, context: TalkContext): Beat[] {
  const { stage, hour, visits, absence, reborn, restarted, returned, seen, fresh, freshPoster, stale = 0, recalled = [], aside, mark, finished, tries = 0, missed, answer, visitor, asking, sure, reloaded = 0, resumed, called } = context;
  const lines = TALK[locale];
  const meta = VISITOR_TALK[locale];
  const { name, from } = visitor;
  /** うさぎと同じ名前（答え）を名乗った人 */
  const same = name === LOST_NAME;
  const regular = REGULARS[locale];
  if (stage === 'puzzle') {
    const opening = resumed ? inTurn(regular.searchOn, reloaded - 1)
      : called ? regular.searchAgain.map(line => callByName(line, same ? '' : name))
        : [name && !same ? meta.search(name) : lines.search[0], ...lines.search.slice(1)];
    return [
      ...opening.map(say),
      ...fragmentsOf(locale, Boolean(missed)).map((line, i, all) => ({ ...readMarks(line), loops: true, spills: !missed && i === all.length - 1 ? spillsOf(locale) : undefined })),
    ];
  }
  if (finished) {
    const { openings, idle } = NIGHTMARE[locale];
    const night = Math.min(tries, openings.length - 1);
    return [...openings[night].map(line => say(callByName(line, name))), ...idle[night].map(line => ({ say: line, loops: true }))];
  }
  if (returned > 0) {
    // 「最後まで見た？」と尋ねるのは、最後の問いを見たのに答えなかった人が、戻ってきたときの 1 回だけ。
    if (fresh === 'ending') return [{ say: CHECKPOINT_TALK[locale].didYouFinish, ask: ['seen', 'notYet'] }];
    const lines = returnLines(locale, { returned, stale, seen, fresh, freshPoster, from, cameForWorks: answer === 'work' });
    // 最後の台詞は、次に見る所をすすめるものなので、その前にはさむ。
    const back = aside ? [...lines.slice(0, -1), aside, ...lines.slice(-1)] : lines;
    return (name && returned === 1 ? [same ? meta.same.back : meta.welcomeBack(name), ...back] : back).map(say);
  }
  const time = hour < 5 ? lines.time.midnight : hour < 11 ? lines.time.morning : hour < 17 ? lines.time.day : lines.time.night;
  const introduce: Beat[] = VISITOR_FIELDS.flatMap((field) => {
    const plan = asking[field];
    return plan ? [{ say: askLine(locale, field, plan), field }] : [];
  });
  // 2 回目の訪問・1 回目の読み込み直しを 0 として、来るたびに次の台詞を使う。
  const turn = Math.max(0, visits - 2) + Math.max(0, reloaded - 1);
  const question: Beat = { say: visits > 1 || reloaded > 0 ? inTurn(regular.purpose, turn) : lines.question, ask: ANSWERS };
  const resume = mark ? resumeLine(locale, mark, CHECKPOINT_TALK[locale].names, turn) : '';
  const purpose = answer ? say(inTurn(regular.recall[answer], turn)) : question;
  // 同じタブで読み込み直した人。「はじめまして」や「また来てくれた」からやり直さない。
  const known = Boolean(name) && !asking.name;
  // 本人かどうかを確かめる前に読み込み直されても、先に確かめる。
  const check: Beat = { say: meta.isItYou(name), ask: ['me', 'notMe'] };
  if (reloaded > 0 || (visits <= 1 && mark)) {
    const blinked = inTurn(regular.blinked, reloaded - 1).map(say);
    return [...(visits > 1 && known && !sure ? [check] : []), ...blinked, ...introduce, ...(resume ? [say(resume)] : [...(answer ? [] : [question]), say(inTurn(regular.closing, reloaded))])];
  }
  if (visits > 1) {
    const hello: Beat = reborn ? say(regular.again(name)) : !known ? say(inTurn(regular.hello, turn))
      : !sure ? check : say(same ? meta.same.greet : inTurn(regular.greet, turn)(name));
    return [
      hello, say(inTurn(regular.count, turn)(visits, time)), ...introduce,
      ...(known && from && !asking.from ? [say(inTurn(regular.from, turn)(from))] : []),
      ...(absence ? [say(META_TALK[locale][absence.unit](absence.count))] : []),
      ...recalled.map(say), purpose, say(resume || inTurn(regular.closing, turn)),
    ];
  }
  const naming = same ? meta.same.naming : [...lines.naming, ...(name ? [meta.written(name)] : [])];
  return [...(restarted ? regular.restart.map(say) : []), ...lines.first(time, question, { introduce, naming: naming.map(say) })];
}
