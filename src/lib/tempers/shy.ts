import { tally } from '../pencil';
import { createBoard, type Board } from '../pencil-board';
import { createClock, type Kit, type Temper } from './kit';

const FULL = 6;
/** この近さ（px）から、避け始める */
const NEAR = 150;
/** 裏に書ききれる数 */
const MOST = 40;

/**
 * 触られるのを嫌がる。一度触れると奥へ引っこみ、マウスが近づくと、反対側へ身をよじる。手を止めていると、そっと様子を見に出てくる。
 * 追いつめると裏返り、裏には、押された数だけ印が付いている（そのあとも、押すたびに 1 画ずつ増える）。
 */
export function shy({ item, kanji, thump, scratch, flip, done }: Kit): Temper {
  const clock = createClock();
  const flat = item.offsetHeight < 110;
  let [count, turned, busy] = [0, false, false];
  let deep = 0;
  let back: { sheet: HTMLElement; board: Board } | null = null;
  let calm = () => {};

  const pose = (x: number, y: number) => {
    if (turned || busy) return;
    item.style.transform = `perspective(900px) translateZ(${-deep}px) rotateX(${(y * (flat ? 16 : 11)).toFixed(1)}deg) rotateY(${(x * (flat ? 3 : 11)).toFixed(1)}deg)`;
  };
  const mark = (from: number, ms: number) => {
    if (!back) return;
    const { offsetWidth: width, offsetHeight: height } = item;
    const size = Math.min(34, height * 0.34);
    const perRow = Math.max(1, Math.floor((width * 0.8) / (size * 1.5))) * 5;
    const [x, y] = [width * 0.1, height * (flat ? 0.33 : 0.2)];
    const all = tally(Math.min(count, MOST), size, kanji);
    back.board.draw(all.slice(from).map((points, i) => ({
      points: points.map(([px, py]) => [x + px - Math.floor((i + from) / perRow) * (perRow / 5) * size * 1.5, y + py + Math.floor((i + from) / perRow) * size * 1.35] as const),
      ms, after: i * ms * 1.1, colour: i + from === count - 1 ? 'red' as const : 'ink' as const, width: 2.4,
    })));
  };
  const turn = () => {
    busy = true;
    // 紙が机に落ちる音が、裏が見える瞬間に来るように、先に鳴らし始める。
    clock.later(180, flip);
    const axis = flat ? 'rotateX' : 'rotateY';
    item.style.transition = 'transform 0.32s cubic-bezier(0.5, 0, 0.9, 0.5)';
    item.style.transform = `perspective(900px) translateZ(-60px) ${axis}(90deg)`;
    clock.later(330, () => {
      const sheet = document.createElement('div');
      sheet.className = 'omote-back';
      sheet.setAttribute('aria-hidden', 'true');
      item.append(sheet);
      item.dataset.turned = '';
      back = { sheet, board: createBoard(item, 0) };
      item.style.transition = 'none';
      item.style.transform = `perspective(900px) translateZ(-60px) ${axis}(-90deg)`;
      void item.offsetWidth;
      item.style.transition = 'transform 0.5s cubic-bezier(0.1, 0.8, 0.3, 1)';
      item.style.transform = 'perspective(900px)';
      clock.later(700, () => {
        // もう、数え終わっている。いちばん新しい 1 画だけが、目の前で足される。
        turned = true;
        busy = false;
        mark(0, 0);
        done();
      });
    });
  };
  return {
    touch({ x, y }) {
      count = 1;
      deep = 26;
      clock.later(420, () => {
        item.style.transition = 'transform 0.22s cubic-bezier(0.1, 0.9, 0.3, 1)';
        pose((x / item.offsetWidth - 0.5) * 1.5, (0.5 - y / item.offsetHeight) * 1.5);
        thump(0.35);
      });
    },
    press({ x, y }) {
      count += 1;
      if (busy) return;
      if (turned) {
        if (count > MOST) return;
        scratch(180, 0.6);
        return mark(count - 1, 180);
      }
      deep = 26 + (count - 1) * 24;
      item.style.transition = 'transform 0.16s cubic-bezier(0.1, 0.9, 0.3, 1)';
      pose((x / item.offsetWidth - 0.5) * 2, (0.5 - y / item.offsetHeight) * 2);
      if (count > FULL) turn();
    },
    move({ x, y }) {
      if (turned || busy || !deep) return;
      const { offsetWidth: width, offsetHeight: height } = item;
      const away = Math.max(-x, x - width, -y, y - height, 0);
      item.style.transition = 'transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1)';
      const near = Math.max(0, 1 - away / NEAR);
      if (!near) return pose(0, 0);
      pose(Math.max(-1, Math.min(1, (x / width - 0.5) * 2)) * near, -Math.max(-1, Math.min(1, (y / height - 0.5) * 2)) * near);
      calm();
      calm = clock.later(2600, () => {
        // 動かなくなった手のほうへ、少しだけ身を乗り出す。
        if (turned || busy) return;
        item.style.transition = 'transform 2.4s cubic-bezier(0.4, 0, 0.3, 1)';
        const kept = deep;
        deep = -18;
        pose(-Math.max(-1, Math.min(1, (x / width - 0.5) * 2)) * 0.5, 0);
        deep = kept;
      });
    },
    rest() { deep = 26; pose(0.35, 0.2); },
    refresh() { back?.board.refresh(); },
    remove() {
      clock.stop();
      back?.board.remove();
      back?.sheet.remove();
      item.style.transform = item.style.transition = '';
      delete item.dataset.turned;
    },
  };
}
