import { jitter } from './letters';

export type Spot = [number, number];
export interface Box { x: number; y: number; w: number; h: number; tilt: number }

/** 選んだ言葉に重なる、紙のかけらの形：[幅の割合, そこからはみ出す量, 高さの割合, そこからはみ出す量]。量は px で、大きな言葉でも、となりを隠しすぎない */
const SHARD: [number, number, number, number][] = [
  [-0.5, -62, -0.08, 0], [-0.5, -14, -0.5, 4], [-0.2, 0, -0.48, 6], [-0.17, 0, -0.5, -17], [0.22, 0, -0.5, 1], [0.5, 8, -0.5, -21], [0.5, 22, -0.3, 0],
  [0.5, 72, 0.02, 0], [0.5, 18, 0.24, 0], [0.5, 30, 0.5, 12], [0.18, 0, 0.5, -2], [0.12, 0, 0.5, 18], [-0.3, 0, 0.5, 0], [-0.5, -30, 0.5, 12], [-0.5, -12, 0.18, 0],
];

const turn = ([x, y]: Spot, { x: cx, y: cy, w, h, tilt }: Box): Spot => [cx + w / 2 + x * Math.cos(tilt) - y * Math.sin(tilt), cy + h / 2 + x * Math.sin(tilt) + y * Math.cos(tilt)];

/** box に重なるかけら。seed ごとに切り口が違い、fat で太り、thin で薄い刃になる */
export function shard(box: Box, seed: number, fat = 1, thin = 1): Spot[] {
  const reach = Math.min(1, box.h / 90);
  return SHARD.map(([u, out, v, over], i) => turn([(u * box.w + out * reach) * fat + jitter(seed, i) * 9 * reach, (v * box.h + over * reach) * fat * thin + jitter(seed, i + 20) * 6 * reach], box));
}
/** 2 つの言葉に、同時にかかる帯。渡っていく途中の 1 枚 */
export function bridge(a: Box, b: Box): Spot[] {
  const at = (box: Box, u: number, v: number) => turn([u * box.w, v * box.h], box), down = b.y > a.y;
  const [top, low] = down ? [a, b] : [b, a];
  return [at(top, -0.54, 0.1), at(top, -0.4, -0.5), at(top, 0.3, -0.34), at(top, 0.62, 0.2), at(low, 0.58, -0.1), at(low, 0.44, 0.5), at(low, -0.2, 0.34), at(low, -0.6, 0.02)];
}
export const outline = (spots: Spot[]) => `polygon(${spots.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
/** かけらの外側に、白い紙の縁を残す（縁の太さは、場所ごとに違う） */
export function rim(spots: Spot[], wide = 7): Spot[] {
  const [cx, cy] = [spots.reduce((sum, p) => sum + p[0], 0) / spots.length, spots.reduce((sum, p) => sum + p[1], 0) / spots.length];
  return spots.map(([x, y], i) => { const [dx, dy] = [x - cx, y - cy], long = Math.hypot(dx, dy) || 1, k = wide * (1 + jitter(i, 4) * 0.55); return [x + dx / long * k, y + dy / long * k * 1.25]; });
}

/** 1 コマの長さ。この世界のものは、どれも、毎秒 12 コマで、止まりながら動く */
export const BEAT = 83;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const held = (poses: Spot[][], el: HTMLElement, wide: number, timing: KeyframeAnimationOptions) => {
  const frames = poses.map(spots => ({ clipPath: outline(wide ? rim(spots, wide) : spots), easing: 'steps(1, end)' }));
  return el.animate([...frames, frames.at(-1)!], { fill: 'forwards', ...timing });
};

export type Shape = (seed: number, fat?: number, thin?: number) => Spot[];
/** 赤いかけらを、to の形へ跳ばす：伸びて両方にかかり（over）、薄い刃になって着き、ふくらんで、戻る。着いたあとは、ゆっくり切り口が変わり続ける */
export function leap(faces: { el: HTMLElement; wide: number }[], over: Spot[] | null, to: Shape, seed: number) {
  const poses = [...(over ? [over] : []), to(seed, 1.18, 0.16), to(seed + 1, 1.12), to(seed + 2, 0.93), to(seed)];
  for (const { el, wide } of faces) {
    for (const old of el.getAnimations()) old.cancel();
    if (calm) { el.style.clipPath = outline(wide ? rim(to(seed), wide) : to(seed)); continue; }
    held(poses, el, wide, { duration: poses.length * BEAT * 0.72 });
    held([to(seed), to(seed + 5), to(seed + 9)], el, wide, { duration: BEAT * 10, delay: poses.length * BEAT * 0.72, iterations: Infinity, fill: 'none' });
  }
}
/** 進み具合（0〜1）を、止まりながら進み、少し行きすぎて戻る、8 コマの動きに直す */
export const beaten = (x: number) => [0, 0.06, 0.24, 0.52, 0.82, 1.05, 0.98, 1][Math.min(7, Math.floor(x * 8))];
