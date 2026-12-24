/** 一度に霧を集められる文章の数 */
export const BANKS = 6;
/** 画面の外でも、ここまで近ければ霧を用意する（画面の高さに対する割合） */
const NEAR = 0.3;
const banks = new Float32Array(BANKS * 4);

/**
 * 文章（class="st-fog"）のある所を、霧を集める四角として返す：中心の横・縦と、横・縦の半分。画面の高さを 1 とし、下を 0 とする。
 * 画面全体に霧をかけると、景色も文字も灰色に沈む。文章のうしろだけを明るい霧にすれば、どちらもはっきり見える
 */
export function gatherFog(screen: HTMLElement) {
  const high = screen.clientHeight || 1;
  banks.fill(0);
  let found = 0;
  for (const text of document.getElementsByClassName('st-fog')) {
    const box = text.getBoundingClientRect();
    if (!box.width || box.bottom < -NEAR * high || box.top > (1 + NEAR) * high) continue;
    banks.set([(box.left + box.right) / 2 / high, 1 - (box.top + box.bottom) / 2 / high, box.width / 2 / high, box.height / 2 / high], found * 4);
    if (++found === BANKS) break;
  }
  return banks;
}
