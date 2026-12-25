import { EYE_RADIUS, EYES, HEAD } from '../mark-shape';
import { doodle, scrawl as sweep } from '../pencil';
import { createBoard } from '../pencil-board';
import { createClock, createPane, type PageFx, type PageKit, type Spot } from './kit';

/** 項目が塗り終わって、終わったと思わせる間・画面ぜんたいが塗りつぶされるまでの段と、1 段の長さ（ミリ秒） */
const HOLD_MS = 650;
const STAGES = 4;
const STAGE_MS = 560;
const STARE_MS = 1700;
const WIPE_MS = 420;

/**
 * 項目を塗りつぶしていた鉛筆が、止まらない。項目の外へ、隣のカードへ、ヘッダーへ、画面の端まで塗っていく。
 * 塗り終わると、その真ん中で赤い目が 2 つ、マウスを見ている。押していたのは項目ではなく、紙のほうだった、と分かる。
 */
export function scrawl({ pointer, scratch, done }: PageKit, item: HTMLElement): PageFx {
  const { pane, remove: unpane } = createPane('scrawl');
  const clock = createClock();
  const board = createBoard(pane, 0);
  const [wide, tall] = [window.innerWidth, window.innerHeight];
  const box = item.getBoundingClientRect();
  const look = { x: 0, y: 0 };
  const face: Spot = { x: wide / 2, y: tall * 0.5 };
  let over = false;
  const wipes: ReturnType<typeof board.draw>[] = [];

  clock.later(HOLD_MS, () => scratch(STAGES * STAGE_MS + 200, 1));
  board.boil(HOLD_MS + STAGES * STAGE_MS + STARE_MS);
  for (let i = 1; i <= STAGES; i++) {
    // だんだん大きく広がり、最後は画面の端を越える。
    const grown = (i / STAGES) ** 1.5;
    const [left, top] = [box.left * (1 - grown) - 24 * grown, box.top * (1 - grown) - 24 * grown];
    const [right, bottom] = [box.right + (wide + 24 - box.right) * grown, box.bottom + (tall + 24 - box.bottom) * grown];
    const area = { x: left, y: top, width: right - left, height: bottom - top };
    const lean = (i % 2 ? 1 : -1) * Math.min(area.width, area.height) * 0.45;
    const gap = Math.max(20, area.width / 34);
    const after = HOLD_MS + (i - 1) * STAGE_MS;
    // 先に、地の色で太く塗って下のものを消し、その上から鉛筆の線を重ねる。文字が透けて残ると、ただの落書きに見える。
    wipes.push(board.draw([
      { points: sweep(area, gap, lean), ms: STAGE_MS, after, colour: 'paper', width: gap * 1.7, alpha: 1 },
      // 明るい線と暗いすき間が、くっきりした縞になって画面を埋めると、光に敏感な人にはつらい。薄い線を幅広く重ねて、鉛筆の芯の灰色にならす。
      { points: sweep(area, gap * 0.7, lean), ms: STAGE_MS, after: after + 40, width: gap * 0.62, alpha: 0.16 },
      { points: sweep(area, gap * 0.9, -lean * 0.7), ms: STAGE_MS, after: after + 90, width: gap * 0.5, alpha: 0.13 },
      { points: sweep(area, gap * 0.8, lean * 1.1), ms: STAGE_MS, after: after + 60, width: 2, alpha: 0.42 },
      { points: sweep(area, gap * 1.7, -lean * 0.8), ms: STAGE_MS, after: after + 120, colour: 'red', width: 1.8, alpha: i % 2 ? 0.3 : 0.6 },
    ]));
    // 次の段に覆われた線は、もう見えない。残しておくと、描き直すのが重くなる。
    if (i > 1) wipes[i - 2](1, after + STAGE_MS);
  }
  const covered = HOLD_MS + STAGES * STAGE_MS + 160;
  const watch = (at: Spot) => {
    const [dx, dy] = [at.x - face.x, at.y - face.y];
    const far = Math.hypot(dx, dy) || 1;
    [look.x, look.y] = [(dx / far) * 20, (dy / far) * 14];
    board.redraw();
  };
  clock.later(covered, () => {
    const size = Math.min(tall * 0.95, wide * 0.8);
    const { eyes } = doodle(face.x, face.y, size);
    // 目の中は塗り残しにして、線に紛れないようにする。
    wipes.push(board.draw(EYES.map(({ x, y }, i) => {
      const at = [face.x + (x - HEAD.x) * (size / 60), face.y + (y - HEAD.y) * (size / 60)] as const;
      return { points: [at, [at[0] + 1, at[1]]], after: i * 120, colour: 'paper' as const, width: EYE_RADIUS * 2.5 * (size / 60), alpha: 1, shift: look };
    })));
    wipes.push(board.draw(eyes.map((points, i) => ({ points, ms: 150, after: i < 3 ? 40 : 160, colour: 'red' as const, width: 9, alpha: 1, shift: look }))));
    const at = pointer();
    if (at) watch(at);
  });
  clock.later(covered + STARE_MS, () => wipes.slice(STAGES - 1).forEach(wipe => wipe(WIPE_MS)));
  clock.later(covered + STARE_MS + WIPE_MS, () => { remove(); done(); });

  function remove() {
    if (over) return;
    over = true;
    clock.stop();
    board.remove();
    unpane();
  }
  return { remove, move: watch };
}
