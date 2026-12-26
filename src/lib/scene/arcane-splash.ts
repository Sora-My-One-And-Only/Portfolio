import { CALM, CHAPTERS, inside } from './arcane-sheet';

/**
 * 彩蛋がこぼす、水彩。章の部品の下のにじみ（arcane-notes.ts の spots）と同じく、紙のシェーダーが塗る。
 * ふいに広がり、しばらくとどまって、ゆっくり乾いて消える
 */
interface Splash { chapter: number; x: number; y: number; r: number; dye: number; turn: number; seed: number; wait: number; stay: number; age: number }
const all: Splash[] = [];
/** 広がりきるまでと、乾ききるまでの秒数 */
const SPREAD = 0.9, DRY = 3.6;
const { min, max } = Math;

/** こぼす。x・y・r は、章の左上から見た px。dye は、火・水・雷・風 */
export function pour(chapter: (typeof CHAPTERS)[number], x: number, y: number, r: number, dye: number, { wait = 0, stay = 3 } = {}) {
  const i = CHAPTERS.indexOf(chapter), own = inside(i), [u, v] = own.from(x, y);
  all.push({ chapter: i, x: u, y: v, r: r * own.size, dye, turn: Math.random() * 6, seed: Math.random() * 90, wait, stay, age: 0 });
}
let stepped = 0;
/** 時間を進める。動きを減らす設定では、景色の時計が止まっているので、ほんとうの時間で数える */
export function stepSplashes() {
  const now = performance.now(), dt = min(0.1, (now - stepped) / 1000);
  stepped = now;
  for (const one of all) one.age += dt;
  for (let i = all.length - 1; i >= 0; i--) if (all[i].age > all[i].wait + SPREAD + all[i].stay + DRY) all.splice(i, 1);
}
/** まだ、紙に残っているものがあるか */
export const spilling = () => all.length > 0;
/** いま、その章で見えているもの。grown は、どれだけ広がったか、faint は、どれだけ乾いて薄くなったか */
export const splashes = (chapter: number) => all.filter(one => one.chapter === chapter && one.age > one.wait).map(one => {
  const t = one.age - one.wait, out = CALM.matches ? 1 : 1 - (1 - min(1, t / SPREAD)) ** 4, dry = min(1, max(0, (t - SPREAD - one.stay) / DRY));
  return { ...one, grown: 0.8 * out, faint: dry * dry * (3 - 2 * dry) };
});
