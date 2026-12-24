import { doodle, ring, scrawl } from '../pencil';
import { createBoard } from '../pencil-board';
import { createClock, titleBox, type Kit, type Spot, type Temper } from './kit';

/** この回数で、項目がまるごと塗りつぶされる */
const FULL = 7;
/** マウスのあとをなぞる線は、この本数まで */
const TRAILS = 5;

/**
 * だれかが鉛筆を持っている。触れた所がぐるりと囲まれ、題名が消される。なでると、少し遅れて、通ったとおりに線が引かれる。
 * 押すほど荒く塗りつぶし、うさぎの顔が描かれ、最後は、2 つの目だけを残して真っ黒になる。
 */
export function scribble({ item, pointer, scratch, done }: Kit): Temper {
  const board = createBoard(item);
  const clock = createClock();
  const look = { x: 0, y: 0 };
  let [count, trails, full, erased] = [0, 0, false, false];
  let trail: { x: number; y: number }[] = [];
  let [face, wipe] = [null as Spot | null, () => {}];

  const strike = (ms: number) => {
    if (erased) return;
    erased = true;
    const box = titleBox(item);
    board.draw([{ points: scrawl({ ...box, y: box.y + box.height * 0.2, height: box.height * 0.6 }, 5.5), ms, width: 2.1 }]);
  };
  const glance = () => {
    const at = pointer();
    if (!face || !at) return;
    const [dx, dy] = [at.x - face.x, at.y - face.y];
    const far = Math.hypot(dx, dy) || 1;
    [look.x, look.y] = [(dx / far) * 3, (dy / far) * 3];
    board.redraw();
  };
  const cover = () => {
    full = true;
    const { offsetWidth: width, offsetHeight: height } = item;
    const size = Math.min(150, height * 0.7);
    wipe();
    board.boil(2600);
    scratch(2300, 1);
    [20, 15, 9].forEach((gap, i) => board.draw([{
      points: scrawl({ x: 0, y: 0, width, height }, gap, (i % 2 ? -1 : 1) * Math.min(height, width) * 0.6), ms: 700, after: i * 620, width: 4 + i * 2.2, alpha: 0.94, colour: i === 1 ? 'red' : 'ink',
    }]));
    clock.later(2100, () => {
      face = { x: width / 2, y: height / 2 };
      item.dataset.blackened = '';
      board.draw(doodle(width / 2, height / 2, size).eyes.map(points => ({ points, ms: 240, colour: 'red' as const, width: 2.6, shift: look })));
      glance();
      done();
    });
  };

  return {
    touch({ x, y }) {
      clock.later(1100, () => {
        const wide = Math.min(46, item.offsetHeight * 0.34);
        scratch(620, 0.5);
        board.draw([{ points: ring(x, y, wide * 1.15, wide * 0.8), ms: 620, colour: 'red', width: 2 }]);
      });
      clock.later(2300, () => { scratch(700, 0.75); strike(700); });
    },
    press({ x, y }) {
      if (full) return;
      count += 1;
      if (count >= FULL) return cover();
      const wide = 26 + count * 15;
      const ms = 420 - count * 30;
      scratch(ms, 0.4 + count * 0.08);
      board.boil(ms + 260);
      strike(300);
      board.draw([{ points: scrawl({ x: x - wide / 2, y: y - wide * 0.25, width: wide, height: wide * 0.5 }, 8 - count * 0.6), ms, width: 1.6 + count * 0.3, colour: count % 3 === 2 ? 'red' : 'ink' }]);
      if (count !== 4) return;
      // 押している手を見上げる顔が、ひとりでに描かれる
      clock.later(500, () => {
        const size = Math.min(item.offsetHeight * 0.62, 130);
        face = { x: item.offsetWidth - size, y: item.offsetHeight / 2 };
        const { body, eyes } = doodle(face.x, face.y, size);
        scratch(900, 0.6);
        wipe = board.draw([...body.map((points, i) => ({ points, ms: 300, after: i * 260 })), ...eyes.map(points => ({ points, ms: 120, after: 800, colour: 'red' as const, shift: look }))]).bind(null, 200);
        glance();
      });
    },
    move(at) {
      glance();
      if (full || trails >= TRAILS || at.x < 0 || at.y < 0 || at.x > item.offsetWidth || at.y > item.offsetHeight) return;
      const last = trail.at(-1);
      if (!last || Math.hypot(at.x - last.x, at.y - last.y) > 7) trail.push(at);
      if (trail.length < 26) return;
      const points = trail.map(({ x, y }) => [x, y] as const);
      trail = [];
      trails += 1;
      clock.later(900, () => {
        if (full) return;
        scratch(520, 0.3);
        board.draw([{ points, ms: 520, width: 1.2, alpha: 0.6 }]);
      });
    },
    rest() { strike(0); },
    refresh: board.refresh,
    remove() { clock.stop(); board.remove(); delete item.dataset.blackened; },
  };
}
