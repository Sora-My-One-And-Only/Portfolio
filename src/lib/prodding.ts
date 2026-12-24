import type { HAUNT_WORDS } from '../content/omote/haunts';
import type { Locale } from '../content/interface-copy';
import { say } from './haunts';
import { thump } from './knocks';

type Words = (typeof HAUNT_WORDS)[Locale];
interface Point { x: number; y: number }
interface Reactions {
  /** 中から 1 回叩いた */
  onKnock: () => void;
  /** もうすぐ、すぐ目の前で目が開く。続く長さ（秒）だけ、まわりを静かにさせる */
  onHush: (seconds: number) => void;
  /** 目が合った */
  onStare: () => void;
  /** 静まったか（woke が false）、項目ごと消えた */
  onSettled: (presses: readonly number[], woke: boolean) => void;
}

/** この回数だけ続けて押すと、中のものが起きる */
export const WAKES_AT = 8;
/** 手を止めてから、静まり始めるまでと、元に戻りきるまで（styles/omote-prod.css の --prod の移り変わりと合わせる） */
const PATIENCE_MS = 2600;
const SETTLE_MS = 1300;

/** n 回目に押したときの暗さ（0〜1）と、開いている目の割合 */
export const darknessOf = (n: number) => Math.min(1, Math.max(0, (n - 2) / (WAKES_AT - 3)));
export const eyesOf = (n: number) => (n < 5 ? 0 : [0.05, 0.35, 1][Math.min(2, n - 5)]);

/** 表紙のうさぎと同じ、× の縫い目の目 */
const EYE = '<svg viewBox="0 0 14 14"><circle cx="7" cy="7" r="5.6"/><path d="M4.2 4.2 9.8 9.8M9.8 4.2 4.2 9.8"/></svg>';
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

function makeEyes(size: number, at: Point) {
  const pair = document.createElement('span');
  pair.className = 'omote-prod-eyes';
  pair.innerHTML = EYE + EYE;
  pair.style.setProperty('--size', `${size}px`);
  pair.style.left = `${at.x}px`;
  pair.style.top = `${at.y}px`;
  return pair;
}

/** 項目の中に、重ならないように目を置く場所を決める。順番は毎回変わる */
function placeEyes(width: number, height: number, size: number) {
  const cols = Math.max(1, Math.floor(width / (size * 4.4)));
  const rows = Math.max(1, Math.floor(height / (size * 2.6)));
  const cells = Array.from({ length: cols * rows }, (_, i) => ({
    x: ((i % cols) + 0.5 + (Math.random() - 0.5) * 0.3) * (width / cols),
    y: (Math.floor(i / cols) + 0.5 + (Math.random() - 0.5) * 0.25) * (height / rows),
  }));
  return cells.map(cell => ({ cell, order: Math.random() })).sort((a, b) => a.order - b.order).slice(0, 22).map(({ cell }) => cell);
}

/** 押されるたびのガタつき。3 回目からは、横に裂けて色もずれる */
function jolt(item: HTMLElement, force: number) {
  const reach = 2 + force * 1.3;
  const torn = force > 2;
  item.animate([1, -1, 0.7, -0.5, 0.2, 0].map((side, i) => {
    const cut = 15 + Math.random() * 60;
    const gap = torn && i < 4 ? 3 + force * 1.6 : 0;
    return {
      transform: `translateX(${(side * reach).toFixed(1)}px)${torn && i % 2 ? ` skewX(${(side * force * 0.5).toFixed(1)}deg)` : ''}`,
      clipPath: gap
        ? `polygon(-9% -9%, 109% -9%, 109% ${cut}%, -9% ${cut}%, -9% ${cut + gap}%, 109% ${cut + gap}%, 109% 109%, -9% 109%)`
        : 'polygon(-9% -9%, 109% -9%, 109% 50%, -9% 50%, -9% 50%, 109% 50%, 109% 109%, -9% 109%)',
      filter: torn && i < 5
        ? `drop-shadow(${(side * force * 0.8).toFixed(1)}px 0 0 var(--glitch-red)) drop-shadow(${(side * force * -0.8).toFixed(1)}px 0 0 var(--glitch-cyan))`
        : 'none',
      easing: 'steps(1)',
    };
  }), { duration: 240 + force * 18, delay: 60 });
}

/**
 * 鍵のかかった項目を、続けて押したときの反応。押すほど暗くなり、暗がりに目が開いていき、最後に中のものが起きて、項目ごと消える。
 * start は、はじめから何回か押したことにする数（積み重なるほど、早く起きる）。起きる前に手を止めると静まって、元に戻る。項目の上に 1 枚重ねるだけで、項目の中身には触れない。
 */
export function createProd(item: HTMLElement, words: Words, start: number, { onKnock, onHush, onStare, onSettled }: Reactions) {
  const layer = document.createElement('div');
  layer.className = 'omote-prod';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<i></i>';
  item.append(layer);
  item.dataset.prodded = '';

  const { offsetWidth: width, offsetHeight: height } = item;
  const size = Math.min(26, Math.max(11, height * 0.2));
  const pairs = placeEyes(width, height, size).map(at => makeEyes(size, at));
  layer.append(...pairs);

  let count = start;
  /** 押された時刻。中のものが、同じ調子で叩き返すのに使う */
  const presses: number[] = [];
  let waking = false;
  let quiet = 0;
  let unsay = () => {};
  const timers = new Set<number>();
  const later = (ms: number, act: () => void) => { timers.add(window.setTimeout(act, ms)); };

  const setDark = (level: number) => item.style.setProperty('--prod', String(level));
  const openEyes = (share: number) => {
    const open = Math.ceil(pairs.length * share);
    pairs.forEach((pair, i) => {
      // いちどに開くと絵のように見えるので、1 組ずつ遅れて開かせる。
      pair.style.transitionDelay = i < open && !pair.dataset.open ? `${Math.random() * 380}ms` : '0ms';
      if (i < open) pair.dataset.open = 'true';
      else delete pair.dataset.open;
    });
  };
  const remove = () => {
    timers.forEach(timer => window.clearTimeout(timer));
    window.clearTimeout(quiet);
    unsay();
    layer.remove();
    item.style.removeProperty('--prod');
    delete item.dataset.prodded;
  };
  const settle = () => {
    count = start;
    openEyes(0);
    setDark(0);
    quiet = window.setTimeout(() => {
      remove();
      onSettled(presses, false);
    }, SETTLE_MS);
  };

  /** 目がいっせいに閉じて静まり返り、中から 3 回叩き返され、すぐ目の前で開いて、いなくなる */
  const wake = () => {
    waking = true;
    setDark(1);
    openEyes(0);
    [1000, 1330, 1660].forEach((at, i) => later(at, () => {
      onKnock();
      thump(item, 1, i);
    }));
    later(2500, () => {
      const word = document.createElement('b');
      word.textContent = pick(words.awake);
      layer.append(word);
      later(1250, () => word.remove());
    });
    later(3400, () => onHush(2.1));
    later(4100, () => {
      const near = makeEyes(Math.min(height * 0.5, width * 0.27), { x: width / 2, y: height / 2 });
      near.classList.add('is-near');
      layer.append(near);
      onStare();
    });
    // 目を合わせた次の瞬間、項目ごといなくなる。場所だけが空いたまま残り、読み込み直すまで戻らない。
    later(4850, () => {
      item.dataset.vanished = '';
      remove();
      onSettled(presses, true);
    });
  };

  return {
    remove,
    press(pointer: Point) {
      if (waking) return;
      count += 1;
      presses.push(performance.now());
      window.clearTimeout(quiet);
      jolt(item, count);
      if (count >= WAKES_AT) {
        wake();
        return;
      }
      setDark(darknessOf(count));
      openEyes(eyesOf(count));
      // 目は、押している手のほうを見る。
      const box = item.getBoundingClientRect();
      pairs.forEach((pair) => {
        const [x, y] = [pointer.x - box.left - parseFloat(pair.style.left), pointer.y - box.top - parseFloat(pair.style.top)];
        const far = Math.hypot(x, y) || 1;
        const reach = Math.min(size * 0.28, far * 0.1);
        pair.style.translate = `${((x / far) * reach).toFixed(1)}px ${((y / far) * reach).toFixed(1)}px`;
      });
      // 札と黒塗りの言葉を、代わる代わる変える。
      const spots = [...item.querySelectorAll<HTMLElement>(count % 2 ? '.omote-ink' : '.omote-lock')].filter(spot => spot.offsetWidth > 24);
      if (count > 1 && spots.length) {
        unsay();
        unsay = say(pick(spots), count % 2 ? words.under : words.lock);
      }
      quiet = window.setTimeout(settle, PATIENCE_MS);
    },
  };
}
