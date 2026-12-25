import { soundFX } from '../sound';
import { CUE } from './cue';

/**
 * 彩蛋（場面の中に隠した、押すと何か起きる物）の、画面の部品と場面のやりとり。
 * 部品（components/worlds/Egg.tsx）が「押した・指した」を書き、場面（lib/stage/<世界>/）が読んで動かす。
 * 場面は、いま何が起きているかを tell で知らせ、部品（字幕や、拾った物）が受け取る
 */
const pokes = new Map<string, number>();
const voices = new Map<string, readonly string[]>();
const pointed = new Set<string>();
const news = new Map<string, string>();
const ears = new Set<() => void>();

export function poke(name: string) {
  pokes.set(name, (pokes.get(name) ?? 0) + 1);
  CUE.turns++;
}
/** 前に尋ねてからの間に、押された回数を返すものを作る。sounds は、押すと鳴る音の名前（指されたときに読んでおく） */
export function poked(name: string, ...sounds: string[]) {
  voices.set(name, sounds);
  let seen = pokes.get(name) ?? 0;
  return () => {
    const all = pokes.get(name) ?? 0, fresh = all - seen;
    seen = all;
    return fresh;
  };
}

export function point(name: string, on: boolean) {
  if (on) { pointed.add(name); soundFX.prepareEggs(voices.get(name) ?? []); } else pointed.delete(name);
  CUE.turns++;
}
export const isPointed = (name: string) => pointed.has(name);

/** 画面の部品から場面へ送る、ひとこと（どのキーを打ったか、など）。届いた順に、1 度だけ読まれる */
const post = new Map<string, string[]>();
export function send(name: string, word: string) {
  // 読む場面が止まっている間は、ためこまない
  post.set(name, [...(post.get(name) ?? []), word].slice(-8));
  CUE.turns++;
}
export const mail = (name: string) => post.get(name)?.splice(0) ?? [];

export function tell(name: string, word: string) {
  if (told(name) === word) return;
  news.set(name, word);
  for (const ear of ears) ear();
}
export const told = (name: string) => news.get(name) ?? '';
export function listen(ear: () => void) {
  ears.add(ear);
  return () => { ears.delete(ear); };
}

/** 動きを減らす設定。大きく動く彩蛋は、形だけを変える */
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 動きを減らす設定で景色を止めてある人にも、彩蛋が動いている間は、描き続ける */
export const keepDrawing = () => { CUE.turns++; };
