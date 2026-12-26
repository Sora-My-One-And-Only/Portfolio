/**
 * 新しい紙を敷いて、次のページにする。作品は、開いた屏風の裏から、白い紙が何枚も開いて画面を覆い、
 * ほかのページは、右端の巻物が、紙を敷きながら画面を渡る。もとの画面へ戻るときは、同じ道を逆にたどる。
 * 紙は、章（z 1 に下げておく）と、専用ページ（z 10）の間に敷く。
 */
export type Way = 'screen' | 'roll';
export const LAY_MS = 640;

const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** はじめは溜め、すっと抜けて、静かに止まる */
const pace = (x: number) => (x < 0.36 ? 2.3 * x * x : 1 - (1 - x) ** 2.6 * 2.24);

interface Sheet { box: HTMLElement; put: (share: number) => void }
let now: { sheet: Sheet; share: number; raf: number } | null = null;

function div(name: string, parent: HTMLElement) {
  const one = document.createElement('div');
  one.className = name;
  parent.append(one);
  return one;
}

/** いま真ん中にある、屏風の一対の場所。画面の外なら null */
function pairOnScreen() {
  const [a, b] = document.querySelectorAll<HTMLElement>('.gh-stage .gh-leaf[data-front]');
  if (!a || !b) return null;
  const [p, q] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
  return p.bottom < 0 || p.top > innerHeight || q.right - p.left < 60 ? null : { x: p.left, y: Math.min(p.top, q.top), w: q.right - p.left, h: Math.max(p.height, q.height) };
}

function unfolding(box: HTMLElement): Sheet | null {
  const from = pairOnScreen();
  if (!from) return null;
  const body = div('gh-lay-body', box), half = from.w / 2;
  Object.assign(body.style, { width: `${from.w}px`, height: `${from.h}px` });
  // 真ん中の二扇と、その裏に畳まれている扇。扇は、となりの扇の縁に、蝶番でつながっている
  for (const side of [0, 1]) div('gh-lay-leaf', body).style.cssText = `left:${side * half}px;width:${half}px;height:${from.h}px`;
  const arms = [-1, 1].map(way => {
    const outer = div('gh-lay-leaf', body), inner = div('gh-lay-leaf', outer);
    for (const [i, one] of [outer, inner].entries()) one.style.cssText = `width:${half}px;height:${from.h}px;transform-origin:${way > 0 ? 0 : 100}% 50%;left:${way > 0 ? (i ? half : from.w) : -half}px`;
    return { way, outer, inner };
  });
  const goal = Math.max(innerHeight / from.h, innerWidth / (from.w * 2.9)) * 1.03;
  return {
    box,
    put(share) {
      const k = pace(share), big = mix(1, goal, k), turn = 1 - smooth(share / 0.86);
      const x = mix(from.x + from.w / 2, innerWidth / 2, k), y = mix(from.y + from.h / 2, innerHeight / 2, k);
      body.style.transform = `translate(${x - from.w / 2}px, ${y - from.h / 2}px) scale(${big})`;
      arms.forEach(({ way, outer, inner }) => {
        outer.style.transform = `rotateY(${way * 178 * turn}deg)`;
        inner.style.transform = `rotateY(${-way * 176 * turn}deg)`;
      });
      box.style.setProperty('--fold', String(1 - smooth((share - 0.5) / 0.5)));
    },
  };
}

function rolling(box: HTMLElement): Sheet {
  const paper = div('gh-lay-paper', box), roll = div('gh-lay-roll', box), low = innerWidth < 900;
  box.toggleAttribute('data-low', low);
  return {
    box,
    put(share) {
      // 広い画面では右から左へ、狭い画面では、下に寝かせた巻物が、上へ向かって敷く
      const k = pace(share), at = low ? mix(innerHeight + 30, -90, k) : mix(innerWidth + 20, -100, k);
      paper.style.clipPath = low ? `inset(${Math.max(0, at)}px 0 0 0)` : `inset(0 0 0 ${Math.max(0, at)}px)`;
      roll.style.transform = low ? `translateY(${at - 34}px)` : `translateX(${at - 34}px)`;
      roll.style.setProperty('--thin', String(1 - 0.32 * k));
    },
  };
}

function make(way: Way) {
  const world = document.querySelector<HTMLElement>('.world-ghost');
  if (!world) return null;
  const box = div('gh-lay', world), sheet = (way === 'screen' && unfolding(box)) || rolling(box);
  document.documentElement.dataset.laying = '';
  return sheet;
}

function move(to: 0 | 1, done?: () => void) {
  if (!now) return;
  const one = now, from = one.share, begun = performance.now(), ms = LAY_MS * Math.max(0.2, Math.abs(to - from));
  cancelAnimationFrame(one.raf);
  const step = (time: number) => {
    const x = Math.min(1, (time - begun) / ms);
    one.share = mix(from, to, x);
    one.sheet.put(one.share);
    if (x < 1) one.raf = requestAnimationFrame(step);
    else done?.();
  };
  one.raf = requestAnimationFrame(step);
}

export const leafing = {
  /** 紙を敷きはじめる */
  lay(way: Way) {
    if (!now) {
      const sheet = make(way);
      if (!sheet) return;
      sheet.put(0);
      now = { sheet, share: 0, raf: 0 };
    }
    move(1);
  },
  /** もう敷いてあることにする（専用ページから戻る直前） */
  laid(way: Way) {
    this.clear();
    const sheet = make(way);
    if (!sheet) return;
    sheet.put(1);
    now = { sheet, share: 1, raf: 0 };
  },
  /** 敷いた紙を、巻き取る */
  lift(way: Way) {
    if (!now) return;
    // 屏風へ戻すときは、いまの置き場所を測り直す
    if (way === 'screen') this.laid('screen');
    move(0, () => this.clear());
  },
  clear() {
    if (!now) return;
    cancelAnimationFrame(now.raf);
    now.sheet.box.remove();
    now = null;
    delete document.documentElement.dataset.laying;
  },
};
