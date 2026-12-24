import { echoOf, thump as jump } from '../knocks';
import type { Point } from '../pencil';
import { createBoard, type Board } from '../pencil-board';
import { createClock, type Kit, type Spot, type Temper } from './kit';

/** 手を止めてから、真似し始めるまで */
const PATIENCE_MS = 1700;
/** 合わせてこれだけ押すと、ほかの項目まで押しに行く */
const FULL = 8;
const cross = ({ x, y }: Spot, size: number): Point[][] => [[[x - size, y - size], [x + size, y + size]], [[x + size, y - size], [x - size, y + size]]];

/**
 * 真似をする。押している間は何も起きず、手を止めると、同じ所が、同じ調子で押されて、赤い印が付く。最後に 1 回だけ多く、いまのマウスのすぐ下を押す。
 * 押しすぎると、頼んでいない項目まで、順に押していく。
 */
export function mimic({ item, pointer, others, thump, done }: Kit): Temper {
  const board = createBoard(item);
  const clock = createClock();
  const elsewhere = new Set<Board>();
  let presses: (Spot & { at: number })[] = [];
  let [total, spread] = [0, false];
  let hold = () => {};

  const hit = (at: Spot, force: number) => {
    thump(force);
    jump(item, force, Math.round(at.x));
    board.draw(cross(at, 7).map((points, i) => ({ points, ms: 70, after: i * 80, colour: 'red' as const, width: 2.4 })));
  };
  const wander = () => {
    spread = true;
    others(false).filter(other => other !== item).slice(0, 5).forEach((other, i) => clock.later(700 + i * 520, () => {
      const [width, height] = [other.offsetWidth, other.offsetHeight];
      const mark = createBoard(other);
      elsewhere.add(mark);
      thump(0.55 + i * 0.1, other);
      jump(other, 0.8, i);
      const fade = mark.draw(cross({ x: width * (0.25 + Math.random() * 0.5), y: height * (0.3 + Math.random() * 0.4) }, 8).map((points, nth) => ({ points, ms: 70, after: nth * 80, colour: 'red' as const, width: 2.4 })));
      // 読みに来た人のものは、汚したままにしない。
      fade(1600, 2400);
      clock.later(4300, () => { mark.remove(); elsewhere.delete(mark); });
    }));
    clock.later(900, done);
  };
  const answer = () => {
    const mine = presses;
    presses = [];
    // 回を重ねるほど、先を急ぐ
    const pace = Math.max(0.55, 1 - total * 0.05);
    const beats = echoOf(mine.map(({ at }) => at)).map(at => at * pace);
    mine.slice(-beats.length).forEach((at, i) => clock.later(beats[i], () => hit(at, 0.7)));
    clock.later((beats.at(-1) ?? 0) + 900, () => {
      const here = pointer();
      if (total > 1 && here && here.x > 0 && here.y > 0 && here.x < item.offsetWidth && here.y < item.offsetHeight) hit(here, 1);
      if (total >= FULL && !spread) wander();
    });
  };
  const press = (at: Spot) => {
    total += 1;
    presses.push({ ...at, at: performance.now() });
    hold();
    hold = clock.later(PATIENCE_MS, answer);
  };
  return {
    touch: press,
    press,
    rest() {
      const at = { x: item.offsetWidth * (0.3 + Math.random() * 0.4), y: item.offsetHeight * 0.5 };
      board.draw(cross(at, 7).map(points => ({ points, colour: 'red' as const, width: 2.4 })));
    },
    refresh: board.refresh,
    remove() { clock.stop(); board.remove(); elsewhere.forEach(mark => mark.remove()); },
  };
}
