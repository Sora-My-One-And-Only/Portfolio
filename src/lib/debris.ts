import { createBlob } from './blob';
import { remPx } from './rem';
import { NEAR_SECONDS, READ_SECONDS, createMelt, splitPieces } from './melt';

/**
 * 溶けてはがれた本文のかけらが、訪問者の見ている画面を、上から下へ流れ落ちていく。
 * 本文そのものは、最後の問いよりずっと上にあって、下にいる人には溶けている所が見えない。
 * そこで、実際の見出し・カード・写真を写し取り、溶けかけの姿のまま、画面の上の端から落とす。四角い板に見えないよう、液体のかたまりの形に切り抜く（lib/blob.ts）。
 */

/** 1 つ目が落ちてくる時刻（秒）。しずくに気づいたころに、見覚えのあるものが落ちてくる */
export const FIRST_FALL = READ_SECONDS + 6;
/** 次の 1 つまでの間（秒）。はじめと、見ている画面が溶け始めるころ */
const RARE = 5;
const OFTEN = 1.7;
/** 同時に落ちている数。フィルターが重いので、狭い画面（スマホ）では減らす */
export const MOST_FALLING = 4;
export const MOST_FALLING_NARROW = 2;
/** 落ちる速さ（px／秒）と、そこへ近づくまでの重さ（秒） */
const SPEEDS = [75, 125] as const;
const WEIGHT = 1.6;
/** 画面に入ってきたときに、もう垂れている長さと、いちばん長く垂れたとき（px） */
const HANGING = 24;
const LONGEST = 115;
const STRETCH = 10;
/** これより大きいものは、画面をふさぐので落とさない。小さすぎるものは、何が落ちたのか分からない（上限は rem、下限は px） */
const TALLEST = 420 / 16;
const SMALLEST = [70, 18] as const;

/** seconds の時点での、次の 1 つまでの間（秒） */
export function fallGap(seconds: number) {
  if (seconds < FIRST_FALL) return Infinity;
  const p = Math.min(1, (seconds - FIRST_FALL) / (NEAR_SECONDS - FIRST_FALL));
  return RARE + (OFTEN - RARE) * p;
}

/** 落ち始めて seconds 秒後の、落ちた距離と垂れた長さ（px） */
export const fallAt = (seconds: number, speed: number) => ({
  y: (speed * seconds * seconds) / (seconds + WEIGHT),
  drop: Math.min(LONGEST, HANGING + STRETCH * seconds),
});

/** 落とせるものを、本文の中から選ぶ。画面より上にあるものだけ（目の前にあるものと、同じものが落ちてこないように） */
export function findDebris(parts: readonly HTMLElement[]) {
  return parts.flatMap(part => splitPieces(part).pieces).filter((element) => {
    const { width, height, bottom } = element.getBoundingClientRect();
    const told = element instanceof HTMLImageElement || element.querySelector('img') || element.textContent?.trim();
    return told && bottom < 0 && height <= TALLEST * remPx() && width >= SMALLEST[0] && height >= SMALLEST[1] && !element.closest('.sr-only');
  });
}

export interface Falling { step: (dt: number, draws: boolean) => boolean; remove: () => void }

/** source の写しを layer（ページ全体に重ねた箱）に置いて落とす。step は、画面の下へ抜けたら false を返す */
export function dropDebris(source: HTMLElement, layer: HTMLElement): Falling {
  const { left, width, height } = source.getBoundingClientRect();
  const copy = source.cloneNode(true) as HTMLElement;
  // 溶けている途中の本文から写すので、そちらのフィルターは持ち込まない。
  for (const element of [copy, ...copy.querySelectorAll<HTMLElement>('*')]) {
    element.removeAttribute('id');
    if (element.style?.filter) element.style.filter = '';
    // カードの地の色と枠を残すと、薄い板が落ちてきたように見える。文字と絵だけを流す。
    if (!(element instanceof HTMLImageElement) && !element.matches('button, a')) Object.assign(element.style, { background: 'none', borderColor: 'transparent', boxShadow: 'none' });
  }
  Object.assign(copy.style, { position: 'static', zIndex: '', margin: '0', width: `${width}px`, height: `${height}px`, transform: 'none', translate: 'none' });
  const box = document.createElement('div');
  box.className = 'omote-debris';
  Object.assign(box.style, { left: `${left}px`, width: `${width}px`, height: `${height}px` });
  box.append(copy);
  layer.append(box);
  const melt = createMelt(copy, true);
  const outline = createBlob(width, height);
  const speed = SPEEDS[0] + Math.random() * (SPEEDS[1] - SPEEDS[0]);
  // 垂れた先が、ちょうど画面の上の端にかかる所から始める。ページに置くので、スクロールすると本文と一緒に動く。
  const from = window.scrollY - height - HANGING * 2;
  let seconds = 0;
  return {
    step(dt, draws) {
      seconds += dt;
      const { y, drop } = fallAt(seconds, speed);
      box.style.transform = `translate3d(0, ${(from + y).toFixed(1)}px, 0)`;
      if (draws) {
        melt.draw({ drop, faded: Math.min(0.3, seconds * 0.02) });
        box.style.clipPath = `path("${outline(drop)}")`;
      }
      return from + y < window.scrollY + window.innerHeight;
    },
    remove() {
      melt.remove();
      box.remove();
    },
  };
}
