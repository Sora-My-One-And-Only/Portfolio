import { CatmullRomCurve3, MathUtils, Vector3, type Vector3Tuple } from 'three';
import { SEAMS } from '../scene/runner';

/** カメラの置き場所。at は目、to は見る所。chapter は、その場所にいる章の番号（表紙が 0） */
export interface Shot {
  chapter: number;
  at: Vector3Tuple;
  to: Vector3Tuple;
  /** 横長の画面での、縦の画角（度） */
  fov?: number;
  /** 縦長の画面で、見る所を左右へずらす量（m） */
  tall?: number;
  /** 横長の画面で、奥の一点を、画面の真ん中からずらす量（右の端が 1）。向きを変えずに、文字の場所を空ける */
  shift?: number;
  /** 横長の版面（Set3D の wide）を使う間だけの、画角とずらす量。書いた所では、横幅が足りなくても、横の画角を 16:9 のときのまま保つ（となりに文字が来る物を、文字の下まで広がらせない） */
  wide?: Pick<Shot, 'fov' | 'shift'>;
}

/** 章の数字から、カメラの道の上の場所へ。撮る場所の間は、なめらかに加速して、なめらかに止まる */
export function road(shots: Shot[]) {
  if (shots.length === 1) shots = [shots[0], { ...shots[0], chapter: shots[0].chapter + 1 }];
  const curve = (pick: (shot: Shot) => Vector3Tuple) => new CatmullRomCurve3(shots.map(shot => new Vector3(...pick(shot))), false, 'centripetal');
  const [eye, aim] = [curve(shot => shot.at), curve(shot => shot.to)];
  const last = shots.length - 1;
  const broad = shots.map(shot => ({ ...shot, ...shot.wide }));
  return (chapter: number, at: Vector3, to: Vector3, wide = false) => {
    let i = 0;
    while (i < last - 1 && chapter >= shots[i + 1].chapter) i++;
    const [a, b] = (wide ? broad : shots).slice(i, i + 2);
    const t = MathUtils.clamp((chapter - a.chapter) / (b.chapter - a.chapter), 0, 1);
    const eased = MathUtils.lerp(t, MathUtils.smootherstep(t, 0, 1), 0.72);
    eye.getPoint((i + eased) / last, at);
    aim.getPoint((i + eased) / last, to);
    return { fov: MathUtils.lerp(a.fov ?? 40, b.fov ?? 40, eased), tall: MathUtils.lerp(a.tall ?? 0, b.tall ?? 0, eased), shift: MathUtils.lerp(a.shift ?? 0, b.shift ?? 0, eased), steady: wide && !!a.wide };
  };
}

/** 章の変わり目の幕。文字が引いてから暗くなり、次の題名が消えるころに開く。0 で開ききり、1 で真っ暗。at は、いま近い変わり目（入る先の章） */
export function veiled(only: (chapter: number) => boolean = () => true) {
  let [past, at] = [9, 0];
  for (const [i, id] of SEAMS.entries()) {
    if (!only(i + 1)) continue;
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top === undefined) continue;
    const here = 0.55 - top / innerHeight;
    if (Math.abs(here) < Math.abs(past)) [past, at] = [here, i + 1];
  }
  return { power: past < 0 ? MathUtils.smoothstep(past, -0.36, -0.16) : 1 - MathUtils.smoothstep(past, 0.24, 0.5), at };
}
