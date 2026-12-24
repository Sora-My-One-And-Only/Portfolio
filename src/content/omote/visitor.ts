import type { Locale } from '../interface-copy';
import { LOST_NAME } from '../../lib/omote';
import type { Asking, Visitor, VisitorField } from '../../lib/omote-visitor';
import { RABBIT } from './rabbit';
import { REGULARS, inTurn } from './regulars';

/**
 * うさぎが訪問者に名前と、どこから来たかを尋ねる台詞と、そのあと覚えていることを示す台詞。
 */
interface VisitorLines {
  ask: Record<VisitorField, string>;
  label: Record<VisitorField, string>;
  submit: string;
  decline: string;
  /** 入力欄の下に出す説明。sent は作者に届く公開版、kept はどこにも送らない開発中と手元用の版 */
  note: { sent: string; kept: string };
  told: Record<VisitorField, (value: string) => string>;
  declined: Record<VisitorField, string>;
  /** うさぎと同じ名前（答え）を名乗られたとき */
  sameName: string;
  /** 同じ名前を名乗った人への話。naming は、うさぎの名前の話の代わり。back は本文から戻ってきたとき、greet は次に来たとき、remembered は名前を呼ばれたとき */
  same: { naming: string[]; back: string; greet: string; remembered: string };
  /** うさぎの名前が消されたあと。訪問者の名前は、消されずに書ける */
  written: (name: string) => string;
  /** 次の訪問。本人だと答えてくれたら、もう尋ねない（regulars.ts の greet） */
  isItYou: (name: string) => string;
  /** 本文から初めて戻ってきたとき */
  welcomeBack: (name: string) => string;
  /** 連絡先を見て戻ってきたとき */
  contact: (from: string) => string;
  /** 最後の問いかけ */
  askReal: (name: string) => string;
  /** 前に来たとき、もう答えてくれた人への、最後の問いかけ。名乗っていなければ name は空 */
  askRealAgain: (name: string) => string;
  search: (name: string) => string;
  remembered: (name: string) => string;
  leavingTitle: (name: string) => string;
  /** 「尋ね人」の表に足す、最後にこの紙を見た人の行 */
  witness: { label: string; value: (visitor: Visitor) => string };
}

export const VISITOR_TALK: Record<Locale, VisitorLines> = {
  ja: {
    ask: { name: 'あなたの名前、聞いてもいい？', from: 'どこから来たの？　……どこかの会社の人？' },
    label: { name: 'お名前', from: '会社や学校の名前' },
    submit: '教える',
    decline: '言わない',
    note: {
      sent: '教えてもらった内容は、だれが見に来てくれたかを知るために、このサイトの作者に送られます（1 年で消去）。言わなくても先に進めます。',
      kept: 'このブラウザの中だけに保存します。どこにも送信しません。',
    },
    told: { name: name => `${name}さん。……うん、覚えた。`, from: from => `${from}から来たんだ。……それも、覚えておくね。` },
    declined: { name: '……いいよ。言いたくないことも、あるよね。', from: 'そっか。……遠くから来たのかな。' },
    sameName: '……あれ。その名前、書こうとすると消えちゃう。わたしのと、おんなじ。',
    same: {
      naming: ['わたしの名前は、████。', '……あなたのも、そう。', 'でも、ここには、ずっと、わたしひとりだったの。'],
      back: '████、おかえり。……いまの、[あなたを呼んだんだよ|どっちを呼んだんだろう]。',
      greet: '……████。まだ、その名前を使ってるんだね。',
      remembered: '……思い出した。……ほんとうに、おんなじだったんだ。',
    },
    written: name => `「${name}」は、ちゃんと書けるのにね。`,
    isItYou: name => `……${name}さん、だよね？`,
    welcomeBack: name => `${name}さん、おかえり。`,
    contact: from => `${from}の人が来たこと、わたしからは伝えられないの。……よかったら、あなたから書いてあげて。`,
    askReal: name => `${name}さん、あなたが見たものは、ほんとうに真実ですか？`,
    askRealAgain: name => `${name ? `${name}さん、` : ''}もう一度だけ、聞きます。あなたが見たものは、ほんとうに真実ですか？`,
    search: name => `……${name}さん。わたしのこと、知りたいって思ってくれて、ありがとう。`,
    remembered: name => `……思い出した。ありがとう、${name}さん。`,
    leavingTitle: name => `……${name}さん、行っちゃうの？`,
    witness: { label: 'この紙を最後に見た人', value: ({ name, from }) => (from ? `${name}（${from}）` : name) },
  },
  zh: {
    ask: { name: '可以告诉我，你叫什么名字吗？', from: '你是从哪里来的？……是哪家公司的人吗？' },
    label: { name: '你的名字', from: '公司或学校的名字' },
    submit: '告诉它',
    decline: '不想说',
    note: {
      sent: '你填写的内容会发送给这个网站的作者，只用来了解有谁来看过，一年后删除。不想说也可以继续。',
      kept: '只保存在这个浏览器里，不会发送到任何地方。',
    },
    told: { name: name => `${name}。……嗯，我记住了。`, from: from => `从${from}来的啊。……这个，我也会记住的。` },
    declined: { name: '……没关系。谁都有不想说的事。', from: '这样啊。……是从很远的地方来的吗。' },
    sameName: '……咦。这个名字，一写就会被涂掉。和我的一样。',
    same: {
      naming: ['我的名字是████。', '……你的也是。', '可是，这里以前，只有我一个人。'],
      back: '████，欢迎回来。……刚才，[我是在叫你|我是在叫谁呢]。',
      greet: '……████。你还在用这个名字啊。',
      remembered: '……我想起来了。……原来，真的是一样的。',
    },
    written: name => `「${name}」明明就能好好写出来。`,
    isItYou: name => `……是${name}，对吧？`,
    welcomeBack: name => `${name}，欢迎回来。`,
    contact: from => `${from}的人来过这件事，我没办法转告。……方便的话，请你写信告诉那个人吧。`,
    askReal: name => `${name}，你看到的，真的是真实的吗？`,
    askRealAgain: name => `${name ? `${name}，` : ''}我再问一次。你看到的，真的是真实的吗？`,
    search: name => `……${name}，谢谢你想要了解我。`,
    remembered: name => `……我想起来了。谢谢你，${name}。`,
    leavingTitle: name => `……${name}，你要走了吗？`,
    witness: { label: '最后看到这份启事的人', value: ({ name, from }) => (from ? `${name}（${from}）` : name) },
  },
  en: {
    ask: { name: 'May I ask your name?', from: 'Where did you come from? ...Are you from a company?' },
    label: { name: 'Your name', from: 'Company or school' },
    submit: 'Tell the rabbit',
    decline: "I'd rather not",
    note: {
      sent: 'What you enter is sent to the person who made this site, only to know who came to visit. It is deleted after one year. You can go on without answering.',
      kept: 'Saved only in this browser. It is never sent anywhere.',
    },
    told: { name: name => `${name}. ...All right, I will remember.`, from: from => `From ${from}. ...I will remember that, too.` },
    declined: { name: "...That's fine. There are things we would rather not say.", from: 'I see. ...Maybe you came from far away.' },
    sameName: '...Oh. That name disappears when I try to write it. Just like mine.',
    same: {
      naming: ['My name is ████.', '...So is yours.', 'But it has always been only me in here.'],
      back: 'Welcome back, ████. ...Just now, [I was calling you|which of us was I calling].',
      greet: '...████. You are still using that name.',
      remembered: '...I remember. ...It really was the same.',
    },
    written: name => `But I can write "${name}" just fine.`,
    isItYou: name => `...${name}, is that you?`,
    welcomeBack: name => `Welcome back, ${name}.`,
    contact: from => `I have no way to pass on that someone from ${from} was here. ...If you like, please write and say so yourself.`,
    askReal: name => `${name}, is what you saw really the truth?`,
    askRealAgain: name => `${name ? `${name}, let` : 'Let'} me ask you once more. Is what you saw really the truth?`,
    search: name => `...${name}. Thank you for wanting to know me.`,
    remembered: name => `...I remember. Thank you, ${name}.`,
    leavingTitle: name => `...${name}, leaving already?`,
    witness: { label: 'Last person to see this notice', value: ({ name, from }) => (from ? `${name} (${from})` : name) },
  },
};

/** 名前や、どこから来たかを尋ねる台詞。前に尋ねたことがある人には、言い方を変える */
export function askLine(locale: Locale, field: VisitorField, { way, turn }: Asking) {
  return way === 'first' ? VISITOR_TALK[locale].ask[field] : inTurn(REGULARS[locale][way][field], turn);
}

/** 正しい名前を呼ばれたとき */
export function rememberedLine(locale: Locale, name: string) {
  const { same, remembered } = VISITOR_TALK[locale];
  if (!name) return RABBIT[locale].remembered;
  return name === LOST_NAME ? same.remembered : remembered(name);
}

/** 名乗ってもらった（または、断られた）直後の返事 */
export function toldReply(locale: Locale, field: VisitorField, visitor: Visitor, asking?: Asking) {
  const lines = VISITOR_TALK[locale];
  const value = visitor[field];
  const again = asking?.way === 'today';
  if (!value) return again ? inTurn(REGULARS[locale].declined, asking.turn) : lines.declined[field];
  if (value === LOST_NAME) return lines.sameName;
  return (again ? REGULARS[locale].finally : lines.told)[field](value);
}

/** 名前を呼ぶ。名乗っていない人には、名前を呼ぶ一文を省く */
export const callByName = (line: string, name: string) =>
  name ? line.replaceAll('{name}', () => name) : line.replace(/\{name\}[^。.]*[。.]\s*/g, '');
