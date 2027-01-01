import { Quaternion, Vector3 } from 'three';
import { crowd, standing, type Eyes, type Pose } from './bots';
import { plant } from './planet';
import { spin } from './shapes';
import { CABLE } from './studio';

const BOWS = [CABLE, '#ffcf1f', '#ff3f78', '#1fd17a', '#1f45ff', '#a55cff'];
/** 章・横・手前・大きさ・向き。on は、表紙の字の上の、何番目の場所に立つか（title.ts の perches）。secret は、走り去ったロボット（見つけるまで、隠れているか、ようすが違う） */
interface Home { k: number; lon: number; lat: number; size: number; yaw?: number; eyes?: Eyes; hover?: boolean; secret?: string; on?: number }
const HOMES: Home[] = [
  { k: 0, lon: -0.4, lat: 0.66, size: 0.8, yaw: 0.35 }, { k: 0, lon: 0.2, lat: 0.7, size: 0.82, yaw: -0.3 }, { k: 0, lon: 0.47, lat: 0.73, size: 0.78, yaw: -0.45, eyes: 'glad' }, { k: 0, lon: -0.27, lat: 0.25, size: 0.56, on: 0, eyes: 'glad', yaw: 0.2 }, { k: 0, lon: -0.12, lat: 0.72, size: 0.84 }, { k: 0, lon: 0.36, lat: 0.24, size: 0.56, hover: true, on: 1, yaw: -0.4 },
  { k: 1, lon: 0, lat: 0.3, size: 2.5, eyes: 'glad' }, { k: 1, lon: 0.3, lat: 0.24, size: 1.5, yaw: -0.4 }, { k: 1, lon: -0.34, lat: 0.32, size: 1.4, yaw: 0.4 }, { k: 1, lon: 0.5, lat: 0.6, size: 1.4 },
  ...[0, 1, 2, 3, 4].flatMap((i): Home[] => [{ k: 2, lon: (i - 2) * 0.72 + 0.42, lat: 0.07, size: 0.98, yaw: -0.4 }, { k: 2, lon: (i - 2) * 0.72 - 0.232, lat: 0.2, size: 0.8, yaw: 0.5, eyes: i % 2 ? 'glad' : 'calm' }]),
  { k: 3, lon: -0.52, lat: 0.34, size: 1.3, yaw: 0.5 }, { k: 3, lon: 0.56, lat: 0.4, size: 1.2, yaw: -0.5, eyes: 'wide' },
  { k: 5, lon: -0.26, lat: 0.42, size: 1.5, yaw: 0.4 }, { k: 5, lon: 0.34, lat: 0.4, size: 1.4, yaw: -0.4 },
  ...[-0.46, -0.3, 0.3, 0.46].map((lon, i): Home => ({ k: 6, lon, lat: 0.34 + (i % 2) * 0.08, size: 1.2, yaw: -lon, eyes: 'glad' })),
  { k: 0, lon: 0, lat: 0, size: 0.86, secret: 'letter', eyes: 'wide' }, { k: 1, lon: 0.36, lat: 0.84, size: 1.5, secret: 'cable', eyes: 'glad' }, { k: 2, lon: 0.13, lat: 0.3, size: 0.95, secret: 'spin', eyes: 'hurt' },
  { k: 3, lon: 0.0, lat: 0.1, size: 1.5, secret: 'knock', eyes: 'shut' }, { k: 5, lon: 0.5, lat: -0.05, size: 1.4, secret: 'tree', eyes: 'sleep' },
];
/** 章 k の地面に立っているロボットの、場所と大きさ（芝が、足もとをよける） */
export const stands = (k: number) => HOMES.filter(one => one.k === k && one.on === undefined && !one.secret).map(({ lon, lat, size }) => ({ lon, lat, size }));
export const SECRETS = ['letter', 'cable', 'spin', 'knock', 'tree'] as const;
/** お礼の章で、見つけたロボットが並ぶ所 */
const ROW = [-0.2, -0.1, 0, 0.1, 0.2];

interface Mate { home: Home; pose: Pose; base: Quaternion; spot: Vector3; pop: number; up: number; rise: number; press: number; yaw: number; dizzy: number; blink: number; jet: number; ears: number; earBy: number; joy: number }

/** 星球に住むロボットたち。マウスを見て、近くを押されると飛びのき、星球が速く回ると転ぶ */
export function crew() {
  const mates: Mate[] = HOMES.map((home, i) => {
    const pose = standing(), mate: Mate = { home, pose, base: new Quaternion(), spot: new Vector3(), pop: 0, up: 0, rise: 0, press: 0, yaw: home.yaw ?? 0, dizzy: 0, blink: 1 + spin(i) * 4, jet: 0, ears: 0, earBy: 0, joy: 0 };
    plant(home.k, home.lon, home.lat, mate.base, mate.spot);
    pose.size = home.size; pose.bow = BOWS[i % BOWS.length]; pose.show = 0;
    return mate;
  });
  const band = crowd(mates.length);
  const [local, world, back, yaw] = [new Vector3(), new Vector3(), new Quaternion(), new Quaternion()];
  let clock = 0;
  return {
    all: band.all, sheet: band.sheet, mates,
    /** 字の上に立つロボットを、字の並びに合わせる */
    perch(list: { spot: Vector3; base: Quaternion }[]) { for (const one of mates) { const on = one.home.on === undefined ? null : list[one.home.on]; if (on) { one.spot.copy(on.spot); one.base.copy(on.base); } } },
    /** 走り去ったロボットの置き場所を替える（字のうしろなど） */
    move(id: string, spot: Vector3, base: Quaternion) { const one = mates.find(m => m.home.secret === id)!; one.spot.copy(spot); one.base.copy(base); },
    /** at のまわりのロボットが、驚いて飛びのく */
    startle(at: Vector3, reach = 2.2) { for (const one of mates) if (one.pop > 0.5 && one.spot.distanceTo(at) < reach) { one.rise = 4.6 + spin(clock) * 1.6; one.joy = 1.6; one.jet = 0.75; } },
    cheer(id?: string) { for (const one of mates) if (one.pop > 0.3 && (!id || one.home.secret === id)) { one.rise = 5.4; one.joy = 2.6; one.jet = 1.1; } },
    /** found に入ったロボットは、お礼の章に並ぶ。shown は、隠れていたものが、いま見えてよいか */
    tick(dt: number, turn: Quaternion, seen: (k: number) => boolean, eye: { at: Vector3; live: boolean }, speed: number, roll: Vector3, found: ReadonlySet<string>, shown: (id: string) => number, finale: number, calm: boolean) {
      clock += dt;
      let row = 0;
      mates.forEach((one, i) => {
        const { pose, home } = one, id = home.secret;
        let [k, peek] = [home.k, 1];
        if (id) {
          peek = found.has(id) ? 1 : shown(id);
          // 見つけたあとは、お礼の章へ先に行って、並んで待っている
          const line = ROW[row++];
          if (found.has(id) && seen(6) && !seen(home.k)) { k = 6; plant(6, line, 0.2, one.base, one.spot); one.pop = Math.max(one.pop, 0.01); }
          else if (k !== 6 && home.k !== 0 && !moved.has(id)) plant(home.k, home.lon, home.lat, one.base, one.spot);
        }
        world.copy(one.spot).applyQuaternion(turn);
        const goal = seen(k) && world.z > (one.pop > 0.5 ? -2.4 : -0.9) ? peek : 0;
        if (calm) { one.pop = goal; pose.hop = home.hover ? 0.5 : 0; }
        else {
          one.up += ((goal - one.pop) * 150 - one.up * 13) * dt;
          one.pop = Math.max(0, one.pop + one.up * dt);
        }
        pose.show = one.pop;
        if (one.pop < 0.02) return;
        pose.spot.copy(one.spot);
        // 跳ぶ・浮く・着地してつぶれる
        const fly = home.hover || (id && k === 6 && finale > 0.35) ? 0.7 + 0.14 * Math.sin(clock * 2.1 + i) + (id && k === 6 ? Math.max(0, finale - 0.5) * 1.5 : 0) : 0;
        if (!calm) {
          one.jet = Math.max(0, one.jet - dt);
          const lift = one.jet > 0 && one.rise < 0.5 ? 9 : 0;
          one.rise += (fly ? (fly - pose.hop) * 26 - one.rise * 5 : lift - 15) * dt;
          pose.hop += one.rise * dt;
          if (pose.hop < 0) { if (one.rise < -2) one.press -= Math.min(5, -one.rise) * 0.85; pose.hop = 0; one.rise = 0; }
          one.press += (-pose.squash * 260 - one.press * 14) * dt;
          pose.squash = Math.max(-0.45, pose.squash + one.press * dt);
          if (Math.abs(speed) > 1.5 && !fly && pose.hop < 0.1) one.dizzy = Math.max(one.dizzy, 0.7 + spin(i) * 0.5);
          one.dizzy = Math.max(0, one.dizzy - dt);
          one.joy = Math.max(0, one.joy - dt);
          one.earBy += ((fly || one.jet > 0 ? 1.15 : 0) - one.rise * 0.06 - one.ears) * 120 * dt - one.earBy * 10 * dt;
          one.ears += one.earBy * dt;
        } else one.ears = fly ? 1.15 : 0;
        pose.ears = one.ears;
        pose.jet = fly || one.jet > 0 ? Math.min(1.5, (pose.hop + 0.36) * 1.02) * (0.94 + 0.06 * Math.sin(clock * 40 + i)) : 0;
        // マウスのほうを見る。横を向ききらず、いつも顔が見えるようにする
        back.copy(one.base).invert();
        let aim = home.yaw ?? 0;
        if (eye.live && !calm) { local.copy(eye.at).sub(one.spot).applyQuaternion(back); aim = Math.max(-1, Math.min(1, Math.atan2(local.x, Math.max(0.6, local.z + 2)))); }
        one.yaw += (aim - one.yaw) * Math.min(1, dt * 5);
        pose.turn.copy(one.base).multiply(yaw.setFromAxisAngle(Y, one.yaw));
        world.copy(roll).applyQuaternion(back);
        const run = Math.min(1, Math.abs(speed) * 1.4), down = Math.min(1, one.dizzy * 4);
        pose.tilt += ((-world.z * 0.22 + Math.sin(clock * 1.6 + i * 2) * 0.03) * (1 - down) - pose.tilt) * Math.min(1, dt * 9);
        pose.nod += ((one.dizzy > 0 ? 1.42 : world.x * 0.2) - pose.nod) * Math.min(1, dt * (one.dizzy > 0 ? 12 : 7));
        pose.stride = run > 0.05 ? Math.sin(clock * 17 + i) * run * 0.9 : one.joy > 0 ? Math.sin(clock * 16 + i) * 0.3 : 0;
        pose.raise = Math.max(one.joy > 0 ? 0.8 + 0.2 * Math.sin(clock * 14) : 0, run * 0.7, fly ? 0.45 : 0, home.size > 3 ? 0.55 + 0.45 * Math.sin(clock * 3.2) : 0);
        pose.sway = Math.sin(clock * 1.3 + i) * 0.05 - world.x * 0.1;
        one.blink -= dt;
        if (one.blink < -0.12) one.blink = 1.6 + spin(clock + i) * 4;
        pose.eyes = one.dizzy > 0 ? 'hurt' : one.joy > 0 ? 'glad' : id && !found.has(id) ? home.eyes! : one.blink < 0 ? 'shut' : home.eyes && home.eyes !== 'glad' && !id ? home.eyes : i % 4 === 1 && Math.sin(clock * 0.5 + i) > 0.7 ? 'glad' : home.eyes === 'glad' ? 'glad' : 'calm';
      });
      band.set(mates.map(one => one.pose));
    },
  };
}
const Y = new Vector3(0, 1, 0);
/** 置き場所を、ほかの物に任せているロボット */
export const moved = new Set<string>(['letter', 'cable', 'knock', 'tree']);
