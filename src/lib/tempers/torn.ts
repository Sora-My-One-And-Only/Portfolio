import { createTear } from '../tear';
import { createClock, type Kit, type Temper } from './kit';

const FULL = 6;

/**
 * 信号が裂ける。押した高さから横へ割れ、つながりきらずに残る。スクロールすると、勢いのぶんだけ流れる。
 * 押すほど、裂け目に隣の項目が見えるようになり、最後は、隣とそっくり同じ項目になっている。
 */
export function torn({ item, others, crackle, done }: Kit): Temper {
  const tall = item.offsetHeight;
  const tear = createTear(item, tall < 60 ? 4 : 7);
  const clock = createClock();
  let count = 0;
  /** 最後の乱れの途中。ここで押されて乱れ直すと、すり替わる所まで行き着かない */
  let closing = false;
  let twin: HTMLElement | null = null;
  // 似た大きさのものが隣に並んでいるほうが、見まちがいに見える。
  const donor = () => twin ??= others(false).filter(other => other !== item && Math.abs(other.offsetHeight - item.offsetHeight) < 40 && Math.abs(other.offsetWidth - item.offsetWidth) < 40)[0] ?? null;
  const shake = (y: number, force: number, ms: number, after: () => void) => {
    crackle(Math.min(1, 0.45 + force / 90));
    tear.burst(y / item.offsetHeight, force, ms, after);
  };
  return {
    touch({ y }) {
      // 続けて押した人には、もう押した分の乱れが起きている。遅れて乱れ直すと、最後の乱れまで断ち切って、すり替わらないまま止まる。
      clock.later(480, () => { if (!count) shake(y, 34, 520, () => tear.leave(1, 9)); });
    },
    press({ y }) {
      if (closing) return;
      if (count >= FULL) return shake(y, 20, 320, () => {});
      count += 1;
      if (count < FULL) {
        tear.leave(Math.min(5, count + 1), 7 + count * 3, Math.max(0, count - 1), donor);
        return shake(y, 26 + count * 12, 360 + count * 60, () => {});
      }
      closing = true;
      shake(y, 120, 1300, () => {
        closing = false;
        tear.leave(1, 6, donor() ? Infinity : 0, donor);
        done();
      });
    },
    scroll(by) { tear.drag(Math.max(-26, Math.min(26, by * 0.35))); },
    rest() { tear.leave(1, 10); },
    refresh() { tear.refresh(donor); },
    remove() { clock.stop(); tear.remove(); },
  };
}
