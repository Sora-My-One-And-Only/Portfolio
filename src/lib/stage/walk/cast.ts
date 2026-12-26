import { type Material, type Object3D, type PerspectiveCamera, Vector3 } from 'three';
import { link } from '../../walk/link';
import { clamp } from '../maths';
import { ground } from './land';
import type { noodles } from './noodle';
import { COATS, pal, type Pal, type Want, waving } from './pal';
import { onPlane, type Plane, STOPS, way } from './route';
import { RIM, type Seat } from './haul';
import type { Sets } from './sets';
import { from } from './stones';

export interface Look { camera: PerspectiveCamera; p: number; dt: number; time: number; calm: boolean; main: boolean; /** 版面を、道の上に立てている（広い画面だけ） */ strolling: boolean; /** 広い画面か（場面の動かない設定でも、立ち位置は広い画面のものにする） */ broad: boolean; planes: Plane[]; seats: Map<string, Seat>; /** 指しているボタンと、マウスの場所（画面の px） */ aim: { x: number; y: number } | null; mouse: { x: number; y: number } | null; wide: number; high: number }
type Top = (x: number, z: number) => number;
const v = new Vector3(), w = new Vector3(), right = new Vector3(), front = new Vector3(), hold = Array.from({ length: 24 }, () => new Vector3());
/** 窓の端に立つ友だち：章・番号・前へ・右へ（m） */
const EDGE = [[0, 4, 7.2, 3.05], [4, 1, 11.1, 1.6], [4, 2, 10.4, 4.6], [4, 4, 10.8, 3.2], [5, 1, 12.2, 4.3], [5, 3, 12.6, 6.0]];
/** 歩いている間、前を行く長さ（m）と、道からのずれ */
const LINE = [[6.4, -0.5], [9.2, 1.4], [7.6, -1.8], [11, 0.4], [5.8, 2.0]];

/** 5 羽の、立ち位置と身ぶり。章に着いている間は、その場所の役目につき、章の間は、前を歩いて、ときどき振り返る */
export function cast(parent: Object3D, limbs: ReturnType<typeof noodles>, paint: Material, top: Top) {
  const pals = COATS.map((coat, i) => pal(coat, i, limbs, paint)); pals.forEach(one => parent.add(one.root));
  const spot = (stop: number, f: number, s: number, high = false): Want => { const [x, z] = from(stop, f, s), at = STOPS[stop]; return { x, z, y: high ? top(x, z) : undefined, yaw: Math.atan2(at.x - x, at.z - z) }; };
  const cover = [spot(0, 13.2, 2.0, true), spot(0, 11.62, -1.95, true), spot(0, 12.7, -0.55, true), spot(0, 15.6, 6.4, true), spot(0, 7.2, 3.05)]; cover[1].sit = 1; cover[2].yaw += 1.1; cover[0].yaw -= 0.25; cover[3].yaw += 1.0; cover[4].yaw -= 0.5;
  const rest = [[spot(1, 11.7, -1.5), spot(1, 9.6, -0.2), spot(1, 9.8, 1.4), spot(1, 10.2, 2.8), spot(1, 9.7, 4.3)], [spot(2, 9.4, 2.3), spot(2, 10, -4), spot(2, 10.4, 2.6), spot(2, 10, 0.8), spot(2, 10.6, -2)], [spot(3, 10.2, -0.30), spot(3, 17, 0.75), spot(3, 9.6, 2.6), spot(3, 24, 0.20), spot(3, 29, -1.6)], [spot(4, 10.8, 3.2), spot(4, 11.1, 1.6), spot(4, 10.4, 4.6), spot(4, 10.8, 3.2), spot(4, 10.8, 3.2)], [spot(5, 11.6, 2.4), spot(5, 12.2, 4.3), spot(5, 11.7, 0.5), spot(5, 12.6, 6.0), spot(5, 12.0, -1.4)]];
  const slim = [cover, [spot(1, 9.6, -1.6), spot(1, 11, 1.5), spot(1, 9.4, 0.2), spot(1, 10.4, -0.6), spot(1, 11.6, 0.6)], [spot(2, 9.6, 0), spot(2, 10.6, -1.7), spot(2, 9.6, 1.2), spot(2, 10.6, 1.9), spot(2, 11.2, -0.8)], [spot(3, 9.4, -0.8), spot(3, 11.4, 1.6), spot(3, 9.6, 0.6), spot(3, 12, -1.6), spot(3, 12.6, 0.2)], [spot(4, 10.8, 3.6), spot(4, 11.1, 2.3), spot(4, 10.3, 4.9), spot(4, 10.8, 3.6), spot(4, 10.8, 3.6)], [spot(5, 11.4, 0.3), spot(5, 12.4, 1.8), spot(5, 11.3, -1.2), spot(5, 13, -2.1), spot(5, 12.8, 0.9)]];
  const aside = [spot(2, 9.2, 4.6), spot(2, 10.4, -5.0), spot(2, 9, -4.2), spot(2, 10.6, 5.6), spot(2, 12, 3.9)];
  // 板を担がない、動きの少ない設定では、板の下と両脇で、ひと休みする
  const lounge = [spot(2, 8.8, 0.42), spot(2, 10.5, -5.3), spot(2, 8.6, -0.55), spot(2, 8.7, 1.38), spot(2, 10.5, 5.6)]; [0, 2, 3].forEach(n => { lounge[n].sit = 1; });
  let quiet = 0, begun = false;

  /** 画面の px を、道の先の、遠さ far（m）の場所へ */
  const into = ({ camera, wide, high }: Look, x: number, y: number, far: number, to: Vector3) => { v.set(x / wide * 2 - 1, 1 - y / high * 2, 0.5).unproject(camera).sub(camera.position).normalize(); return to.copy(camera.position).addScaledVector(v, far); };
  /** 版面の上の点のほうへ、耳をまっすぐ伸ばす */
  const point = (one: Pal, goal: Vector3, to: Vector3, k = 1.02) => to.copy(goal).sub(one.eyes).setLength(one.size * k).add(one.eyes);

  function marks(stop: number, look: Look, sets: Sets): Want[] {
    const { strolling, broad, planes, seats, time, main } = look, wants = (main ? (broad ? stop === 2 && !strolling ? lounge : [cover, ...rest][stop] : slim[stop]) : aside).map(one => ({ ...one })) as Want[], plane = planes[stop], free = (n: number, k: number, to: Vector3 | null) => { const old = wants[n].hands ?? [null, null]; old[k] = to; wants[n].hands = old as Want['hands']; };
    // 横に狭い窓では、端の友だちを、真ん中へ寄せる
    const squeeze = Math.min(1, look.camera.aspect / 1.72); if (broad && main && squeeze < 1) for (const [at, n, f, s] of EDGE) if (at === stop) { const one = spot(at, f, s * squeeze); wants[n].x = one.x; wants[n].z = one.z; }
    if (!main) return wants;
    if (stop === 0) { // 上にいる 1 羽が、登ってくる友だちに、耳を貸す
      const [a, c] = [pals[0], pals[2]]; if (a.speed < 1 && c.speed < 1) { v.lerpVectors(a.eyes, c.eyes, 0.52); v.y += Math.sin(time * 1.6) * 0.07 + 0.12; free(0, 0, hold[0].copy(v)); free(2, 1, hold[1].copy(v)); } free(0, 1, waving(a, 1, wants[0].yaw, time * 0.72, hold[2]));
      free(3, 0, hold[3].copy(pals[3].eyes).add(w.set(-1.1, 0.10 + Math.sin(time * 1.3) * 0.04, -0.7))); wants[0].stretch = wants[2].stretch = 2.8; wants[2].look = a.eyes; wants[3].look = w.set(-90, 4, -90).clone();
    }
    if (stop === 1 && strolling) for (let i = 0; i < 4; i++) { // 札の棒の横に立って、両方の耳で持つ
      const stick = sets.sticks[i], s = i < 2 ? -1 : 1, one = wants[i + 1]; v.copy(stick.position).addScaledVector(plane.across, s * 0.52 / plane.unit).addScaledVector(plane.face, -0.10); one.x = v.x; one.z = v.z; const low = ground(v.x, v.z) + 0.62 + COATS[i + 1].long * 0.5;
      free(i + 1, 0, hold[4 + i * 2].set(stick.position.x, low + 0.34, stick.position.z).addScaledVector(plane.face, 0.05)); free(i + 1, 1, hold[5 + i * 2].set(stick.position.x, low, stick.position.z).addScaledVector(plane.face, 0.05)); if (link.card === i) one.joy = 1;
    }
    if (stop === 2 && strolling) for (const crew of [0, 1]) { // 2 羽ずつの組で、板の両端を持つ
      const board = sets.haul.crewed(crew), n = board ? sets.haul.boards.indexOf(board) : -1, team = crew ? [4, 2] : [1, 3];
      team.forEach((k, j) => { const s = j ? 1 : -1, one = wants[k]; if (!board) { const [x, z] = from(2, 11, link.way * 13 + s * 1.6); one.x = x; one.z = z; one.haste = 14; return; } const foot = sets.haul.foot(n, s, plane); one.x = foot.x; one.z = foot.z; one.haste = 26; one.yaw += Math.abs(board.v) > 1.5 ? Math.sign(board.v) * 1.15 : -s * 0.35; one.lean = clamp(Math.abs(board.v) * 0.03, 0, 0.34); free(k, 0, sets.haul.grip(n, s, s < 0 ? 0.0 : 1, hold[4 + k * 2])); free(k, 1, sets.haul.grip(n, s, s < 0 ? 1 : 0.0, hold[5 + k * 2])); });
    }
    if (strolling && (stop === 2 || stop === 3)) { // 看板のうしろから、縁に耳をかけて、顔だけ出している
      const n = stop === 2 ? 0 : 2, board = seats.get(stop === 2 ? 'story' : 'photo'), one = wants[n], { long, round: [, ry], face } = COATS[n]; if (board) { const x = board.x + board.w * 0.80; onPlane(plane, x, board.y - RIM, -0.42, v); one.x = v.x; one.z = v.z; one.y = v.y - long * 0.96 - ry * 1.62 - face * 0.74 + 0.20 + Math.sin(time * 0.7) * 0.05; one.haste = 6; free(n, 0, onPlane(plane, x - board.w * 0.10, board.y - RIM - 3, 0.03, hold[20])); free(n, 1, onPlane(plane, x + board.w * 0.10, board.y - RIM - 3, 0.03, hold[21])); }
    }
    if (stop === 3) { // みんな、ばらばらの方角を指している。板を選ぶと、そろって、その方角を指す
      const arm = link.arm >= 0 ? link.arm : link.article, whole = link.arm >= 0; [0, 1, 3, 4].forEach(n => { const one = pals[n], a = whole ? (arm % 2 ? 1 : -1) * 1.45 + STOPS[3].yaw * 0.017 + Math.PI : n * 1.9 + Math.sin(time * 0.3 + n * 2) * 0.5; w.set(Math.sin(a) * (whole ? -1 : 1), 0.16 + (n % 3) * 0.10, Math.cos(a) * (whole ? -1 : 1)); free(n, n % 2, hold[4 + n].copy(one.eyes).addScaledVector(w.normalize(), one.size * 1.02)); wants[n].look = whole ? hold[4 + n].clone().addScaledVector(w, 6) : null; });
    }
    if (stop === 4) { // 3 羽で、肩車。いちばん上の耳が、アンテナになる
      const [a, b, c, , e] = pals, up = link.call ? 1.42 : 1.02; [[3, e], [0, pals[3]]].forEach(([n, below]) => { const one = wants[n as number], { crown } = below as Pal; one.x = crown.x; one.z = crown.z; one.y = crown.y - 0.02; one.haste = 9; });
      [0, 1].forEach(k => free(0, k, hold[4 + k].copy(a.crown).add(w.set((k ? 1 : -1) * (link.call ? 0.10 : 0.30 + Math.sin(time * 1.1 + k) * 0.05), a.size * up, 0)))); [0, 1].forEach(k => free(3, k, hold[6 + k].copy(a.at).add(w.set((k ? 1 : -1) * 0.20, 0.32, 0.05)))); free(1, 1, hold[8].copy(e.eyes).add(w.set(-0.25, -0.35, 0.15))); free(2, 0, hold[9].copy(e.eyes).add(w.set(0.28, -0.45, 0.15))); wants[1].look = wants[2].look = a.eyes; free(4, 0, hold[10].copy(b.eyes)); free(4, 1, hold[11].copy(c.eyes)); wants[4].hands = [null, null];
    }
    if (stop === 5) pals.forEach((one, n) => { free(n, n % 2, waving(one, n % 2 ? 1 : -1, wants[n].yaw, time * (0.66 + n * 0.05) + n, hold[4 + n])); wants[n].joy = n === 2 ? 0.5 : 0; });
    return wants;
  }
  return {
    pals, spot, into, point,
    tick(look: Look, sets: Sets, change: (wants: Want[]) => void) {
      const { p, dt, time, main, camera, mouse, aim, calm } = look, i = Math.min(4, Math.floor(p)), t = p - i, stop = Math.round(p), walking = main && t > 0.05 && t < 0.62, wants = marks(t < 0.05 ? i : t >= 0.62 ? i + 1 : stop, look, sets); quiet = mouse ? 0 : quiet + dt;
      if (walking) pals.forEach((_, n) => { const [ahead, side] = LINE[n], at = way(Math.min(5, p + ahead / 44)), a = at.yaw * Math.PI / 180; wants[n] = { x: at.x + Math.cos(a) * side, z: at.z - Math.sin(a) * side, yaw: Math.atan2(camera.position.x - at.x, camera.position.z - at.z), look: Math.sin(time * 0.6 + n * 1.7) > 0.45 ? camera.position : null }; });
      // 指した所へ、みんなで目を向け、手のあいている 3 羽が、耳で指す
      if (main && !walking) {
        const near = [...pals.keys()].sort((a, b) => a - b); let many = 0;
        if (mouse) into(look, mouse.x, mouse.y, 5.2, front); for (const n of near) { const one = wants[n]; if (!one.look && mouse) one.look = hold[16 + n].copy(front); if (aim && many < 3 && stop !== 3) { const busy = one.hands ?? [null, null], k = busy[0] && busy[1] ? -1 : busy[0] ? 1 : busy[1] ? 0 : +(aim.x > look.wide / 2); if (k < 0 || pals[n].speed > 1.5) continue; into(look, aim.x, aim.y, 7.5, right); const hands: Want['hands'] = [...busy]; hands[k] = point(pals[n], right, hold[12 + many]); one.hands = hands; many++; } }
      }
      change(wants);
      front.set(0, 0, -1).applyQuaternion(camera.quaternion).setY(0).normalize(); right.set(-front.z, 0, front.x); const half = Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
      pals.forEach((one, n) => {
        const want = wants[n]; w.set(want.x, 0, want.z).sub(camera.position); const deep = Math.max(2.5, w.dot(front)), side = w.dot(right); v.copy(one.at).sub(camera.position); const seen = v.dot(front) > 0.4 && Math.abs(v.dot(right)) < v.dot(front) * half + 0.7, far = Math.hypot(want.x - one.at.x, want.z - one.at.z);
        // 置いていかれたら、画面のすぐ外から、走って追いつく
        if (!begun || calm && far > 0.4) one.jump(want.x, want.z, want.y ?? ground(want.x, want.z)); else if (far > 5 && !seen && !want.haste || far > 26) { const s = Math.abs(side) > deep * half * 0.2 ? Math.sign(side) : n % 2 ? 1 : -1, out = deep * half + 0.9 + n * 0.35; w.copy(camera.position).addScaledVector(front, deep).addScaledVector(right, s * out); if (Math.hypot(want.x - w.x, want.z - w.z) < far) one.jump(w.x, w.z, ground(w.x, w.z)); }
        one.tick(dt, time, want, (x, z) => ground(x, z));
      });
      begun = true; limbs.done();
    },
  };
}
