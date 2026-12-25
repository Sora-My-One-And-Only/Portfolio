import { PAGE_FX_WORDS } from '../../content/omote/page-fx';
import { arrivedAt } from '../omens';
import { atCover } from '../omote';
import { doodle, type Point } from '../pencil';
import { createBoard, type Stroke } from '../pencil-board';
import { blocksOf, inSight, partsOf, unitsOf, type Block } from './blocks';
import { between, createClock, createPane, type PageFx, type PageKit, type Spot } from './kit';
import { createOutline } from './outline';

/** 送るのが止まったとみなすまで（ミリ秒） */
const SETTLED_MS = 110;
/** 下描きを引き終わるまで・最初の 1 つが線画になるまで・1 つずつの間・線画でいる間 */
const FRAME_MS = 520;
const FIRST_MS = 820;
const STEP_MS = 75;
const LINES_MS = 760;
/** 余白の書きこみが、消されるまで */
const MEMO_MS = 2300;
/** 下描きの線の数。これより多いと、描くのが追いつかない */
const MOST_BLOCKS = 170;
/** 1 つだけ、色が塗られないまま残る。指すか、これだけ経つと元に戻る */
const FORGOTTEN_MS = 9000;
/** 何が起きても、これだけ経ったら元に戻す */
const LIMIT_MS = 14_000;
/** 引いた線が、画面の高さのこれだけ流れたら、描き終わるのを待たずに仕上げる */
const HURRY = 0.3;

const jitter = (by: number) => between(-by, by);
const line = (from: Point, to: Point): Point[] => [from, [(from[0] + to[0]) / 2 + jitter(1.4), (from[1] + to[1]) / 2 + jitter(1.4)], to];

/** 1 つの場所の、下描き。枠は端が行き過ぎた 4 本、絵は × を足した枠、文字は波線 */
function sketch({ kind, x, y, width, height }: Block): Point[][] {
  if (kind === 'line') {
    const count = Math.max(3, Math.round(width / 9));
    const [middle, tall] = [y + height * 0.55, Math.min(7, height * 0.2)];
    return [Array.from({ length: count + 1 }, (_, i) => [x + (width * i) / count, middle + (i % 2 ? tall : -tall) * between(0.5, 1)] as const)];
  }
  const over = () => between(3, 13);
  const frame = [
    line([x - over(), y + jitter(2)], [x + width + over(), y + jitter(2)]),
    line([x + width + jitter(2), y - over()], [x + width + jitter(2), y + height + over()]),
    line([x + width + over(), y + height + jitter(2)], [x - over(), y + height + jitter(2)]),
    line([x + jitter(2), y + height + over()], [x + jitter(2), y - over()]),
  ];
  return kind === 'box' ? frame : [...frame, line([x, y], [x + width, y + height]), line([x + width, y], [x, y + height])];
}

/**
 * 勢いよく送った人が、まだ描き終わっていないページに着く。
 * 流れてくる間は白紙で、止まったとたん、鉛筆で枠が引かれ、線画になり、色が付いて、いつものページになる。ヘッダーも例外ではない。
 * 描いているだれかに追いついてしまった、と思わせる。その間だけ、訪問者のマウスも鉛筆になり、動かすと線が残る。
 */
export function draft({ root, locale, round, pointer, scratch, done }: PageKit): PageFx {
  const { pane, remove: unpane } = createPane('draft');
  const clock = createClock();
  const paper = document.createElement('div');
  paper.className = 'omote-page-fx__paper';
  pane.append(paper);
  const board = createBoard(paper, 0);
  const wipeFilter = createOutline(pane);
  const hidden = new Set<HTMLElement>();
  const lined = new Set<HTMLElement>();
  const look = { x: 0, y: 0 };
  let [settleTimer, settledAt, coloured, over] = [0, -1, false, false];
  let face: Spot | null = null;
  let trail: Point[] = [];
  const sheet = root.querySelector<HTMLElement>('.omote-sheet');
  const scrollTop = () => (sheet ? sheet.scrollTop : window.scrollY);

  const conceal = () => unitsOf(root, 1.2).forEach(unit => {
    if (hidden.has(unit)) return;
    hidden.add(unit);
    unit.dataset.undrawn = '';
  });
  const reveal = (unit: HTMLElement) => { hidden.delete(unit); delete unit.dataset.undrawn; };
  const colour = (unit: HTMLElement) => { lined.delete(unit); delete unit.dataset.outlined; };

  function finish(seen = true) {
    if (over) return;
    remove();
    done(seen);
  }
  function remove() {
    over = true;
    clock.stop();
    window.clearTimeout(settleTimer);
    window.removeEventListener('scroll', onScroll, true);
    root.removeEventListener('pointerover', onOver);
    hidden.forEach(reveal);
    lined.forEach(colour);
    wipeFilter();
    board.remove();
    unpane();
  }

  /** 余白の書きこみ。いま起きていることが、先に描きこまれている */
  function annotate(at: Spot) {
    const words = PAGE_FX_WORDS[locale].memos;
    const note = document.createElement('p');
    note.className = 'omote-page-fx__memo';
    note.textContent = words[(round - 1) % words.length](new Date().toTimeString().slice(0, 5), arrivedAt());
    note.style.left = `${Math.min(window.innerWidth - 320, Math.max(20, at.x + 44))}px`;
    note.style.top = `${Math.min(window.innerHeight - 90, Math.max(96, at.y - 84))}px`;
    paper.append(note);
    const box = note.getBoundingClientRect();
    const [tail, tip]: [Point, Point] = [[box.left - 4, box.top + box.height * 0.7], [at.x + 14, at.y - 4]];
    const arrow = board.draw([
      { points: [tail, [(tail[0] + tip[0]) / 2 - 4, tail[1] + 10], tip], ms: 260, after: 260, colour: 'red' },
      { points: [[tip[0] + 10, tip[1] - 9], tip, [tip[0] + 13, tip[1] + 3]], ms: 120, after: 500, colour: 'red' },
    ]);
    clock.later(MEMO_MS, () => { note.dataset.gone = ''; arrow(250); });
  }

  function settle() {
    if (settledAt >= 0) return;
    settledAt = scrollTop();
    // 画面の外で隠したものは、だれも見ていないうちに戻しておく。
    hidden.forEach(unit => { if (!inSight(unit, 0.15)) reveal(unit); });
    conceal();
    const units = [...hidden].filter(unit => inSight(unit)).sort((a, b) => {
      const [one, two] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
      return one.top - two.top || one.left - two.left;
    });
    // 表紙へ戻る途中だった。表紙のうさぎは、描き直さない。
    if (!units.length || (!sheet && atCover())) return finish(false);
    const parts = partsOf(root);
    const step = Math.min(STEP_MS, 1300 / units.length);
    let left = MOST_BLOCKS;
    let canvas: Block | null = null;
    scratch(FRAME_MS + 500, 0.85);
    const erasers = units.map((unit, i) => {
      const blocks = blocksOf(unit).filter(({ y, height }) => y < window.innerHeight && y + height > 0).slice(0, Math.max(0, left));
      left -= blocks.length;
      const strokes = blocks.flatMap((block): Stroke[] => {
        if (block.kind === 'picture' && block.width * block.height > (canvas ? canvas.width * canvas.height : 14_000)) canvas = block;
        const after = Math.min(260, i * 16) + between(0, 90);
        return sketch(block).map((points, n) => ({ points, ms: block.kind === 'line' ? 200 : 130, after: after + n * 38, width: block.kind === 'line' ? 1.1 : 1.5, alpha: block.kind === 'line' ? 0.6 : 0.85 }));
      });
      return board.draw(strokes);
    });
    board.boil(FIRST_MS + units.length * step + LINES_MS);
    const here = pointer() ?? { x: window.innerWidth * 0.5, y: window.innerHeight * 0.42 };
    annotate(here);

    // 2 回目からは、絵の入るはずの枠に、うさぎがいる。色が付くと、もういない。
    let shoo = (_ms: number, _wait?: number) => {};
    if (round > 1) {
      const { x, y, width, height } = canvas ?? { x: window.innerWidth * 0.3, y: window.innerHeight * 0.25, width: window.innerWidth * 0.4, height: window.innerHeight * 0.5 };
      face = { x: x + width / 2, y: y + height * 0.56 };
      const { body, eyes } = doodle(face.x, face.y, Math.min(width * 0.62, height * 0.78) * (round > 2 ? 1.25 : 1));
      shoo = board.draw([
        ...body.map((points, i) => ({ points, ms: 200, after: 420 + i * 120, width: 2.4 })),
        ...eyes.map(points => ({ points, ms: 90, after: 820, width: 2.4, colour: round > 2 ? 'red' as const : 'ink' as const, shift: look })),
      ]);
      watch(here);
    }

    /** 最後まで色が付かない 1 つ。文章だと読めなくなるので、絵のあるものから選ぶ */
    const forgotten = units.filter(unit => unit.querySelector('img') && !parts[0]?.contains(unit)).at(-1);
    units.forEach((unit, i) => {
      const at = FIRST_MS + i * step;
      clock.later(at, () => {
        lined.add(unit);
        unit.dataset.outlined = '';
        reveal(unit);
        erasers[i](260);
      });
      if (unit !== forgotten) clock.later(at + LINES_MS + between(0, 200), () => colour(unit));
    });
    const end = FIRST_MS + units.length * step + LINES_MS + 220;
    shoo(140, end - 260);
    clock.later(end, () => {
      coloured = true;
      face = null;
      delete document.documentElement.dataset.pageFx;
      hidden.forEach(reveal);
      if (!forgotten) return finish();
      clock.later(FORGOTTEN_MS, () => finish());
    });
  }

  function watch({ x, y }: Spot) {
    if (!face) return;
    const [dx, dy] = [x - face.x, y - face.y];
    const far = Math.hypot(dx, dy) || 1;
    [look.x, look.y] = [(dx / far) * 7, (dy / far) * 7];
    board.redraw();
  }
  function onScroll() {
    if (settledAt < 0) {
      conceal();
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, SETTLED_MS);
      return;
    }
    const by = scrollTop() - settledAt;
    paper.style.transform = `translateY(${-by}px)`;
    if (Math.abs(by) > window.innerHeight * HURRY && !coloured) finish();
  }
  function onOver({ target }: PointerEvent) {
    if (!coloured || !(target instanceof Node)) return;
    if ([...lined].some(unit => unit.contains(target))) finish();
  }

  conceal();
  window.addEventListener('scroll', onScroll, { capture: true, passive: true });
  root.addEventListener('pointerover', onOver);
  settleTimer = window.setTimeout(settle, SETTLED_MS);
  clock.later(LIMIT_MS, () => finish());

  return {
    remove,
    quiet: () => coloured,
    move(at) {
      watch(at);
      if (settledAt < 0 || coloured) return;
      const y = at.y + (scrollTop() - settledAt);
      const last = trail.at(-1);
      if (last && Math.hypot(at.x - last[0], y - last[1]) < 5) return;
      trail.push([at.x, y]);
      if (trail.length < 6) return;
      board.draw([{ points: trail, width: 2 }])(700, 1100);
      trail = trail.slice(-1);
    },
  };
}
