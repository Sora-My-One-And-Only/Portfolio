import { read, write } from './reader-storage';
import { watchDepth } from './page-depth';

/**
 * 最後の問いを断りきった人にだけ、1 回だけ見せる悪夢。お礼を言われたあと、上へ戻るほど画面が赤くなり、表紙のうさぎが別のものになっている。
 * 読み込み直しても、答え直そうとしても続き、ENDURES 回目で何もなかったように終わる。そのあとは二度と起きない。
 * 途中でタブを閉じた人にも続きを見せ、終わった人には二度と見せないよう、タブではなく端末に覚えておく。
 */
export interface Nightmare {
  /** before：まだ / during：悪夢の中 / over：もう済んだ */
  state: 'before' | 'during' | 'over';
  /** 抜け出そうとした回数（読み込み直しと、答え直しの合計） */
  tries: number;
}

/** この回数だけ抜け出そうとすると終わる。1 回目で終わると、ただの演出だと思われてしまう */
export const ENDURES = 3;

/** 画面がこわれてから、真っ暗になるまで（ミリ秒。styles/omote-dread.css の omote-uncensor の黒い所）。画面の中身は、この間に入れ替える */
export const DARK_MS = 340;

/** 抜け出そうとするたびに 1 つ進む */
export function struggle({ state, tries }: Nightmare): Nightmare {
  if (state !== 'during') return { state, tries };
  return tries + 1 >= ENDURES ? { state: 'over', tries: 0 } : { state, tries: tries + 1 };
}

const KEY = 'omote-nightmare';
export function readNightmare(): Nightmare {
  const stored = read(KEY);
  if (stored === 'over') return { state: 'over', tries: 0 };
  return stored ? { state: 'during', tries: Number(stored) || 0 } : { state: 'before', tries: 0 };
}
export const saveNightmare = ({ state, tries }: Nightmare) => write(KEY, state === 'during' ? String(tries) : state === 'over' ? 'over' : '');

let woken: Nightmare | undefined;
let ended = false;
/** ページを開いた。悪夢の途中なら、読み込み直しも 1 回と数える（何度呼ばれても、数えるのは 1 回の読み込みで 1 回だけ） */
export function wakeUp() {
  if (woken) return readNightmare();
  const before = readNightmare();
  woken = struggle(before);
  ended = before.state === 'during' && woken.state === 'over';
  if (woken.state !== 'before') saveNightmare(woken);
  return woken;
}
/** このページを開いたこと（読み込み直し）で、悪夢が終わったか */
export const endedByReload = () => ended;

/** 断りきった所（from）から、どれだけ上へ戻ったか（0〜1）。読み込み直した人には、どこから戻ったかが無いので、はじめから 1 */
export const ascent = (from: number, y: number) => (from > 0 ? Math.min(1, Math.max(0, 1 - y / from)) : 1);

/** 戻った分を知らせる。一度赤くなったら、下へ引き返しても薄れない */
export function watchAscent(from: number, onChange: (value: number) => void) {
  let most = 0;
  return watchDepth(() => {
    most = Math.max(most, ascent(from, window.scrollY));
    onChange(most);
  });
}
