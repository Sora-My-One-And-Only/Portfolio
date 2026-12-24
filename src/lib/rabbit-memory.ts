import type { OmoteView } from '../hooks/useOmoteSheet';
import { CHAPTERS, type ChapterId } from './omote';
import { read, write } from './reader-storage';

/**
 * うさぎが覚えている、訪問者のしたこと。次に来たときと、表紙へ戻ってきたときの話に使う（言葉は content/omote/recollections.ts）。
 * この端末の中だけに残し、どこにも送らない。
 */
export interface RabbitMemory {
  /** うさぎを押した回数 */
  pokes: number;
  /** 一緒にいた長さ（分） */
  minutes: number;
  /** ほかのタブへ行った回数 */
  leaves: number;
  /** 鍵のかかった項目に触れた回数 */
  touched: number;
  /** うさぎを呼んだ、別の名前（新しい順に 3 つ） */
  calls: string[];
  /** 最後にいた時刻（時） */
  hour: number | null;
  /** 帰るときに見ていた章 */
  spot: ChapterId | '';
  /** 音を切ったまま帰ったか */
  muted: boolean;
  /** いちばん長く見ていたページと、その長さ（秒） */
  longest: { view: OmoteView; seconds: number } | null;
  /** 前に来たときに話したこと。続けて同じ話をしないようにする */
  said: string[];
}

const KEY = 'omote-memory';
const EMPTY: RabbitMemory = { pokes: 0, minutes: 0, leaves: 0, touched: 0, calls: [], hour: null, spot: '', muted: false, longest: null, said: [] };

const count = (value: unknown) => (typeof value === 'number' && value > 0 ? value : 0);
const viewOf = (value: unknown): OmoteView | null => {
  const view = value as Partial<{ kind: string; topic: string; id: string; index: number }> | null;
  if (view?.kind === 'profile' && typeof view.topic === 'string') return view as OmoteView;
  if (view?.kind === 'work' && typeof view.id === 'string') return view as OmoteView;
  if (view?.kind === 'article' && typeof view.index === 'number') return view as OmoteView;
  return null;
};

/** 保存した中身が古かったり壊れていたりしても、読める所だけを使う */
export function readMemory(): RabbitMemory {
  try {
    const saved = JSON.parse(read(KEY) || '{}') as Partial<RabbitMemory>;
    const view = viewOf(saved.longest?.view);
    return {
      pokes: count(saved.pokes), minutes: count(saved.minutes), leaves: count(saved.leaves), touched: count(saved.touched),
      calls: Array.isArray(saved.calls) ? saved.calls.filter(call => typeof call === 'string').slice(0, 3) : [],
      hour: typeof saved.hour === 'number' ? saved.hour : null,
      spot: CHAPTERS.find(chapter => chapter === saved.spot) ?? '',
      muted: saved.muted === true,
      longest: view ? { view, seconds: count(saved.longest?.seconds) } : null,
      said: Array.isArray(saved.said) ? saved.said.filter(id => typeof id === 'string') : [],
    };
  } catch {
    return EMPTY;
  }
}

/** 覚え直す。change は、いまの記憶から、変える所だけを返す */
export function remember(change: (now: RabbitMemory) => Partial<RabbitMemory>) {
  const now = readMemory();
  const next = { ...now, ...change(now) };
  write(KEY, JSON.stringify(next));
  return next;
}

let opened: RabbitMemory | undefined;
/** ページを開いたときの記憶。この訪問でしたことは入らない */
export const past = () => opened ??= readMemory();
/** 「別の人」だと言われた。前の人のことは、忘れる */
export function forgetVisitor() {
  opened = EMPTY;
  write(KEY, JSON.stringify(EMPTY));
}

/** 呼ばれた名前のうち、覚えておくもの。答えに近いものは、あとで画面に出ると手がかりになってしまうので、覚えない */
export function worthRemembering(name: string) {
  const text = name.normalize('NFKC').trim();
  return [...text].length >= 2 && [...text].length <= 12 && !/s.?o.?r.?a|そ|ソ|空/i.test(text) ? text : '';
}

/** 思い出して話せること。arg は、数や、ページ・章・名前 */
export type Recollection =
  | { id: 'longest'; view: OmoteView; minutes: number }
  | { id: 'spot'; spot: ChapterId }
  | { id: 'called'; name: string }
  | { id: 'hour'; before: number; now: number }
  | { id: 'poked' | 'together' | 'touched' | 'leaves'; count: number }
  | { id: 'muted' };

/** 時間帯がこれだけ違えば「この前とは違う時間」と言う（時間） */
const FAR_HOURS = 5;
/** 真夜中を挟んでも、近いほうの差を数える */
const hoursBetween = (a: number, b: number) => Math.min(Math.abs(a - b), 24 - Math.abs(a - b));

/** 前に来たときのことから、話せるものを集める */
export function recollectionsOf(past: RabbitMemory, hour: number): Recollection[] {
  const all: (Recollection | false)[] = [
    past.longest !== null && past.longest.seconds >= 45 && { id: 'longest', view: past.longest.view, minutes: Math.max(1, Math.round(past.longest.seconds / 60)) },
    past.calls.length > 0 && { id: 'called', name: past.calls[0] },
    past.pokes >= 5 && { id: 'poked', count: past.pokes },
    past.spot !== '' && past.spot !== 'about' && { id: 'spot', spot: past.spot },
    past.touched >= 2 && { id: 'touched', count: past.touched },
    past.hour !== null && hoursBetween(past.hour, hour) >= FAR_HOURS && { id: 'hour', before: past.hour, now: hour },
    past.muted && { id: 'muted' },
    past.minutes >= 8 && { id: 'together', count: Math.round(past.minutes) },
    past.leaves >= 3 && { id: 'leaves', count: past.leaves },
  ];
  return all.filter(item => item !== false);
}

/** 表紙へ戻ってきた人に、この訪問の中でしたことを話す。told は、もう話したもの。無ければ null */
export function chooseAside(before: RabbitMemory, now: RabbitMemory, told: readonly string[], random = Math.random): Recollection | null {
  const counted = ([['poked', now.pokes - before.pokes, 5], ['touched', now.touched - before.touched, 2], ['leaves', now.leaves - before.leaves, 2]] as const)
    .flatMap(([id, count, least]): Recollection[] => (count >= least ? [{ id, count }] : []));
  const left = [...counted, ...(now.muted ? [{ id: 'muted' } as const] : [])].filter(({ id }) => !told.includes(id));
  return left[Math.floor(random() * left.length)] ?? null;
}

/** 次に来た人へ話すことを、多くても 2 つ選ぶ。この前話したことは、今回は話さない */
export function chooseRecollections(past: RabbitMemory, hour: number, random = Math.random, most = 2) {
  const all = recollectionsOf(past, hour).filter(({ id }) => !past.said.includes(id));
  const order = new Map(all.map(item => [item, random()]));
  return [...all].sort((a, b) => order.get(a)! - order.get(b)!).slice(0, most);
}
