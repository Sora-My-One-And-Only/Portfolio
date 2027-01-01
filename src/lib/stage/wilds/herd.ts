import { type Scene, Vector3, type Vector4 } from 'three';
import { dice, mix, ramp } from '../maths';
import { beast, type Beast, type Hide, quiet } from './beast';
import type { Smoke } from './dust';
import { height, STOPS } from './land';
import { light } from './look';

/** 群れの並び：列の中の場所（m）・奥行き・大きさ・毛の色（0 赤い・1 焦げ茶・2 白い） */
const LINE: [number, number, number, number][] = [[0, 0, 1.12, 0], [9.5, -6, 0.98, 1], [15, 3.2, 0.50, 2], [21, -3, 1.06, 0], [31, 2, 0.90, 0], [37, -9, 1.0, 1], [40.5, 4, 0.44, 0], [47, -2, 1.1, 2]];
const COATS = [{}, { mane: '#3a1c12', maneTip: '#7a4a28', buff: '#6e4c2c', buffTip: '#c39a60' }, { mane: '#8a6a44', maneTip: '#ecd6a4', buff: '#b79a6c', buffTip: '#f5e6c0' }];
/** 1 秒に進む長さ（m）と、列がひと回りする長さ */
const [PACE, ROUND] = [1.35, 142];
/** お礼の章：水ぎわで寝ている群れ（x・z・向き・首の下げ方） */
const REST: [number, number, number, number][] = [[-10.5, -14, 2.55, 0.02], [14.5, -13, -2.5, 0.05], [6.9, -8.2, -2.95, 0], [-20, -25, 2.2, 0.03], [25, -24, -2.2, 0.02], [1.5, -34, 2.9, 0], [-6.6, -9.8, 2.9, 0], [34, -36, -2.6, 0]];

/** 巨獣の群れ。表紙では、砂を巻き上げて草原を渡り、お礼の章では、寝そべっている */
export function herd(scene: Scene, hide: Hide, small: boolean, lite: boolean) {
  const all: Beast[] = LINE.slice(0, lite ? 3 : small ? 5 : 8).map(([, , size, coat]) => beast(hide, size, COATS[coat])), moods = all.map(() => quiet()), foot = new Vector3(), next = all.map((_, i) => i * 0.4), order = all.map((_, i) => i); all.forEach(one => scene.add(one.all));
  let [walked, stop] = [74, 0];
  return {
    all,
    /** 群れの、いちばん近い 1 頭の頭の上 */
    crown: new Vector3(),
    /** halt：立ち止まる強さ、stare：こちらを振り向く強さ */
    draw({ p, dt, time, eye }: { p: number; dt: number; time: number; eye: Vector3 }, { halt, stare }: { halt: number; stare: number }, dust: Smoke) {
      const shows = p < 1.3 || p > 3.9; for (const one of all) one.all.visible = shows; if (!shows) return; stop += (halt - stop) * (1 - Math.exp(-dt * 4)); const go = 1 - stop; walked += dt * PACE * go;
      const [cx, cz] = STOPS.plain, [fx, fz] = STOPS.feast;
      all.forEach((one, i) => {
        const mood = moods[i], [along, deep, size] = LINE[i], breath = time * (1.1 + 0.25 * dice(i, 4)) + i; mood.breath = breath; mood.ears = [0.10 * Math.sin(time * 0.9 + i) + light.wind.value.x * 0.16, 0.10 * Math.sin(time * 1.1 + i * 2)];
        if (p < 2) {
          const s = ((walked - along) % ROUND + ROUND) % ROUND, x = cx + 66 - s, z = cz - 6 + deep + 5 * Math.sin(x * 0.045 + 0.6), x2 = x - 1, turn = Math.atan2(1, -(5 * Math.sin(x2 * 0.045 + 0.6) - 5 * Math.sin(x * 0.045 + 0.6))), pace = 6.283 / (4.4 * size ** 0.5); one.all.position.set(x, height(x, z) - 0.05, z); one.all.rotation.y = turn;
          const face = Math.atan2(-(eye.x - x), -(eye.z - z)) - turn, look = Math.atan2(Math.sin(face), Math.cos(face)); mood.step += dt * pace * go * 1.0; mood.stride = 0.30 * go; mood.lay = 0; mood.yaw += ((0.10 * Math.sin(time * 0.35 + i * 1.9)) * (1 - stare) - Math.max(-1.05, Math.min(1.05, look)) * stare - mood.yaw) * (1 - Math.exp(-dt * 5)); mood.pitch = 0.05 + 0.07 * Math.sin(time * 0.5 + i) - 0.10 * stare;
          // 足をつくたびに、砂が舞う
          if (dt && go > 0.4 && time > next[i]) { next[i] = time + (small ? 0.9 : 0.42) + 0.3 * dice(Math.floor(time * 7), i); foot.set(x + (dice(Math.floor(time * 9), i, 3) - 0.5) * 5 * size, height(x, z) + 0.4, z + (dice(Math.floor(time * 9), i, 5) - 0.5) * 2.4 * size); dust.puff(foot, { go: [0.7, 0.35, 0.2], size: 1.1 * size, grow: 1.5 * size, life: 4.2, dense: 0.34 }); }
        } else {
          const [x, z, turn, low] = REST[i]; one.all.position.set(fx + x, height(fx + x, fz + z), fz + z); one.all.rotation.y = turn; mood.lay = 1; mood.stride = 0; mood.pitch = low; mood.yaw = 0.16 * Math.sin(i * 2.3); mood.ears[0] *= 0.5; mood.breath = breath * 0.8;
        }
        one.set(mood, one.all.position.y);
      });
      const blobs = light.blobs.value as Vector4[]; order.sort((a, b) => all[a].all.position.distanceToSquared(eye) - all[b].all.position.distanceToSquared(eye));
      blobs.forEach((blob, n) => { const one = all[order[n]]; if (one) blob.set(one.all.position.x, one.all.position.z, 3.4 * one.size, 0.62); else blob.w = 0; });
      this.crown.copy(all[order[0]].all.position).add(foot.set(0, mix(5.4, 3.2, moods[order[0]].lay) * all[order[0]].size * ramp(-1, 1, 1), 0));
    },
  };
}
