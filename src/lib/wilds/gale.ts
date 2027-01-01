import { compactGraphics } from '../graphics';
/** 風。スクロールの速さが、そのまま、草原を渡る風の強さになる（下へ送ると追い風、上へ戻すと逆風） */
export const gale = { gust: 0 };
let last = scrollY;
/** 1 コマ進める。強まるときは速く、おさまるときは、ゆっくり */
export function blow(dt: number) {
  const y = scrollY, speed = Math.abs(y - last) > innerHeight * 2.5 ? 0 : (y - last) / Math.max(0.008, dt) / innerHeight; last = y;
  const goal = Math.max(-1.9, Math.min(1.9, speed * 1.15)); gale.gust += (goal - gale.gust) * (1 - Math.exp(-dt * (Math.abs(goal) > Math.abs(gale.gust) ? 7 : 1.9))); if (Math.abs(gale.gust) < 0.002) gale.gust = 0;
}

/** 風の届く紙・札だけを動かす。画面外の全章で毎回スタイル計算をしない。 */
export function hanging() {
  const lite = compactGraphics();
  const visible = new Set<HTMLElement>();
  let before = NaN;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      const node = target as HTMLElement;
      if (lite) node.style.willChange = isIntersecting ? (node.tagName === 'BUTTON' ? 'rotate' : 'transform') : '';
      if (isIntersecting) visible.add(node);
      else visible.delete(node);
    }
    before = NaN;
  }, { rootMargin: '80px' });
  let main: Element | null = null;
  return {
    update() {
      const next = document.querySelector('.world-wilds > main');
      if (main !== next) {
        observer.disconnect();
        if (lite) for (const node of visible) node.style.willChange = '';
        visible.clear();
        main = next;
        for (const el of main?.querySelectorAll('[data-hung]:not(.mw-card)') ?? []) observer.observe(el);
      }
      if (!visible.size || (Math.abs(gale.gust - before) < 0.006 && (gale.gust || !before))) return;
      before = gale.gust;
      for (const el of visible) {
        if (el.classList.contains('mw-plate') || el.tagName === 'BUTTON') {
          el.style.rotate = (-9 * before).toFixed(2) + 'deg';
        } else {
          const mini = el.classList.contains('mw-mini');
          const x = (before * (mini ? 14 : 5)).toFixed(2);
          const z = (before * (mini ? -2 : -0.7)).toFixed(2);
          el.style.transform = `perspective(900px) rotateX(${x}deg) rotateZ(${z}deg)`;
        }
      }
    },
    stop() {
      observer.disconnect();
      if (lite) for (const node of visible) node.style.willChange = '';
      visible.clear();
    },
  };
}
