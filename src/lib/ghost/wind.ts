/**
 * 風。スクロールの勢いとマウスの動きが風になり、草も、葉も、吊るした紙も、同じ風でなびく。
 * 1 コマに何度呼んでも、進むのは 1 回だけ。
 */
const AIR = { last: 0, from: 0, push: 0, x: 0, y: 0 };
export const wind = {
  /** いまの強さ。そよ風で 0.3 くらい、勢いよくめくると 2 を超える。向きは、右が正 */
  blow: 0.3,
  /** マウスが空気を動かした速さ（1 秒あたり、画面の高さの何倍か） */
  stir: [0, 0] as [number, number],
  /** 突風。正なら右へ */
  gust(power: number) { AIR.push += power; },
  tick(now: number, pointer?: readonly [number, number]) {
    const dt = Math.min(0.1, (now - AIR.last) / 1000);
    if (dt <= 0) return;
    const moved = AIR.last ? (scrollY - AIR.from) / innerHeight / dt : 0;
    [AIR.last, AIR.from] = [now, scrollY];
    // 一気に飛んだとき（章の移動など）でも、嵐にしない
    AIR.push += (Math.max(-2.4, Math.min(2.4, moved * 0.9)) - AIR.push) * (1 - Math.exp(-dt * (Math.abs(moved) > Math.abs(AIR.push) ? 9 : 1.7)));
    const t = now / 1000;
    wind.blow = 0.34 + 0.16 * Math.sin(t * 0.37) + 0.12 * Math.sin(t * 0.83 + 1.7) + AIR.push;
    if (!pointer) return;
    const speed = [(pointer[0] - AIR.x) / dt / 2, (pointer[1] - AIR.y) / dt / 2];
    [AIR.x, AIR.y] = pointer;
    const ease = 1 - Math.exp(-dt * 7);
    speed.forEach((v, i) => { wind.stir[i] += (Math.max(-3, Math.min(3, v)) - wind.stir[i]) * ease; });
  },
};
