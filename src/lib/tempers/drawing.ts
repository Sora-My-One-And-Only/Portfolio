import { doodle, scrawl } from '../pencil';
import { createBoard } from '../pencil-board';
import { createClock, type Kit, type Spot, type Temper } from './kit';

/** 戻るたびの、顔の大きさ（項目の、短いほうの辺に対して）。最後は、項目からはみ出すほど近い */
const SIZES = [0.26, 0.46, 0.78, 1.35] as const;

/**
 * 触れても、何も起きない。離れて、戻ってくると、隅に小さな落書きがある。離れるたびに近づいて、最後は顔だけで項目が埋まる。
 * 見ている間は決して動かず、目だけがマウスを追う。押すと、あわてて塗り消されるが、次に戻ると、また別の所にいる。
 */
export function drawing({ item, pointer, scratch, done }: Kit): Temper {
  const board = createBoard(item, 0);
  const clock = createClock();
  const look = { x: 0, y: 0 };
  let [stage, face, size, restless] = [0, null as Spot | null, 0, 0];
  let clear: (ms: number, wait?: number) => void = () => {};

  function appear(side = Math.random() < 0.5) {
    const { offsetWidth: width, offsetHeight: height } = item;
    clear(0);
    size = Math.min(height, width * 1.15) * SIZES[Math.min(stage, SIZES.length - 1)];
    const last = stage >= SIZES.length - 1;
    face = last ? { x: width / 2, y: height * 0.55 } : { x: side ? width - size * 0.75 - 8 : width * (0.4 + Math.random() * 0.2), y: height - size * 0.62 };
    const { body, eyes } = doodle(face.x, face.y, size);
    const width2 = 1.3 + stage * 0.5;
    clear = board.draw([...body.map(points => ({ points, width: width2 })), ...eyes.map(points => ({ points, width: width2, shift: look, colour: last ? 'red' as const : 'ink' as const }))]);
    stage += 1;
  }
  const glance = () => {
    const at = pointer();
    if (!face || !at) return;
    const far = Math.hypot(at.x - face.x, at.y - face.y) || 1;
    [look.x, look.y] = [((at.x - face.x) / far) * size * 0.035, ((at.y - face.y) / far) * size * 0.035];
    board.redraw();
  };
  return {
    touch() {},
    press({ x, y }) {
      if (face) {
        const box = { x: face.x - size * 0.6, y: face.y - size * 0.55, width: size * 1.2, height: size * 1.1 };
        scratch(560, 0.8);
        board.boil(700);
        const cover = board.draw([{ points: scrawl(box, 6), ms: 560, width: 3, alpha: 0.95 }]);
        clear(260, 420);
        cover(900, 1100);
        face = null;
        return;
      }
      // 何も起きないと思って押し続ける人には、押した所に、小さく描いて見せる。
      restless += 1;
      if (restless % 4) return;
      size = Math.min(44, item.offsetHeight * 0.5);
      face = { x, y };
      const { body, eyes } = doodle(x, y, size);
      scratch(700, 0.45);
      clear = board.draw([...body, ...eyes].map((points, i) => ({ points, ms: 110, after: i * 80, width: 1.3 })));
    },
    move: glance,
    unseen() {
      if (stage >= SIZES.length) return;
      appear();
      glance();
      if (stage === SIZES.length) clock.later(400, done);
    },
    rest() { appear(true); },
    refresh: board.refresh,
    remove() { clock.stop(); board.remove(); },
  };
}
