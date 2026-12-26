/** 屏風の 1 扇の置き場所。turn は、左の縁を軸にした向き（度）で、正なら右の縁が奥へ行く */
export interface Leaf { x: number; z: number; turn: number; shade: number; crease: number }

const FOLD = 46, YAW = 10, SHUT = 87.2;
const near = (d: number) => { const t = Math.min(1, Math.abs(d)); return t * t * (3 - 2 * t); };
const RAD = Math.PI / 180;

/**
 * 折り目でつながった屏風を、上から見た形に並べる。真ん中に来た一対だけが平らに開き、両脇は折れたまま、奥へ退いていく。
 * at は真ん中の対（小数なら、折り目が波のように移っていく途中）、open は屏風ぜんたいの開き具合、give は、指された対が少しだけ開く分（度）、room は、端の対を外へ寄せる長さ（px）。
 */
export function standUp(pairs: number, at: number, width: number, open: number, give: readonly number[], room = 0): Leaf[] {
  const turns: number[] = [], folds: number[] = [];
  for (let i = 0; i < pairs; i++) {
    const d = i - at, fold = (SHUT + (3 + (FOLD - 3) * near(d) - SHUT) * open) - give[i] * open, yaw = YAW * Math.max(-3, Math.min(3, d)) * open;
    turns.push(yaw + fold, yaw - fold);
    folds.push(fold, fold);
  }
  // 蝶番の場所を、左から順にたどる
  const hinge: [number, number][] = [[0, 0]];
  turns.forEach((turn, j) => hinge.push([hinge[j][0] + width * Math.cos(turn * RAD), hinge[j][1] - width * Math.sin(turn * RAD)]));
  const c = at * 2 + 1, k = Math.min(hinge.length - 2, Math.max(0, Math.floor(c))), u = c - k;
  // 端の一対は、少し外へ寄せる。片側が空いたままにならず、いつも、となりの扇が見える
  const lean = (at / (pairs - 1) - 0.5) * room * open;
  const cx = hinge[k][0] + (hinge[k + 1][0] - hinge[k][0]) * u - lean, cz = hinge[k][1] + (hinge[k + 1][1] - hinge[k][1]) * u;
  return turns.map((turn, j) => {
    // 左の手前から差す明かり
    const lit = (Math.cos(turn * RAD) - 0.38 * Math.sin(turn * RAD)) / 1.07;
    return { x: hinge[j][0] - cx, z: hinge[j][1] - cz, turn, shade: Math.min(0.62, Math.max(0, 0.93 - lit) * 0.86), crease: Math.min(1, folds[j] / 50) };
  });
}
