import { LOST_NAME, PASSWORD_LENGTH, isRabbitName } from './omote';
import { read, write } from './reader-storage';

/** うさぎに名乗った訪問者。名乗らなかったところは空のまま */
export interface Visitor {
  name: string;
  /** どこから来たか（会社や学校の名前） */
  from: string;
}
export type VisitorField = keyof Visitor;
export const VISITOR_FIELDS = ['name', 'from'] as const satisfies readonly VisitorField[];

export const NOBODY: Visitor = { name: '', from: '' };
export const VISITOR_LIMIT: Record<VisitorField, number> = { name: 20, from: 30 };

// 次に来たときに思い出すための控え。サイトの作者に届ける記録は lib/guestbook.ts。
const KEY = 'omote-visitor';

/** 入力をそろえる。うさぎの名前（答え）を名乗られても、表版の画面には出さずに伏せ字にする */
export function cleanField(field: VisitorField, input: string) {
  const text = [...input.replace(/\s+/g, ' ').trim()].slice(0, VISITOR_LIMIT[field]).join('').trim();
  return isRabbitName(text) ? LOST_NAME : text;
}

/** うさぎの名前の欄に、名乗った自分の名前を入れたか。4 マスの欄なので、長い名前は、頭の部分だけを入れた人も同じとみなす */
export function isOwnName(text: string, name: string) {
  const [typed, own] = [text, name].map(part => part.normalize('NFKC').replace(/\s+/g, '').toLowerCase());
  return Boolean(own) && (typed === own || ([...typed].length >= PASSWORD_LENGTH && own.startsWith(typed)));
}

/** 打ち終えたとみなすまで（ミリ秒）。長い名前の途中で判定すると、残りの文字が次の答えに混ざり、正しい名前まで間違いになってしまう */
const TYPED_MS = 900;
/** 自分の名前を途中まで打った人は、もう少し待つ */
const OWN_NAME_MS = 2500;
/** うさぎの名前の欄に打った文字を、押されなくても判定するまでの時間。まだ短ければ null */
export function judgeAfter(text: string, name: string) {
  if ([...text.trim()].length < PASSWORD_LENGTH) return null;
  const [typed, own] = [text, name].map(part => part.normalize('NFKC').replace(/\s+/g, '').toLowerCase());
  return typed !== own && own.startsWith(typed) ? OWN_NAME_MS : TYPED_MS;
}

export function readVisitor(): Visitor {
  try {
    const stored = JSON.parse(read(KEY) || '{}') as Partial<Visitor>;
    return { name: cleanField('name', String(stored.name ?? '')), from: cleanField('from', String(stored.from ?? '')) };
  } catch {
    return NOBODY;
  }
}
export const saveVisitor = (visitor: Visitor) => write(KEY, visitor.name || visitor.from ? JSON.stringify(visitor) : '');

/** 尋ね方。first：初めて / late：もう会ったことがあるのに、まだ聞けていない / unheard：前は、答えを聞く前にいなくなった / today：前に断られたので、今日はどうか聞く。turn は、その言い方で何度目か（0〜） */
export interface Asking { way: 'first' | 'late' | 'unheard' | 'today'; turn: number }
export type AskPlan = Partial<Record<VisitorField, Asking>>;

/** 尋ねたことの控え。この端末の中だけに残す */
export interface Asked {
  /** 尋ねたのに、まだ答えてもらっていない回数 */
  shown: Record<VisitorField, number>;
  /** 断られた回数 */
  declined: Record<VisitorField, number>;
  /** 前に、本人だと答えてくれたか */
  sure: boolean;
  /** この訪問の中で、もう断られた項目。読み込み直しても、重ねて尋ねない */
  today: VisitorField[];
}

const ASKED = 'omote-asked';
const TODAY = 'omote-declined';
const times = (value: Partial<Record<VisitorField, number>> | undefined) => ({ name: Number(value?.name) || 0, from: Number(value?.from) || 0 });

export function readAsked(): Asked {
  const refused = read(TODAY, true).split(',');
  const today = VISITOR_FIELDS.filter(field => refused.includes(field));
  try {
    const stored = JSON.parse(read(ASKED) || '{}') as Partial<Asked>;
    return { shown: times(stored.shown), declined: times(stored.declined), sure: stored.sure === true, today };
  } catch {
    return { shown: times(undefined), declined: times(undefined), sure: false, today };
  }
}
function saveAsked({ today, ...asked }: Asked) {
  write(ASKED, JSON.stringify(asked));
  write(TODAY, today.join(','), true);
}

/** 尋ねる台詞を見せた。turn は、尋ねた時点の回数（同じ台詞で二度呼ばれても、1 回と数える） */
export function noteShown(field: VisitorField, { way, turn }: Asking) {
  if (way === 'today') return;
  const asked = readAsked();
  saveAsked({ ...asked, shown: { ...asked.shown, [field]: way === 'unheard' ? turn + 2 : 1 } });
}
/** 尋ねている途中で、話をとばされた。いなくなったわけではないので、次に「返事の前にいなくなった」とは言わない */
export function noteSkipped(field: VisitorField) {
  const asked = readAsked();
  saveAsked({ ...asked, shown: { ...asked.shown, [field]: 0 } });
}
export function noteDeclined(field: VisitorField) {
  const asked = readAsked();
  saveAsked({ ...asked, declined: { ...asked.declined, [field]: asked.declined[field] + 1 }, today: [...asked.today, field] });
}
export const noteSure = () => saveAsked({ ...readAsked(), sure: true });
/** 長く来なかった人が来た。同じ端末を別の人が使っているかもしれないので、もう一度確かめる。答える前に読み込み直されても忘れないよう、控えのほうを消す */
export const noteUnsure = () => saveAsked({ ...readAsked(), sure: false });
/** この訪問の中で「はじめまして」と言ったか。話をとばした人が読み込み直しても、初めて会ったふりをしない */
const MET = 'omote-met';
export const noteMet = () => write(MET, '1', true);
export const readMet = () => read(MET, true) === '1';
/** 名乗ってくれた訪問の間か。その間に読み込み直しただけの人に、本人かどうかは尋ねない */
const NAMED = 'omote-named';
export const noteNamed = () => write(NAMED, '1', true);
export const readNamed = () => read(NAMED, true) === '1';
/** 「別の人」だと言われた。前の人に尋ねたことは忘れる */
export const forgetAsked = () => { write(ASKED, ''); write(TODAY, '', true); write(NAMED, '', true); };

/**
 * この話の中で、何をどう尋ねるか。教えてもらったことは、二度と尋ねない。
 * 断られたことは、次に来たときに「今日なら」と、来るたびに言い方を変えて聞く。続けて断らせないよう、1 回の訪問で 1 つまでにする（この訪問の中で一度断られたら、読み込み直しても、もう 1 つのほうを聞かない）。
 * reloaded は、一度会ったあとで読み込み直した回数。pretend は、覚えていないふりをして、初めて会ったときの話をするとき。
 */
export function planAsking(visitor: Visitor, { shown, declined, today }: Asked, visits: number, { reloaded = 0, pretend = false } = {}): AskPlan {
  const plan: AskPlan = {};
  const met = !pretend && (visits > 1 || reloaded > 0);
  for (const field of VISITOR_FIELDS) {
    if (visitor[field] || today.includes(field)) continue;
    if (shown[field] > 0 && !declined[field] && !pretend) plan[field] = { way: 'unheard', turn: shown[field] - 1 };
    // 話をとばしたり、尋ねる前に帰ったりして、まだ聞けていない人。「この前は言いたくないって言ってた」と言うと嘘になり、初めて会ったように聞くと、忘れたことになる。
    else if (!declined[field]) {
      if (visits <= 1 || !today.length) plan[field] = met ? { way: 'late', turn: Math.max(0, visits - 2) + Math.max(0, reloaded - 1) } : { way: 'first', turn: 0 };
    } else if (!today.length && !Object.values(plan).some(({ way }) => way === 'today')) plan[field] = { way: 'today', turn: Math.max(0, visits - 2) };
  }
  return plan;
}
