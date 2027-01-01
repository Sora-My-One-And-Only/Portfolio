import { type Material, type Object3D, Vector3 } from 'three';
import { link } from '../../walk/link';
import { clamp } from '../maths';
import { BLUE, CREAM, GREEN, RED, YELLOW } from './pal';
import { slab } from './props';
import { onPlane, type Plane, REACH } from './route';
import { FRONT_WORKS } from '../../../content/front-page';

export interface Seat { stop: number; x: number; y: number; w: number; h: number; one: HTMLElement }
/** 札や板のふちの太さ（px）。画面の部品は、この内側に重なる */
export const RIM = 13;
const FRAMES = [RED, BLUE, YELLOW, GREEN, CREAM];
/** 画面の部品と、その下の板を、同じだけずらして傾ける */
export function lean({ one }: Seat, dx: number, dy: number, deg: number) { one.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${deg.toFixed(3)}deg)`; }
/** out は、面から手前へ出す長さ（m）。近づく分だけ縮めて、画面の部品と、ぴったり重なって見えるようにする */
export const nearer = (out: number) => 1 - out / REACH;
export function hang(mesh: Object3D, plane: Plane, { x, y, w, h }: Seat, dx = 0, dy = 0, deg = 0, out = 0) { const [k, cx, cy] = [nearer(out), plane.wide / 2, plane.high / 2]; onPlane(plane, cx + (x + w / 2 + dx - cx) * k, cy + (y + h / 2 + dy - cy) * k, out, mesh.position); mesh.quaternion.copy(plane.turn); mesh.rotateZ(-deg * Math.PI / 180); }

/** 作品の大きな板。2 羽が両端を持って、走って運びこむ。着いた所で止まりきれず、少し行きすぎて、戻る */
export function haul(parent: Object3D, material: Material) {
  const boards = FRONT_WORKS.map((_, i) => ({ board: slab(FRAMES[i % 5], 11 + i * 5, material, { thick: 0.10, paper: 0.09 }), x: 1e4, v: 0, tilt: 0, spin: 0, run: 0, crew: i % 2, home: false })); boards.forEach(({ board }) => parent.add(board.mesh));
  let [shown, crew, first] = [link.work, 0, true];
  const ends = [new Vector3(), new Vector3()];
  return {
    boards,
    /** 運んでいる組（0 か 1）ごとの、板 */
    crewed: (n: number) => boards.filter(one => one.crew === n && one.board.mesh.visible).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0] ?? null,
    get busy() { return boards.some(one => one.home && Math.abs(one.x) > 0.05); },
    /** 端の、持つ所。s は -1 が左、k は 0 が下、1 が上 */
    grip(n: number, s: number, k: number, to: Vector3) { const { board } = boards[n]; return to.set(s * (board.w / 2 - 0.02), board.h * (-0.40 + k * 0.42), 0.05).applyMatrix4(board.mesh.matrixWorld); },
    tick(dt: number, calm: boolean, on: boolean, plane: Plane | null, seats: Seat[]) {
      if (!plane || !seats.length) { boards.forEach(({ board }) => { board.mesh.visible = false; }); first = true; return; }
      const wide = Math.max(...seats.map(one => one.x + one.w / 2)), span = (Math.max(innerWidth - wide, wide) + seats[0].w * 0.62) * plane.unit + 1.1;
      if (first) { shown = link.work; boards.forEach((one, i) => { one.home = i === shown; one.x = one.home ? 0 : 1e4; one.v = 0; }); boards[shown].crew = crew; first = false; }
      if (link.work !== shown) { const old = boards[shown], next = boards[link.work]; old.home = false; shown = link.work; crew = 1 - old.crew; next.crew = crew; next.home = true; if (Math.abs(next.x) > span * 1.2) { next.x = link.way * span * 1.06; next.v = -link.way * 9; } }
      boards.forEach((one, i) => {
        const { board, home } = one, seat = seats.find(({ one: el }) => el.dataset.seat === `shot-${i}`); if (!seat) { board.mesh.visible = false; return; }
        if (calm) { one.x = home ? 0 : 1e4; one.v = one.tilt = 0; } else if (home) { const push = -one.x * 27 - one.v * 7.2; one.v += clamp(push, -46, 46) * dt; one.x += one.v * dt; one.spin += (-one.tilt * 95 - one.spin * 6.2 - clamp(push, -30, 30) * 0.40) * dt; } else if (Math.abs(one.x) < span * 1.1) { const way = -link.way; one.v += (way * 15 - one.v) * (1 - Math.exp(-dt * 3.4)); one.x += one.v * dt; one.spin += (-one.tilt * 60 - one.spin * 6 + way * 7) * dt; } else { one.x = 1e4; one.v = one.tilt = one.spin = 0; }
        one.tilt = clamp(one.tilt + one.spin * dt, -6, 6); one.run += Math.abs(one.v) * dt;
        const shows = on && Math.abs(one.x) < span * 1.1, px = one.x / plane.unit, hop = Math.abs(Math.sin(one.run * 3.6)) * Math.min(1, Math.abs(one.v) / 4) * 13; board.mesh.visible = shows; seat.one.style.visibility = shows ? '' : 'hidden'; if (!shows) return;
        board.fit((seat.w + RIM * 2) * plane.unit, (seat.h + RIM * 2) * plane.unit); hang(board.mesh, plane, seat, px, -hop, one.tilt, -0.012); board.mesh.updateMatrixWorld(); lean(seat, px, -hop, one.tilt);
      });
    },
    /** 板の端の、足もと */
    foot(n: number, s: number, plane: Plane) { const { board } = boards[n], to = ends[+(s > 0)]; return to.set(s * (board.w / 2 + 0.20), 0, 0).applyMatrix4(board.mesh.matrixWorld).addScaledVector(plane.face, -0.10); },
  };
}
