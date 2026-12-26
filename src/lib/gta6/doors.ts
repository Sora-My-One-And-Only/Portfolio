/** 板が画面をふさぐまで・開くまで（ミリ秒） */
export const SHUT_MS = 560;
const OPEN_MS = 620, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 7 枚の板：角の場所（画面の割合）と、入ってくる向き、動き出し。となりと角を分け合い、合わさると、1 枚の夕焼けになる */
const BOARDS = [
  { cut: [[0, 0], [0.31, 0], [0.27, 0.56], [0, 0.52]], from: [-1, 0], late: 0 },
  { cut: [[0.31, 0], [0.68, 0], [0.65, 0.36], [0.285, 0.36]], from: [0, -1], late: 90 },
  { cut: [[0.68, 0], [1, 0], [1, 0.60], [0.632, 0.57]], from: [1, 0], late: 40 },
  { cut: [[0, 0.52], [0.27, 0.56], [0.235, 1], [0, 1]], from: [0, 1], late: 110 },
  { cut: [[0.285, 0.36], [0.65, 0.36], [0.618, 0.74], [0.256, 0.74]], from: [-1, 0], late: 150 },
  { cut: [[0.256, 0.74], [0.618, 0.74], [0.595, 1], [0.235, 1]], from: [0, 1], late: 60 },
  { cut: [[0.632, 0.57], [1, 0.60], [1, 1], [0.595, 1]], from: [1, 0], late: 130 },
] as const;
let cover: HTMLElement | null = null, plays: Animation[] = [], shut = false;

function drop() { plays.forEach(one => one.cancel()); plays = []; cover?.remove(); cover = null; shut = false; }
const out = ([x, y]: readonly [number, number]) => `translate3d(${x * 104}vw, ${y * 104}vh, 0)`;
/** ページの切り替え：拼貼の板が、四方から引き戸のように滑りこんで、1 枚の夕焼けになる。開くときは、それぞれ、近いほうの端へ抜けていく */
export const doors = {
  falling: () => shut,
  shut(back: boolean) {
    drop(); if (calm) return;
    shut = true; cover = document.createElement('div'); cover.className = 'vi-cover'; cover.setAttribute('aria-hidden', 'true');
    for (const { cut, from, late } of BOARDS) {
      // 板 1 枚は、自分の大きさだけの部品にする（画面いっぱいの部品を 7 枚重ねると、描くのが間に合わず、板の端が欠ける）
      const one = document.createElement('i'), way = back ? ([-from[0], -from[1]] as const) : from, xs = cut.map(d => d[0]), ys = cut.map(d => d[1]), [x0, y0] = [Math.min(...xs), Math.min(...ys)];
      const shape = (g: number) => `polygon(${cut.map(([x, y], i) => `calc(${(x - x0) * 100}vw + ${2 + (i === 0 || i === 3 ? g : -g)}px) calc(${(y - y0) * 100}vh + ${2 + (i < 2 ? g : -g)}px)`).join(', ')})`;
      one.style.cssText = `left: calc(${x0 * 100}vw - 2px); top: calc(${y0 * 100}vh - 2px); width: calc(${(Math.max(...xs) - x0) * 100}vw + 4px); height: calc(${(Math.max(...ys) - y0) * 100}vh + 4px); clip-path: ${shape(-1)}; --pane: ${shape(5)}; --x: calc(${-x0 * 100}vw + 2px); --y: calc(${-y0 * 100}vh + 2px)`; one.dataset.out = out(from); cover.append(one);
      plays.push(one.animate([{ transform: out(way) }, { transform: 'none' }], { duration: SHUT_MS - 150, delay: late, easing: 'cubic-bezier(0.22, 0.85, 0.25, 1)', fill: 'both' }));
    }
    document.body.append(cover);
  },
  open() {
    shut = false; if (!cover) return;
    const old = cover, boards = [...old.children] as HTMLElement[]; boards.forEach((one, i) => { const play = one.animate([{ transform: 'none' }, { transform: one.dataset.out! }], { duration: OPEN_MS, delay: BOARDS[i].late * 0.8, easing: 'cubic-bezier(0.6, 0, 0.75, 0.4)', fill: 'both' }); plays.push(play); if (i === 4) play.finished.then(() => { if (cover === old) drop(); }).catch(() => {}); });
  },
  drop,
};
