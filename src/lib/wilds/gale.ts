/** 風。スクロールの速さが、そのまま、草原を渡る風の強さになる（下へ送ると追い風、上へ戻すと逆風） */
export const gale = { gust: 0 };
let [last, before] = [scrollY, 0];
/** 1 コマ進める。強まるときは速く、おさまるときは、ゆっくり */
export function blow(dt: number) {
  const y = scrollY, speed = Math.abs(y - last) > innerHeight * 2.5 ? 0 : (y - last) / Math.max(0.008, dt) / innerHeight; last = y;
  const goal = Math.max(-1.9, Math.min(1.9, speed * 1.15)); gale.gust += (goal - gale.gust) * (1 - Math.exp(-dt * (Math.abs(goal) > Math.abs(gale.gust) ? 7 : 1.9))); if (Math.abs(gale.gust) < 0.002) gale.gust = 0;
  // 吊るしてあるもの・貼ってあるものへも、同じ風を渡す（CSS の --gust）
  if (Math.abs(gale.gust - before) > 0.004 || (!gale.gust && before)) { before = gale.gust; for (const one of document.querySelectorAll<HTMLElement>('.world-wilds [data-hung]')) one.style.setProperty('--gust', gale.gust.toFixed(3)); }
}
