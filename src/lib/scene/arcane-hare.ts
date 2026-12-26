import { INK, TAU, blob, brush, curve, mix, ramp, type P } from './arcane-brush';

/**
 * 余白の落書きの、墨のうさぎ。写本の余白を走りまわる、あのうさぎたちの仲間。
 * 座標は、足もとの真ん中を 0、右と上を正とし、右を向く。座った姿の、耳の先までの高さが、およそ 57
 */
const { sin, cos, PI, min } = Math;

/** hip・chest・head・tail は、場所と半径。耳は、付け根・中ほど・先、足は、付け根・ひざ・先。2 本目は、奥のほう */
export type Pose = Record<'hip' | 'chest' | 'head' | 'tail' | 'ear' | 'ear2' | 'fore' | 'fore2' | 'hind' | 'hind2', number[]>;
export const POSES = {
  sit: {
    hip: [-6, 10.5, 10.5], chest: [3, 18, 7.4], head: [9, 29.5, 7.6], tail: [-16.5, 9, 3.8],
    ear: [6, 35, 2, 46, 4, 58], ear2: [11, 35, 12.5, 47, 18, 57], fore: [7, 13, 8.5, 6, 9.5, 1], fore2: [4, 13, 5, 6, 5.5, 1], hind: [-7, 8, 1, 2.6, 7, 1.4], hind2: [-6, 8, 3, 2.8, 9.5, 1.4],
  },
  // 伸びきって、宙を飛んでいるところ
  leap: {
    hip: [-13, 14, 9], chest: [9, 14.6, 7], head: [21, 20.5, 7], tail: [-21.5, 20, 3.5],
    ear: [18, 25, 6, 31.5, -7, 30], ear2: [20, 26, 9, 35, -3, 37], fore: [12, 11, 22, 8, 31, 4.5], fore2: [11, 12, 23, 11.5, 33, 10], hind: [-17, 11, -26, 7, -35, 4], hind2: [-16, 12, -27, 10.5, -36, 10],
  },
  // 前足の先へ、うしろ足を送りこんだところ
  gather: {
    hip: [-6, 15.5, 10], chest: [5, 14.5, 7.4], head: [15, 22.5, 7.2], tail: [-15.5, 19.5, 3.6],
    ear: [12, 28, 5, 37.5, -2, 44], ear2: [15, 28.5, 11, 40, 6, 49], fore: [7, 10, 1, 5, -5, 2], fore2: [8, 11, 4, 5, 0, 1.4], hind: [-7, 9, 4, 5, 12, 1.6], hind2: [-6, 9, 7, 6, 16, 3],
  },
  sleep: {
    hip: [-7, 9.4, 10], chest: [6, 7.4, 7.2], head: [15.5, 7, 7], tail: [-17.6, 8, 3.8],
    ear: [12, 12, 2, 18.5, -10, 17], ear2: [14, 13, 5, 22, -6, 23.5], fore: [9, 3, 14, 1.8, 20, 1.6], fore2: [9, 3, 15, 2, 22, 1.8], hind: [-8, 4, -1, 2, 6, 1.6], hind2: [-8, 4, 1, 2, 8, 1.8],
  },
  // 驚いて、立ち上がったところ
  alert: {
    hip: [-3, 11, 9.6], chest: [2, 25, 7.2], head: [5, 38.5, 7.6], tail: [-12.6, 8.4, 3.8],
    ear: [2, 44, 0, 56, -2, 69], ear2: [8, 44, 10, 56, 12, 68], fore: [6, 24, 11, 19, 12, 13], fore2: [5, 26, 12, 23, 14, 17], hind: [-3, 7, 3, 2.6, 9, 1.4], hind2: [-2, 7, 5, 2.8, 11.5, 1.4],
  },
} satisfies Record<string, Pose>;

/** 2 つの姿の間。返すのは新しい姿なので、書き換えてもよい */
export const between = (a: Pose, b: Pose, t: number) => Object.fromEntries(Object.entries(a).map(([part, all]) => [part, all.map((v, i) => mix(v, b[part as keyof Pose][i], t))])) as unknown as Pose;
/** 走る姿。round は、何歩めか（1 で、ひと跳び）。lift は、地面からの高さ */
export function gallop(round: number): { pose: Pose; lift: number } {
  const t = 0.5 - 0.5 * cos(round * TAU);
  return { pose: between(POSES.gather, POSES.leap, t), lift: 7 * ramp(0.15, 0.95, t) };
}

const WHOLE = ['ear2', 'body', 'ear'] as const;
export interface Look {
  /** 目：1 で開き、0 で閉じる */
  eye?: number;
  /** null なら、その形に紙を抜く */
  color?: string | null;
  /** 耳を描く所を分けて呼ぶとき（帽子を、耳と頭の間にはさむ）の、描く所 */
  parts?: readonly (typeof WHOLE)[number][];
  /** ひと回り太い影の形だけを描く。先に敷いておくと、うしろの線や色と、うさぎが混ざらない */
  halo?: number;
}
/** 墨のうさぎを、いまの場所に描く。どの形も墨 1 色で、手前の形のまわりにだけ、紙の細いすき間を残す */
export function hare(ctx: CanvasRenderingContext2D, { hip, chest, head, tail, ear, ear2, fore, fore2, hind, hind2 }: Pose, { eye = 1, color = INK, parts = WHOLE, halo = 0 }: Look = {}) {
  const trio = (v: readonly number[]) => curve([[v[0], v[1]], [v[2], v[3]], [v[4], v[5]]], 9);
  const line = (points: readonly P[], width: (t: number) => number, seed: number, hairs: number, gap: number, rough: number) => brush(ctx, points, width, color, halo ? { grow: halo, seed, rough } : { seed, hairs, gap, rough });
  // 耳は、中ほどがいちばん太く、先は筆を抜いたようにとがる
  const lobe = (v: readonly number[], seed: number, gap = 0) => line(trio(v), t => 0.3 + 3.7 * sin(PI * min(1, 0.14 + t * 0.88)) ** 0.8 * (1 - 0.25 * t), seed, 4, gap, 0.14);
  const leg = (v: readonly number[], thick: number, seed: number, gap = 0) => line(trio(v), t => mix(thick, 1.7, ramp(0, 0.7, t)) * (1 - 0.3 * ramp(0.86, 1, t)), seed, 2, gap, 0.12);
  if (parts.includes('ear2')) lobe(ear2, 2);
  if (parts.includes('body')) {
    leg(fore2, 3, 3);
    leg(hind2, 4.2, 4);
    // 胴は、腰から頭まで、太さを変えながらひと息に
    const spine = curve([[hip[0] - hip[2] * 0.42, hip[1] - 0.6], [hip[0], hip[1]], [mix(hip[0], chest[0], 0.5), mix(hip[1], chest[1], 0.5) + 1.4], [chest[0], chest[1]], [mix(chest[0], head[0], 0.55), mix(chest[1], head[1], 0.55)], [head[0], head[1]]], 8);
    const wide = [hip[2] * 0.84, hip[2], mix(hip[2], chest[2], 0.45), chest[2], chest[2] * 0.72, head[2] * 0.8];
    // 背中が深く曲がっても、くぼみに穴があかないように、下に 1 つ置く
    blob(ctx, mix(hip[0], chest[0], 0.5), mix(hip[1], chest[1], 0.5) + 1, mix(hip[2], chest[2], 0.5) * 0.98 + halo, color, 3, 0.05);
    line(spine, t => { const at = min(4.999, t * 5), i = Math.floor(at); return mix(wide[i], wide[i + 1], ramp(0, 1, at - i)); }, 5, 9, 0, 0.05);
    // しっぽは、筆の腹で、ちょんと置く
    if (!halo) blob(ctx, tail[0], tail[1], tail[2] * 1.05 + 0.8, null, 8, 0.2);
    blob(ctx, tail[0], tail[1], tail[2] * 1.05 + halo, color, 8, 0.2);
    // 太ももは、丸い 1 画
    line(curve([[hind[0] + 1, hind[1] + 6], [hind[0] - 1.5, hind[1] + 1], [mix(hind[0], hind[2], 0.6), mix(hind[1], hind[3], 0.6)], [hind[2], hind[3]], [hind[4], hind[5]]], 7), t => mix(1.2, 5.4, ramp(0, 0.28, t)) * mix(1, 0.3, ramp(0.36, 0.8, t)) * (1 - 0.35 * ramp(0.9, 1, t)), 6, 3, 0.8, 0.08);
    leg(fore, 3.2, 7, 0.7);
    // 頭。鼻先へ向かって、少し細くなる
    const [hx, hy, hr] = head;
    line(curve([[hx - hr * 0.42, hy + hr * 0.12], [hx, hy + hr * 0.08], [hx + hr * 0.5, hy - hr * 0.16], [hx + hr * 0.96, hy - hr * 0.34]], 7), t => hr * mix(1, 0.46, ramp(0.05, 1, t)), 9, 3, 0, 0.05);
    if (!halo) {
      for (const lift of [-1, 0.6]) brush(ctx, [[hx + hr * 0.98, hy - hr * 0.5], [hx + hr * 1.5, hy - hr * 0.52 + lift], [hx + hr * 2, hy - hr * 0.62 + lift * 2.6]], t => 0.32 * (1 - t), color);
      const [ex, ey] = [hx + 1.8, hy + 1.2];
      // 標志のうさぎと同じ、ばつ印のボタンの目
      if (eye > 0.35) { blob(ctx, ex, ey, 2.8, null, 4, 0.06); for (const way of [-1, 1]) brush(ctx, [[ex - 1.4, ey - 1.3 * way], [ex, ey], [ex + 1.4, ey + 1.3 * way]], () => 0.46, color); }
      else brush(ctx, curve([[ex - 2.6, ey + 0.5], [ex, ey - 0.9], [ex + 2.6, ey + 0.5]], 5), t => 0.25 + 0.4 * sin(PI * t), null);
    }
  }
  if (parts.includes('ear')) lobe(ear, 10, 0.8);
}
