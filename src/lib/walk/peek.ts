/** 顔が画面をふさぐまで・ふさいでいる間・どくまで（ミリ秒） */
export const SHUT_MS = 640;
const OPEN_MS = 560, FACES = [['red', -1.25, 0.10], ['yellow', 0, 1.35], ['blue', 1.25, -0.06]] as const;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cover: HTMLElement | null = null, plays: Animation[] = [], shut = false;

function drop() { plays.forEach(one => one.cancel()); plays = []; cover?.remove(); cover = null; shut = false; }
/** ページの切り替え：友だちが 3 羽、カメラの目の前へ顔を寄せて、何も見えなくする。どくと、もう次のページにいる */
export const peek = {
  falling: () => shut,
  shut(back: boolean) {
    drop(); if (calm) return;
    shut = true; cover = document.createElement('div'); cover.className = 'wk-cover'; cover.setAttribute('aria-hidden', 'true');
    const [w, h] = [innerWidth, innerHeight], flat = w >= h, r = (flat ? Math.hypot(w / 6, h / 2) : Math.hypot(w / 2, h / 6)) * 1.12;
    (back ? [...FACES].reverse() : FACES).forEach(([color, dx, dy], i) => {
      const face = document.createElement('i'), k = i - 1; face.className = 'wk-peek'; face.dataset.tone = color; face.innerHTML = '<b></b><b></b>'; face.style.cssText = `width:${r * 2}px;height:${r * 2}px;left:${w / 2 + (flat ? k * w / 3 : 0) - r}px;top:${h / 2 + (flat ? 0 : k * h / 3) - r}px;z-index:${i === 1 ? 3 : i}`; cover!.append(face);
      const side = i === 1 ? 0 : Math.sign(k), out = `translate(${(flat ? side : dx * 0.9) * (r * 2 + 40)}px, ${(i === 1 ? dy : dy + (flat ? 0.2 : k * 0.4)) * r * 1.7}px) rotate(${side * 34 + 12}deg)`; face.dataset.out = out;
      plays.push(face.animate([{ transform: out }, { transform: `translate(${-side * r * 0.05}px, ${i === 1 ? -r * 0.04 : 0}px) rotate(${-side * 5}deg)`, offset: 0.72 }, { transform: 'none' }], { duration: 430, delay: i * 95, easing: 'cubic-bezier(0.25, 0.8, 0.3, 1)', fill: 'both' }));
    });
    document.body.append(cover);
  },
  open() {
    shut = false; if (!cover) return;
    const old = cover, faces = [...old.children] as HTMLElement[]; faces.forEach((face, i) => { const play = face.animate([{ transform: 'none' }, { transform: 'scale(1.03) rotate(3deg)', offset: 0.22 }, { transform: face.dataset.out! }], { duration: OPEN_MS, delay: [90, 0, 170][i], easing: 'cubic-bezier(0.5, 0, 0.7, 0.35)', fill: 'both' }); plays.push(play); if (i === 2) play.finished.then(() => { if (cover === old) drop(); }).catch(() => {}); });
  },
  drop,
};
