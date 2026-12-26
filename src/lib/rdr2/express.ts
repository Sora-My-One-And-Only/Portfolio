/** 列車が画面をふさぐまで（ミリ秒） */
export const SHUT_MS = 430;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 1 両の長さと、すき間（画面の幅の割合）・何両つないでおくか */
const [LONG, GAP, MANY] = [0.92, 0.022, 9];
let cover: HTMLElement | null = null, strip: HTMLElement | null = null, play: Animation | null = null, shut = false, way = 1;

function drop() { play?.cancel(); play = null; cover?.remove(); cover = strip = null; shut = false; }
/** x から to まで、いつも同じ速さで走る */
const run = (x: number, to: number) => { play?.cancel(); play = strip!.animate([{ transform: `translate3d(${x * way}px, 0, 0)` }, { transform: `translate3d(${to * way}px, 0, 0)` }], { duration: Math.abs(to - x) / (innerWidth * 1.10 / SHUT_MS), fill: 'both' }); return play; };
/** ページの切り替え：すぐ目の前を、貨物列車が駆けぬける。用意ができるまで、車両が続き、最後の車両が過ぎると、もう次のページになっている */
export const express = {
  falling: () => shut,
  shut(back: boolean) {
    drop(); if (calm) return;
    shut = true; way = back ? -1 : 1; cover = document.createElement('div'); cover.className = 'rd-cover'; cover.setAttribute('aria-hidden', 'true'); cover.toggleAttribute('data-back', back); strip = document.createElement('div'); cover.append(strip);
    for (let i = 0; i < MANY; i++) { const one = document.createElement('i'); one.style.cssText = `width: ${LONG * 100}vw; ${back ? 'right' : 'left'}: ${i * (LONG + GAP) * 100}vw`; one.dataset.kind = `${i % 3}`; strip.append(one); }
    document.body.append(cover); run(innerWidth * 1.02, -innerWidth * (MANY * (LONG + GAP) - 1.1));
  },
  open() {
    shut = false; if (!cover || !strip) return;
    // いま見えている車両のうしろで、列車を切り離す
    const old = cover, x = new DOMMatrix(getComputedStyle(strip).transform).m41 * way, one = (LONG + GAP) * innerWidth, last = Math.ceil((innerWidth * 1.02 - x) / one); [...strip.children].slice(last).forEach(car => car.remove());
    run(x, -last * one - 20).finished.then(() => { if (cover === old) drop(); }).catch(() => {});
  },
  drop,
};
