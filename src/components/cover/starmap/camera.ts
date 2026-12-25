import type { Vec3 } from './places';

/** 銀河を外から見る目。まわりを回る角度と、見下ろす角度（真上が π/2）、見ている点と、そこからの遠さ */
export interface View { azimuth: number; elevation: number; distance: number; target: Vec3; /** 見ている点を、画面の真ん中から、どれだけ上に置くか（画面の高さの半分を 1 とする） */ lift: number }

/** 画面の高さの半分を 1 としたときの、焦点までの長さ */
export const FOCAL = 1.7;
/** はじめに画面いっぱいに見えている宇宙が、銀河の円盤の上で占める高さの半分（銀河の半径を 1 とする）。小さいほど、遠くまで引いたように見える */
export const SHEET = 0.16;
/** 球の直径を、標志の絵の 1 辺の何倍にするか。標志が、まるごと球の中に収まる大きさ */
export const GLOBE = 1.5;

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export function basisOf({ azimuth, elevation, distance, target }: View) {
  const [sa, ca, se, ce] = [Math.sin(azimuth), Math.cos(azimuth), Math.sin(elevation), Math.cos(elevation)];
  const back: Vec3 = [ce * sa, se, ce * ca];
  return {
    eye: target.map((v, i) => v + back[i] * distance) as Vec3,
    right: [ca, 0, -sa] as Vec3,
    up: [-se * sa, ce, -se * ca] as Vec3,
    ahead: back.map(v => -v) as Vec3,
  };
}
export type Basis = ReturnType<typeof basisOf>;

/** 宇宙の中の 1 点が、画面のどこに、どれだけの大きさで見えるか（size は、長さ 1 が何 px になるか） */
export function project(point: Vec3, { eye, right, up, ahead }: Basis, lift: number, width: number, height: number) {
  const to = point.map((v, i) => v - eye[i]) as Vec3;
  const deep = Math.max(0.02, dot(to, ahead));
  const size = (FOCAL * height) / 2 / deep;
  return { x: width / 2 + dot(to, right) * size, y: height / 2 - dot(to, up) * size - (lift * height) / 2, size, deep };
}

/** 端に空ける幅（px）と、下のボタンのために空ける高さ */
const EDGE = 14, FLOOR = 96;

/**
 * 画面に合わせた、開いたときの見え方：目の前に銀河を 1 つ大きく置き、奥に、真ん中の銀河と、残りの銀河が見える。横長では斜めから、縦長では上のほうから見下ろす。
 * 目の前の銀河の球が横に収まり、いちばん奥の銀河までが縦に収まる所まで、近づく。
 */
export function framing(width: number, height: number, ring: number, size: number) {
  const tall = Math.min(1, Math.max(0, (height / width - 0.62) / 0.9));
  const elevation = 0.56 + 0.36 * tall;
  /** 球の半径（銀河の半径を 1 とする）。狭い画面では、指で押せるよう大きくする */
  const globe = 0.2 + 0.07 * tall;
  /** 見ている点。真ん中の銀河と、目の前の銀河の間に置く */
  const reach = ring * 0.5;
  const fit = (distance: number) => {
    const eye = basisOf({ azimuth: 0, elevation, distance, target: [0, 0, reach], lift: 0 });
    let [side, top, bottom] = [0, 0, 0];
    for (let i = 0; i <= 24; i++) {
      const [x, z] = [Math.sin((i / 24) * Math.PI) * size * 0.72, Math.cos((i / 24) * Math.PI) * size * 0.72];
      const front = project([x, size * 0.2, ring + z], eye, 0, width, height);
      side = Math.max(side, front.x + front.size * size * globe - width / 2);
      bottom = Math.max(bottom, front.y + front.size * size * globe - height / 2);
      const back = project([x, size * 0.3 + 0.12, z - ring], eye, 0, width, height);
      top = Math.max(top, height / 2 - back.y + back.size * size * globe);
    }
    return { side, top, bottom };
  };
  let [near, far] = [1, 12];
  for (let i = 0; i < 22; i++) {
    const middle = (near + far) / 2;
    const { side, top, bottom } = fit(middle);
    if (side > width / 2 - EDGE || top + bottom > height - EDGE - FLOOR) near = middle; else far = middle;
  }
  const { top, bottom } = fit(far);
  // 上の余りと下の余りを、そろえる
  return { elevation, globe, reach, distance: far, lift: (bottom - top + FLOOR - EDGE) / height };
}
export type Framing = ReturnType<typeof framing>;
