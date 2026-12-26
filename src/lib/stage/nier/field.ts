import { DataTexture, FloatType, NearestFilter, RedFormat } from 'three';
import { orderAt } from '../../nier/swarm';
import { dice, plotAt, type Plot } from './plan';
import { COS, onGround, PEAK, RIGHT, SIN, AHEAD, type View } from './view';

/** 正文や見出しの場所。ここにかかる建物は、押しつぶされる。front は、その下の縁より手前だけ（うさぎの足もとなど） */
export interface Press { left: number; right: number; top: number; bottom: number; front?: boolean }
/** 決まった場所に、決まった形で建つもの */
export interface Stand { id: string; x: number; z: number; tall: number }

const FREE = 1e9;
/** 墨の升が、まばらになりながら、外へ散っていく幅（升） */
const FRAY = 5;
/** 塔は、段々に細くなる。ほかは、うさぎの立つ、平らな屋上 */
function shaped(stand: Stand, x: number, z: number): number | null {
  const [dx, dz] = [Math.abs(x - stand.x), Math.abs(z - stand.z)], far = Math.max(dx, dz);
  if (stand.id !== 'tower') return far <= 2 ? stand.tall : null;
  if (far > 5) return null;
  return far > 4 ? 1 : far > 3 ? Math.round(5 + dice(x, z, 21) * 3) : far > 2 ? Math.round(stand.tall * 0.62 - dice(x, z, 22) * 5) : far > 1 ? Math.round(stand.tall * 0.86 - dice(x, z, 23) * 3) : stand.tall;
}

/**
 * 見えている範囲の、升目ごとの高さ。範囲が動いたら、はみ出した列だけを、反対側で使い回す（番号は、いつも升目の番号を数で割った余り）。
 * 高さの表は、そのまま影の計算にも使う
 */
export function field(view: View) {
  const reach = [[-2, -2], [view.wide / view.k + 2, -2], [-2, 0], [view.wide / view.k + 2, 0]].map(([x, y], i) => onGround({ ...view, x: 0, z: 0 }, x * view.k, i < 2 ? y * view.k : view.high + PEAK * view.k * COS));
  const [left, back] = [Math.min(...reach.map(p => p.x)), Math.min(...reach.map(p => p.z))];
  const nx = Math.ceil(Math.max(...reach.map(p => p.x)) - left) + 2, nz = Math.ceil(Math.max(...reach.map(p => p.z)) - back) + 2, all = nx * nz;
  const [xs, zs] = [new Int32Array(all).fill(FREE), new Int32Array(all).fill(FREE)], tall = new Float32Array(all), tops = new Float32Array(all), plots: Plot[] = new Array(all);
  const texture = new DataTexture(tops, nx, nz, RedFormat, FloatType);
  texture.minFilter = texture.magFilter = NearestFilter;
  let stands: Stand[] = [];
  const plot = (x: number, z: number): Plot => {
    for (const stand of stands) { const at = shaped(stand, x, z); if (at !== null) return { tall: at, kind: stand.id === 'tower' && at > 9 ? 2 : 0, broken: stand.id === 'tower' && at > 9 && at < stand.tall, held: stand.id !== 'tower' }; }
    return plotAt(x, z);
  };
  const half = view.k * 0.68, deep = view.k * 0.4, up = view.k * COS;

  return {
    size: [nx, nz] as [number, number], texture,
    build(next: Stand[]) { stands = next; for (let n = 0; n < all; n++) if (xs[n] !== FREE) plots[n] = plot(xs[n], zs[n]); },
    /** ある升の、いまの高さ */
    at(x: number, z: number) { const n = (((x % nx) + nx) % nx) + (((z % nz) + nz) % nz) * nx; return xs[n] === x && zs[n] === z ? tall[n] : plot(x, z).tall; },
    /**
     * 1 コマ進めて、立っている升を put へ渡す。wake は、街が組み上がり始めてからの秒数、rise は、お礼の章で街が空へ上がる割合、finger は、マウスの指す地面。
     * ink の範囲に入った升は、墨の色に裏返る。縁では、決まった順にまばらになり、ときどき、1 升ずつ裏返る
     */
    tick(v: View, dt: number, presses: Press[], wake: number, rise: number, finger: { x: number; z: number } | null, ink: Press | null, clock: number, sudden: boolean, put: (x: number, z: number, base: number, tall: number, plot: Plot, dark: boolean) => void) {
      const [ox, oz] = [Math.floor(v.x + left), Math.floor(v.z + back)], [ix, iz] = [((ox % nx) + nx) % nx, ((oz % nz) + nz) % nz];
      for (let j = 0; j < nz; j++) {
        const z = oz + ((j - iz + nz) % nz), dz = z - v.z;
        for (let i = 0; i < nx; i++) {
          const x = ox + ((i - ix + nx) % nx), n = i + j * nx, fresh = xs[n] !== x || zs[n] !== z;
          if (fresh) { xs[n] = x; zs[n] = z; plots[n] = plot(x, z); }
          const one = plots[n], dx = x - v.x;
          const sx = v.wide / 2 + v.k * (dx * RIGHT.x + dz * RIGHT.z), sy = v.high / 2 - v.k * SIN * (dx * AHEAD.x + dz * AHEAD.z);
          if (sx < -half || sx > v.wide + half || sy < -deep || sy > v.high + PEAK * up) { tall[n] = one.tall; tops[n] = rise > 0.4 ? 0 : one.tall; continue; }
          let want = one.tall;
          if (finger) { const far = (x - finger.x) ** 2 + (z - finger.z) ** 2; if (far < 14) want += Math.round(3.2 * Math.exp(-far * 0.3)) / 2; }
          for (const press of presses) {
            // 自分の立っている屋上は、下げない（下げると、足もとも一緒に下がって、きりがなくなる）
            if (press.front && one.held) continue;
            if (sx < press.left - half || sx > press.right + half || sy < press.top - deep) continue;
            const room = (sy - deep - press.bottom) / up;
            if (room <= 0) { if (!press.front) want = 0; } else if (room < want) want = Math.floor(room * 2) / 2;
          }
          if (wake < 3 && wake < 0.15 + sx / v.wide * 0.7 + dice(x, z, 31) * 0.5) want = 0;
          const old = tall[n];
          // 下がるときは、文章を待たせないように速く。上がるときは、積み上がるのが見える速さで
          tall[n] = fresh && wake > 3 || sudden ? want : want < old ? Math.max(want, old - dt * (26 + (old - want) * 9)) : Math.min(want, old + dt * (7 + (want - old) * 3.4));
          let [base, high] = [0, tall[n]];
          if (rise > 0) {
            const gone = Math.min(1, Math.max(0, (rise - dice(x, z, 32) * 0.34 - (1 - sy / v.high) * 0.12) / 0.5));
            if (gone > 0) { base = gone * gone * (v.high * 0.84 / up + PEAK + 26 * dice(x, z, 34)); high = Math.max(0.6, high * (1 - gone) + (0.6 + dice(x, z, 33) * 2) * gone); if (one.tall < 0.4 || base * up > sy + v.k * 3) high = 0; }
          }
          tops[n] = base > 0.02 ? 0 : high;
          const out = ink ? Math.max((ink.left - sx) / v.k, (sx - ink.right) / v.k, (ink.top - sy) / (v.k * SIN), (sy - ink.bottom) / (v.k * SIN)) : 9, dark = out < FRAY && out < (orderAt(x, z) * 0.55 + dice(x, z, 52) * 0.45) * FRAY + 0.45 * Math.sin(clock * 0.7 + dice(x, z, 53) * 40);
          if (high > 0.02 || dark) put(x, z, base, Math.max(0.03, high), one, dark);
        }
      }
      texture.needsUpdate = true;
    },
  };
}
export type Field = ReturnType<typeof field>;
