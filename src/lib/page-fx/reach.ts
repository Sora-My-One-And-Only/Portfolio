import { PAGE_FX_WORDS } from '../../content/omote/page-fx';
import type { Point } from '../pencil';
import { createBoard, type Stroke } from '../pencil-board';
import { setTabIcon } from '../tab-icon';
import { unitsOf } from './blocks';
import { between, createClock, createPane, type PageFx, type PageKit, type Spot } from './kit';

/** 伸ばす線の数・いちばん長くかかる線・戻ってきてから動かない間・引っこむまで（ミリ秒） */
const MOST = 40;
const SLOWEST_MS = 2300;
const CAUGHT_MS = 240;
const REEL_MS = 340;
/** 戻ってこなければ、あきらめて薄れる */
const GIVE_UP_MS = 22_000;

/** 物のふちから、出ていった所まで。まっすぐではなく、手繰るように、たわみながら伸びる。先は届かず、指のように開く */
function arm(from: Spot, to: Spot, spread: number): Point[] {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const far = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [-dy / far, dx / far];
  const bend = between(-0.16, 0.16) * far;
  const short = 1 - between(16, 54) / Math.max(far, 80);
  const count = Math.max(8, Math.round(far / 34));
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = (i / count) * short;
    const off = Math.sin(t * Math.PI) * bend + Math.sin(t * 17 + bend) * 3 + spread * t ** 5;
    return [from.x + dx * t + nx * off, from.y + dy * t + ny * off] as const;
  });
}

/**
 * マウスが、窓の上（タブと閉じるボタンのほう）へ出ていくと、少しして、ページじゅうのものから線が伸びてくる。
 * 見出しからも、カードの角からも、ヘッダーの文字からも。引っぱられて、物のほうも少しずつ寄る。タブの題名が、呼び止める。
 * 戻ってくると、いっせいに止まってから、もとの所へ、するすると縮む。何回目かには、赤い線が混ざる。
 */
export function reach({ root, locale, round, scratch, done }: PageKit, exit: Spot): PageFx {
  const { pane, remove: unpane } = createPane('reach');
  const clock = createClock();
  const board = createBoard(pane, 0);
  const goal = { x: Math.min(window.innerWidth - 12, Math.max(12, exit.x)), y: -6 };
  const title = document.title;
  const call = PAGE_FX_WORDS[locale].titles[(round - 1) % PAGE_FX_WORDS[locale].titles.length];
  let over = false;

  const units = unitsOf(root).slice(0, MOST);
  const nearest = (unit: HTMLElement): Spot => {
    const { left, top, width } = unit.getBoundingClientRect();
    return { x: Math.min(left + width, Math.max(left, goal.x + between(-0.5, 0.5) * width)), y: Math.max(4, top) };
  };
  const strokes = units.flatMap((unit): Stroke[] => {
    const from = nearest(unit);
    const far = Math.hypot(goal.x - from.x, goal.y - from.y);
    const ms = Math.min(SLOWEST_MS, 700 + far * 1.5);
    const count = unit.offsetHeight > 160 ? 3 : 1;
    return Array.from({ length: count }, (_, i) => ({
      points: arm({ x: from.x + (i - (count - 1) / 2) * 26, y: from.y }, goal, between(-110, 110)),
      ms, after: between(0, 700), width: between(1.1, 2.2), alpha: 0.85, colour: round > 1 && Math.random() < 0.3 ? 'red' as const : 'ink' as const,
    }));
  }).slice(0, MOST * 2);
  const release = board.draw(strokes);
  board.boil(GIVE_UP_MS);
  scratch(SLOWEST_MS, 0.7);
  // 本物の並びは変えず、上から足すだけにする（ほかの動きの transform を消さないため）。
  // 端から端まである帯を寄せると、反対の端にすき間が空くので、動かさない。
  const pulls = units.filter(unit => unit.offsetWidth < window.innerWidth * 0.8).map(unit => {
    const from = nearest(unit);
    const far = Math.hypot(goal.x - from.x, goal.y - from.y) || 1;
    const pull = Math.min(16, 2600 / far + 5) * (round > 1 ? 1.4 : 1);
    return unit.animate([{ translate: '0 0' }, { translate: `${((goal.x - from.x) / far) * pull}px ${((goal.y - from.y) / far) * pull}px` }],
      { duration: SLOWEST_MS + 600, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'forwards' });
  });
  document.title = call;
  setTabIcon('near');

  function hush() {
    // 別のタブへ行った人の題名は、hooks/useTabWatch.ts が受け持つ。
    if (document.title === call) document.title = title;
    setTabIcon('usual');
  }
  function remove() {
    if (over) return;
    over = true;
    clock.stop();
    pulls.forEach(pull => pull.cancel());
    board.remove();
    unpane();
    hush();
  }
  const leave = (wait: number, ms: number, reeled: boolean) => {
    clock.stop();
    release(ms, wait, reeled);
    pulls.forEach(pull => { pull.playbackRate = -(SLOWEST_MS + 600) / ms; pull.pause(); });
    clock.later(wait, () => { pulls.forEach(pull => pull.play()); hush(); });
    clock.later(wait + ms + 60, () => { remove(); done(); });
  };
  clock.later(GIVE_UP_MS, () => leave(0, 2400, false));
  let caught = false;
  return {
    remove,
    noticed() {
      if (caught) return;
      caught = true;
      leave(CAUGHT_MS, REEL_MS, true);
    },
  };
}
