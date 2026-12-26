import type { Locale } from '../../../content/interface-copy';
import type { AstroTitle } from '../../../content/world-words/astro';

/** 画面の部品（React）と、星球の場面とで、受け渡すもの。画面が書き、場面が読む */
export const deck = {
  /** 表紙に積む字 */
  title: { rows: [], hide: 0 } as AstroTitle, locale: 'ja' as Locale,
  /** 作品の並びの、いまの位置（小数）と、指で押しているか、指しているとなりのカプセル（なければ -1） */
  at: 0, pressed: false, over: -1,
  /** 記事の並びの、いまの番号と、大きな顔に映す絵 */
  article: 0, covers: [] as string[],
  /** 連絡のボタンに触れているか。プロフィールの章で、ケーブルの先を引いている量（0〜1） */
  calling: false, tug: 0,
  /** もう見つけた、走り去ったロボット。ページを開いている間だけ覚えていて、お礼の章で並んで待つ */
  found: new Set<string>(),
};

type Cue = 'burst' | 'shut' | 'find' | 'cheer' | 'hop' | 'whirl';
const heard = new Set<(cue: Cue, value: number | string) => void>();
/** 画面から場面へ、1 回だけの合図を送る（カプセルを割る・閉じる・見つけた・喜ぶ・跳ねる・勢いよく回す） */
export const cue = (name: Cue, value: number | string = 0) => heard.forEach(one => one(name, value));
export function onCue(listen: (cue: Cue, value: number | string) => void) { heard.add(listen); return () => { heard.delete(listen); }; }

/** 走り去ったロボットを見つけた。その子が、跳び上がって喜ぶ */
export function spot(id: string) { if (deck.found.has(id)) return; deck.found.add(id); cue('cheer', id); }
