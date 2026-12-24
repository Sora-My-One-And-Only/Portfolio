import { gloomAt, type Gloom } from './lamp';
import { oddDepth, strangeAt } from './odd-depth';
import { pageDepth, watchDepth } from './page-depth';

/**
 * 訪問者が自分で起こしたことの積み重ね（0〜1）。鍵のかかった項目に触れるたびに増え、ページを開いている間は減らない。
 * 1 回ごとの変化は小さくし、気づいたときには、はじめより暗く、曲もおかしくなっている、という怖さにする。
 */
let level = 0;
const watchers = new Set<() => void>();
const breaths = new Set<(seconds: number) => void>();
/** いちばん積み重なったときに、画面の暗さと曲のおかしさへ足す分 */
export const DREAD_REACH = 0.25;

export const dreadNow = () => level;
export function addDread(amount: number) {
  level = Math.min(1, level + amount);
  watchers.forEach(watch => watch());
}
/** 表版を開き直したときは、積み重ねも最初からにする */
export function clearDread() {
  level = 0;
  watchers.forEach(watch => watch());
}

/** ページの深さと積み重ねを合わせた、いまの暗さを知らせる */
export const watchGloom = (gloom: Gloom, onChange: (value: number) => void) => watchLevel(() => gloomAt(gloom, pageDepth()), onChange);
/** 同じように、いまの曲のおかしさを知らせる。暗さより、ずっと遅れて始まる（lib/odd-depth.ts） */
export const watchStrange = (gloom: Gloom, onChange: (value: number) => void) => watchLevel(() => strangeAt(gloom, oddDepth(gloom), pageDepth()), onChange);

function watchLevel(measure: () => number, onChange: (value: number) => void) {
  const update = () => onChange(Math.min(1, measure() + DREAD_REACH * level));
  const stopWatching = watchDepth(update);
  watchers.add(update);
  return () => {
    watchers.delete(update);
    stopWatching();
  };
}

/** 奥で鳴っていた低い音と物音と心臓を、いっせいに止めて息をひそめる。曲だけは、そのまま流しておく（押すたびに途切れると、故障に聞こえるため）。静かになったこと自体が、何かが来る前触れになる */
export const holdBreath = (seconds: number) => breaths.forEach(hold => hold(seconds));
export function onBreath(hold: (seconds: number) => void) {
  breaths.add(hold);
  return () => { breaths.delete(hold); };
}
