import { Quaternion, Vector3 } from 'three';
import { crowd, standing, type Eyes, type Pose } from './bots';
import { plant } from './planet';
import { spin } from './shapes';
import { CABLE } from './studio';
import { HIDER } from './title';

const BOWS = [CABLE, '#ffcf1f', '#ff3f78', '#1fd17a', '#1f45ff', '#a55cff'];
/** 章・舞台の上の場所（右へ・手前へ）・背丈・向き。on は、表紙の字の上の、何番目の場所に立つか（title.ts の perches）。secret は、迷子のロボット（見つけるまで、主役の中に隠れている）。held は、見つかるまで、主役にしがみついている子 */
interface Home { k: number; x: number; z: number; size: number; yaw?: number; eyes?: Eyes; hover?: boolean; secret?: string; held?: boolean; on?: number }
const HOMES: Home[] = [
  { k: 0, x: -6.6, z: -0.9, size: 1.6, yaw: 0.3 }, { k: 0, x: 1.1, z: 1.3, size: 1.65, yaw: -0.05, eyes: 'glad' }, { k: 0, x: 5.9, z: -3.4, size: 1.5, yaw: -0.35, eyes: 'glad' }, { k: 0, x: 0, z: 0, size: 1.2, on: 0, eyes: 'glad', yaw: 0.2 }, { k: 0, x: -1.5, z: -3.2, size: 1.5, yaw: 0.1 }, { k: 0, x: 0, z: 0, size: 1.2, hover: true, on: 1, yaw: -0.4 },
  { k: 1, x: -5.9, z: 3.4, size: 2.3, yaw: 0.5, eyes: 'glad' }, { k: 1, x: 6.2, z: 1.2, size: 2.1, yaw: -0.6 },
  { k: 3, x: -6.2, z: 5.5, size: 1.65, yaw: 0.5 }, { k: 3, x: 5.3, z: 6.6, size: 1.55, yaw: -0.4, eyes: 'glad' },
  { k: 4, x: -5.9, z: 3.0, size: 2.1, yaw: 0.45, eyes: 'glad' },
  ...[[-6.6, -0.4], [-3.4, -2.2], [3.4, -2.2], [6.6, -0.4]].map(([x, z]): Home => ({ k: 5, x, z, size: 1.9, yaw: -x * 0.05, eyes: 'glad' })),
  { k: 0, x: 0, z: 0, size: HIDER, secret: 'letter', eyes: 'wide' }, { k: 1, x: 4.5, z: 5.6, size: 2.2, secret: 'crank', eyes: 'glad' }, { k: 2, x: 4.6, z: 6.4, size: 1.9, secret: 'spin', held: true, eyes: 'wide', yaw: -0.3 },
  { k: 3, x: 0, z: 0, size: 2, secret: 'knock', eyes: 'shut' }, { k: 4, x: 5.0, z: 4.4, size: 2.2, secret: 'mail', eyes: 'glad', yaw: -0.4 },
];
/** 章 k の地面に立っているロボットの、場所と足もとの半径（芝が、足もとをよける） */
export const stands = (k: number) => HOMES.filter(one => one.k === k && one.on === undefined && !one.secret).map(({ x, z, size }) => ({ x, z, r: 0.13 * size }));
/** お礼の章で、見つけたロボットが並ぶ所 */
export const ROW = [-5, -2.5, 0, 2.5, 5].map(x => ({ x, z: 3.5 - x * x * 0.035 }));

interface Mate { home: Home; pose: Pose; base: Quaternion; spot: Vector3; pop: number; up: number; rise: number; press: number; yaw: number; dizzy: number; blink: number; jet: number; ears: number; earBy: number; joy: number; from: Vector3; high: number; leap: number }

/** 星球に住むロボットたち。マウスを見て、近くを押されると飛びのき、舞台が速く回ると転ぶ */
export function crew() {
  const mates: Mate[] = HOMES.map((home, i) => {
    const pose = standing(), mate: Mate = { home, pose, base: new Quaternion(), spot: new Vector3(), pop: 0, up: 0, rise: 0, press: 0, yaw: home.yaw ?? 0, dizzy: 0, blink: 1 + spin(i) * 4, jet: 0, ears: 0, earBy: 0, joy: 0, from: new Vector3(), high: 0, leap: 1 };
    plant(home.x, home.z, mate.base, mate.spot);
    pose.size = home.size; pose.bow = BOWS[i % BOWS.length]; pose.show = 0;
    return mate;
  });
  const band = crowd(mates.length);
  const [local, back, yaw] = [new Vector3(), new Quaternion(), new Quaternion()];
  let clock = 0;
  return {
    all: band.all, sheet: band.sheet, mates,
    /** 字の上に立つロボットを、字の並びに合わせる */
    perch(list: { spot: Vector3; base: Quaternion }[]) { for (const one of mates) { const on = one.home.on === undefined ? null : list[one.home.on]; if (on) { one.spot.copy(on.spot); one.base.copy(on.base); } } },
    /** 迷子のロボットの置き場所を替える（字のうしろ・ふたの中など） */
    move(id: string, spot: Vector3, base: Quaternion) { const one = mates.find(m => m.home.secret === id)!; one.spot.copy(spot); one.base.copy(base); },
    /** at のまわりのロボットが、驚いて飛びのく */
    startle(at: Vector3, reach = 3.4) { for (const one of mates) if (one.pop > 0.5 && one.spot.distanceTo(at) < reach) { one.rise = 4.6 + spin(clock) * 1.6; one.joy = 1.6; one.jet = 0.75; } },
    cheer(id?: string) { for (const one of mates) if (one.pop > 0.3 && (!id || one.home.secret === id)) { one.rise = 5.4; one.joy = 2.6; one.jet = 1.1; } },
    /** 見つかった迷子が、主役の中の from から飛び出し、high の高さまで上がって、宙返りをしながら、自分の場所へ降りる */
    leap(id: string, from: Vector3, high: number) { const one = mates.find(m => m.home.secret === id)!; one.from.copy(from); one.high = high; one.leap = 0; one.pop = 1; one.up = 0; },
    /** found に入ったロボットは、お礼の章に並ぶ。shown は、隠れていたものが、いま見えてよいか。speed は、舞台の回る速さ。finale は、そろって飛び立つ度合い */
    tick(dt: number, seen: (k: number) => boolean, eye: { at: Vector3; live: boolean }, speed: number, found: ReadonlySet<string>, shown: (id: string) => number, finale: number, calm: boolean) {
      clock += dt;
      let row = 0;
      mates.forEach((one, i) => {
        const { pose, home } = one, id = home.secret;
        let [k, peek] = [home.k, 1];
        if (id) {
          peek = found.has(id) ? 1 : shown(id);
          // 見つけたあとは、お礼の章へ先に行って、並んで待っている
          const line = ROW[row++];
          if (found.has(id) && seen(5)) { k = 5; plant(line.x, line.z, one.base, one.spot, 0.16); }
          else if (!PLACED.has(id) && (!home.held || found.has(id))) plant(home.x, home.z, one.base, one.spot);
        }
        const goal = seen(k) ? peek : 0;
        if (calm) { one.pop = goal; pose.hop = home.hover ? 0.5 : 0; }
        else if (!goal) { one.pop *= Math.exp(-dt * 20); one.up = 0; if (one.pop < 0.02) one.pop = 0; }
        else { one.up += ((goal - one.pop) * 150 - one.up * 13) * dt; one.pop = Math.max(0, one.pop + one.up * dt); }
        if (calm || k !== home.k || !goal) one.leap = 1;
        const leaping = one.leap < 1;
        pose.show = one.pop;
        if (one.pop < 0.02) return;
        pose.spot.copy(one.spot);
        // 跳ぶ・浮く・着地してつぶれる
        const away = id && k === 5, fly = home.hover || (away && finale > 0.35) ? 0.7 + 0.14 * Math.sin(clock * 2.1 + i) + (away ? Math.max(0, finale - 0.5) * 1.5 : 0) : 0;
        if (!calm && !leaping) {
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
        } else one.ears = fly || leaping ? 1.15 : 0;
        pose.ears = one.ears;
        pose.jet = fly || one.jet > 0 ? Math.min(1.5, (pose.hop + 0.36) * 1.02) * (0.94 + 0.06 * Math.sin(clock * 40 + i)) : 0;
        // マウスのほうを見る。横を向ききらず、いつも顔が見えるようにする
        let aim = home.yaw ?? 0;
        if (eye.live && !calm) { local.copy(eye.at).sub(one.spot).applyQuaternion(back.copy(one.base).invert()); aim = Math.max(-1, Math.min(1, Math.atan2(local.x, Math.max(0.6, local.z + 2)))); }
        one.yaw += (aim - one.yaw) * Math.min(1, dt * 5);
        pose.turn.copy(one.base).multiply(yaw.setFromAxisAngle(Y, one.yaw));
        pose.tilt += (Math.sin(clock * 1.6 + i * 2) * 0.03 * (1 - Math.min(1, one.dizzy * 4)) - pose.tilt) * Math.min(1, dt * 9);
        pose.nod += ((one.dizzy > 0 ? 1.42 : 0) - pose.nod) * Math.min(1, dt * (one.dizzy > 0 ? 12 : 7));
        pose.stride = one.joy > 0 ? Math.sin(clock * 16 + i) * 0.3 : 0;
        pose.raise = Math.max(one.joy > 0 ? 0.8 + 0.2 * Math.sin(clock * 14) : 0, fly ? 0.45 : 0, home.held && !found.has(id!) ? 0.75 : 0, k === 5 ? 0.5 + 0.4 * Math.sin(clock * 3.2 + i) : 0);
        pose.sway = Math.sin(clock * 1.3 + i) * 0.05;
        if (leaping) tumble(one, dt);
        one.blink -= dt;
        if (one.blink < -0.12) one.blink = 1.6 + spin(clock + i) * 4;
        pose.eyes = one.dizzy > 0 ? 'hurt' : one.joy > 0 ? 'glad' : id && !found.has(id) ? home.eyes! : one.blink < 0 ? 'shut' : home.eyes && home.eyes !== 'glad' && !id ? home.eyes : i % 4 === 1 && Math.sin(clock * 0.5 + i) > 0.7 ? 'glad' : home.eyes === 'glad' ? 'glad' : 'calm';
      });
      band.set(mates.map(one => one.pose));
    },
  };
}
const Y = new Vector3(0, 1, 0), pivot = new Vector3();
/** 飛び出してから着地するまでの 1 コマ。体の真ん中を軸に、ひと回りする（軸を足もとに置くと、振り子に見える） */
function tumble(one: Mate, dt: number) {
  const { pose, from, spot, high } = one, t = one.leap = Math.min(1, one.leap + dt / 0.72);
  pose.show = Math.min(1, 0.3 + t * 2.6); pose.hop = pose.squash = pose.nod = pose.jet = 0; pose.raise = 1; pose.eyes = 'glad';
  pose.tilt = t < 1 ? -(spot.x < from.x ? -1 : 1) * Math.PI * 2 * t * t * (3 - 2 * t) : 0;
  pose.spot.lerpVectors(from, spot, t).add(pivot.set(0, high * 4 * t * (1 - t), 0));
  pose.spot.add(pivot.set(Math.sin(pose.tilt), 1 - Math.cos(pose.tilt), 0).multiplyScalar(0.5 * pose.size * pose.show).applyQuaternion(pose.turn));
  if (t === 1) { one.press = -3.6; one.rise = 0; one.joy = 2.6; }
}
/** 置き場所を、主役の物に任せているロボット */
const PLACED = new Set<string>(['letter', 'knock']);
