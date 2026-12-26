import { behind, seenAt, type Framing } from './plates';
import type { Moment } from './runner';

/**
 * 表紙の広場（scripts/scenes/rift_hall.py）の、地面の上の場所と、画面の上の場所を行き来する。
 * 場所は Blender と同じ [横, 奥, 高さ]（m）。真ん中の台が (0, 0)、手前が負
 */
const EYE = [0, -17.2, 2.5], TILT = Math.atan2(1.5, 17.2);
/** レンズ（31 mm）の、絵の高さに対する広がり。絵は 16:9 */
const LENS = 31 / 36 * 16 / 9;
const [C, S] = [Math.cos(TILT), Math.sin(TILT)];

/** 台の段：半径と、上の面の高さ。いちばん外が、石畳 */
const STEPS = [[1.45, 1.40], [2.1, 1.2], [2.75, 0.76], [3.3, 0.36]];
export const FLOOR = -0.1;
/** 石畳の広さ */
export const PLAZA = 7;

/** その場所の、地面の高さ */
export const heightAt = (x: number, y: number) => STEPS.find(([r]) => Math.hypot(x, y) < r)?.[1] ?? FLOOR;

/** 奥行きの絵（近いほど 1）と同じ数え方の、近さ */
const nearness = (far: number) => 1 - Math.min(1, Math.max(0, Math.log(Math.max(far, 4) / 4) / Math.log(30)));

/** 広場の場所が、画面のどこに見えるか（左下が 0）と、1 m が画面の高さの何倍か・カメラからの奥行き */
export function onScreen(framing: Framing, [x, y, z]: readonly number[]) {
  const [dy, dz] = [y - EYE[1], z - EYE[2]];
  const far = dy * C + dz * S;
  const { at, scale } = seenAt(framing, [0.5 + (x / far) * LENS * 9 / 16, 0.5 + ((dz * C - dy * S) / far) * LENS], nearness(far));
  return { at, size: LENS / far * scale, far };
}

/** 画面のその点に見えている、広場の場所。石畳より奥（壁・木・空）なら null */
export function onGround(framing: Framing, at: readonly number[]): [number, number, number] | null {
  let [near, found]: [number, [number, number, number] | null] = [0.55, null];
  // 近さによって、ずれる分が変わるので、近づけながら求める
  for (let k = 0; k < 3; k++) {
    const q = behind(framing, at, near);
    const [across, rise] = [(q[0] - 0.5) / LENS * 16 / 9, (q[1] - 0.5) / LENS];
    const [dy, dz] = [C - rise * S, S + rise * C];
    const hit = (height: number): [number, number, number] | null => {
      const far = (height - EYE[2]) / dz;
      return dz < -0.01 && far > 0 ? [across * far, EYE[1] + dy * far, height] : null;
    };
    // 手前から見えるのは、いちばん先に当たる段
    found = null;
    for (const [radius, height] of STEPS) {
      const on = hit(height);
      if (on && Math.hypot(on[0], on[1]) < radius) { found = on; break; }
    }
    found ??= hit(FLOOR);
    if (!found) return null;
    near = nearness((found[1] - EYE[1]) * C + (found[2] - EYE[2]) * S);
  }
  return found && found[1] < PLAZA && Math.hypot(found[0], found[1]) < PLAZA + 4 ? found : null;
}

/** スクロールもマウスも動かしていないときの写り方。物の居場所を、窓の形から決めるのに使う */
export function stillOf({ aspect }: Moment): Framing {
  const span = (aspect > 16 / 9 ? [1, 16 / 9 / aspect] : [aspect * 9 / 16, 1]).map(v => v / 1.035) as [number, number];
  return { plate: 0, mid: [0.5, 0.5], span, push: 0, lean: [0, 0] };
}
/** 画面の端に置いた、いちばん手前の物が、マウスとスクロールに合わせてずれた所 */
export const nearby = ({ span, push, lean }: Framing, at: readonly number[]) => at.map((v, k) => 0.5 + (v - 0.5 - lean[k] * 0.78 / span[k]) * (1 + push * 1.65)) as [number, number];

/** いま広場が見えている場面。閉じている間は、見えないほうの場面を返してもよい（霧に隠れるので） */
export const plazaOf = (framings: readonly Framing[]) => framings[framings[1].plate === 1 ? 1 : 0];

/** お礼の章では、朝の光になる。0 が夜、1 が朝 */
export const dawnOf = ({ chapter }: Moment) => (chapter > 3 ? 1 : 0);

/** 広場の光を、上に重ねる絵にも掛ける */
export const lightOf = (now: Moment): readonly [number, number, number] => (dawnOf(now) ? [1.04, 0.97, 0.84] : [0.74, 0.88, 0.98]);

/** 縦長の画面のお礼では、ボタンと断り書きで広場が埋まるので、雪うさぎも茂みも置かない（CSS の max-aspect-ratio: 7/10 とそろえる） */
export const crowded = (now: Moment) => dawnOf(now) === 1 && now.aspect < 0.7;

/** 画面のいちばん下で、ヘッダーの帯に隠れる高さ（狭い画面だけ。画面の高さに対する割合。CSS の 56px とそろえる） */
export const hiddenBelow = () => (innerWidth < 1024 ? 56 / innerHeight : 0);
