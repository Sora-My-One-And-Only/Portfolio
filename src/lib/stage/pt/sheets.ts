import { Matrix3, Matrix4, PerspectiveCamera } from 'three';
import { seatIn } from '../../seat';
import { type Pose, put, RESTS, wallFrom } from './path';
import type { Rect } from './shelf';

const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'];
export { IDS };
/**
 * 壁に書いた文章：章に着いた所から見た形で、画面に組んでおき、歩いている間は、壁の面と同じ見え方になるよう、画面の要素を傾ける。
 * 立ち止まると、何も掛けないので、字がにじまない
 */
export function sheets() {
  const lens = new PerspectiveCamera(), view = new Matrix4(), now = new Matrix3(), turned = new Matrix3(), was = IDS.map(() => ''), rests: Matrix3[] = []; let [W, H, slim] = [1, 1, false];
  /** 壁の上の場所（m。右・上）を、画面の点（px）へ写す、3×3 の行列 */
  function plane(eye: PerspectiveCamera, [at, to]: ReturnType<typeof wallFrom>, out: Matrix3, [w, h] = [W, H]) {
    const m = view.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse).elements, col = (x: number, y: number, z: number, one: number) => { const c = [0, 1, 3].map(k => m[k] * x + m[k + 4] * y + m[k + 8] * z + m[k + 12] * one); return [(c[0] + c[2]) * w * 0.5, (c[2] - c[1]) * h * 0.5, c[2]]; }, [u, v, o] = [col(to.x, to.y, to.z, 0), col(0, 1, 0, 0), col(at.x, at.y, at.z, 1)]; return out.set(u[0], v[0], o[0], u[1], v[1], o[1], u[2], v[2], o[2]);
  }
  const part = (i: number, name: string) => document.querySelector<HTMLElement>(`#${IDS[i]} ${name}`);
  function spot(i: number, x: number, y: number): [number, number] { const e = rests[i].elements, w = e[2] * x + e[5] * y + e[8]; return [(e[0] * x + e[3] * y + e[6]) / w, (e[1] * x + e[4] * y + e[7]) / w]; }
  return {
    /** views は、章ごとの、廊下が見える所の大きさ（px）。band なら、その場所は、章の中の帯（.hw-band） */
    sized(w: number, h: number, shift: Partial<Pose>[], views: { w: number; h: number }[], band: boolean) { [W, H, slim] = [w, h, band]; was.fill(''); RESTS.forEach((pose, i) => { const { w: a, h: b } = views[i]; put(lens, { ...pose, ...shift[i] }, a / b); rests[i] = plane(lens, wallFrom(i, i), new Matrix3(), [a, b]).invert(); }); },
    /** 立ち止まった所で、その画面の点（px）にある、壁の上の場所（m） */ spot,
    /** 章の部品の、壁の上の四角（m） */
    rect(i: number, name: string): Rect | null { const root = part(i, '.hw-view'), s = seatIn(part(i, name), root), off = slim ? seatIn(part(i, '.hw-band'), root) : { x: 0, y: 0 }; if (!s || !off) return null; const [a, b] = [spot(i, s.x - off.x, s.y - off.y), spot(i, s.x + s.w - off.x, s.y + s.h - off.y)]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, w: b[0] - a[0], h: a[1] - b[1] }; },
    /** show は、文章の濃さ（0〜1）。eye は、いまの回の廊下の中のカメラ */
    set(i: number, show: number, eye: PerspectiveCamera, lap: number) {
      const wall = part(i, '.hw-wall'), frame = part(i, '.hw-view'); if (!wall || !frame) return; let move = 'none';
      if (show > 0) {
        const e = turned.multiplyMatrices(plane(eye, wallFrom(i, lap), now), rests[i]).elements, k = 1 / (e[8] || 1), [a, d, g, b, h2, h, c, f] = e.slice(0, 8).map(v => v * k), corner = (x: number, y: number) => (g * x + h * y + 1) * e[8];
        // 壁の一部が、目のうしろへ回っている間は、見せない
        if (Math.min(corner(0, 0), corner(W, 0), corner(0, H), corner(W, H)) < 0.12) show = 0;
        else if (Math.abs(a - 1) + Math.abs(h2 - 1) + (Math.abs(b) + Math.abs(d)) + (Math.abs(g) + Math.abs(h)) * W < 0.0015) move = Math.abs(c) + Math.abs(f) < 0.4 ? 'none' : `translate3d(${Math.abs(c - Math.round(c)) < 0.12 ? Math.round(c) : c.toFixed(2)}px, ${f.toFixed(1)}px, 0)`;
        else move = `matrix3d(${[a, d, 0, g, b, h2, 0, h, 0, 0, 1, 0, c, f, 0, 1].map(v => +v.toFixed(8)).join(',')})`;
      }
      const next = `${show.toFixed(3)}|${move}`; if (next === was[i] && frame.dataset.set) return; was[i] = next; frame.dataset.set = '1';
      frame.style.setProperty('--show', show.toFixed(3)); wall.style.transform = move; frame.toggleAttribute('data-gone', show <= 0.002); frame.toggleAttribute('data-here', show > 0.6);
    },
    clear() { was.fill(''); IDS.forEach((_, i) => { const frame = part(i, '.hw-view'), wall = part(i, '.hw-wall'); if (!frame?.dataset.set) return; delete frame.dataset.set; frame.style.removeProperty('--show'); wall?.style.removeProperty('transform'); frame.removeAttribute('data-gone'); frame.removeAttribute('data-here'); }); },
  };
}
export type Sheets = ReturnType<typeof sheets>;
