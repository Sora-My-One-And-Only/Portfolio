/**
 * 見ていない間に、章の並びを乱す。高さや改行が変わると読んでいる場所までずれるので、位置と傾きと行のそろえ方だけを変える。
 * ホバーや登場の動きが transform を使っているため、ぶつからないよう translate と rotate に書く。
 */
interface Shift { x: number; y: number; turn: number }

const REST: Shift = { x: 0, y: 0, turn: 0 };
/** 元に戻るときの、ひきつったような短い動き */
const SNAP: KeyframeAnimationOptions = { duration: 240, easing: 'steps(5)' };

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const spread = (size: number) => (Math.random() * 2 - 1) * size;

function put(element: HTMLElement, { x, y, turn }: Shift, origin = '50% 50%') {
  element.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  element.style.rotate = `${turn.toFixed(2)}deg`;
  element.style.transformOrigin = origin;
}

/** 並んでいるもの（カードや行）の乱れ方。それぞれの位置から、どれだけずらすかを返す */
const GROUP_WAYS: ((boxes: DOMRect[], wide: boolean) => Shift[])[] = [
  // 2 つが入れ替わっている
  (boxes) => {
    const a = Math.floor(Math.random() * boxes.length);
    const b = (a + 1 + Math.floor(Math.random() * (boxes.length - 1))) % boxes.length;
    const to = (from: DOMRect, dest: DOMRect) => ({ x: dest.left - from.left, y: dest.top - from.top, turn: 0 });
    return boxes.map((box, i) => (i === a ? to(box, boxes[b]) : i === b ? to(box, boxes[a]) : REST));
  },
  // 1 つの上に、全部が積み重なっている
  (boxes) => {
    const base = pick(boxes);
    return boxes.map((box, i) => ({ x: (base.left - box.left) * 0.94, y: (base.top - box.top) * 0.94, turn: spread(5) + (i % 2 ? 2 : -2) }));
  },
  // 後ろのものほど、ずり落ちている
  (boxes, wide) => boxes.map((_, i) => ({ x: wide ? i * 5 : 0, y: i * i * (wide ? 9 : 3), turn: i * (wide ? 2.2 : 0.5) })),
  // ばらばらに散らかっている
  (boxes, wide) => boxes.map(() => ({ x: spread(wide ? 26 : 12), y: spread(24), turn: spread(wide ? 7 : 1.4) })),
];

/** unit（章の前置き、または本文の並び）を乱す。戻り値を呼ぶと、元の並びに戻る */
export function disturb(unit: HTMLElement) {
  const items = [...unit.children].filter((child): child is HTMLElement => child instanceof HTMLElement);
  const touched: HTMLElement[] = [];

  if (!unit.querySelector('h2') && items.length > 2) {
    const boxes = items.map(item => item.getBoundingClientRect());
    // 横に長い行は、少し傾けるだけで大きく動くので、カードより控えめにする。
    const wide = boxes[0].width < boxes[0].height * 3;
    pick(GROUP_WAYS)(boxes, wide).forEach((shift, i) => {
      if (shift === REST) return;
      put(items[i], shift);
      touched.push(items[i]);
    });
  } else {
    touched.push(unit);
    // 右にそろえてしまうか、片方の釘が抜けたように傾ける。
    if (unit.querySelector('h2') && Math.random() < 0.5) {
      unit.style.textAlign = 'right';
      put(unit, REST);
    } else {
      const left = Math.random() < 0.5;
      put(unit, { x: 0, y: 0, turn: (left ? 1 : -1) * (2.5 + Math.random() * 2.5) }, left ? '0% 0%' : '100% 0%');
    }
  }

  return (snap: boolean) => {
    unit.style.textAlign = '';
    touched.forEach((element) => {
      const { translate, rotate, transformOrigin } = element.style;
      Object.assign(element.style, { translate: '', rotate: '', transformOrigin: '' });
      // 軸も途中で変えると飛んで見えるので、戻りきるまで乱れたときの軸のまま動かす。
      if (snap) element.animate([{ translate, rotate, transformOrigin }, { translate: '0px 0px', rotate: '0deg', transformOrigin }], SNAP);
    });
  };
}
