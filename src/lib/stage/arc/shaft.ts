import { Color, Group, Scene } from 'three';
import { idle, raider, type Closet } from './raider';
import { lamps } from './tone';
import { cage } from './cage';
import type { Looks } from './looks';
import { smoke } from './smoke';

/** 連絡先：レールの前を上下する昇降機と、中で手をふるうさぎ、迎えを呼ぶ赤い煙。原点は、昇降機の真ん中 */
export function shaft(kit: Closet, looks: Looks, small: boolean) {
  const scene = new Scene(), all = new Group(), lift = cage(looks), me = raider(kit, { chapter: 4 }), act = idle(), flare = smoke(looks, small), door = new Group();
  const { sun } = lamps(scene, { reach: 4.5, from: [-5, 4.5, 7], key: '#ffc890', power: 2.9, hot: '#ff7a2a', rim: 3.8, sky: '#c88ab0', earth: '#5a2038' });
  me.all.position.set(0, -1.50, 0.12); me.all.scale.setScalar(1.34); me.all.rotation.y = -0.26; door.add(lift, me.all); flare.all.position.set(2.05, -1.72, 0.5); all.add(door, flare.all); scene.add(all);
  const [calm, amber, red] = ['#ffc890', '#ffcf3a', '#ff3a26'].map(hex => new Color(hex)); let hand = 0;
  return {
    scene, all, me,
    /** sink：地下へ下りていく長さ。hide：しゃがんで、耳を伏せる。alarm：探す光の色（1 で黄、2 で赤）、lit：それが当たっている強さ */
    tick(time: number, dt: number, sink: number, hide: number, near: number, alarm: number, lit: number) {
      sun.color.copy(calm).lerp(alarm < 1 ? amber : red, lit * (alarm < 1 ? alarm : alarm - 1)); sun.intensity = 2.9 + 1.8 * lit;
      door.position.y = -sink + 0.03 * Math.sin(time * 1.1); act.crouch = hide; act.droop = hide; act.wave = (1 - hide) * (0.5 + 0.5 * Math.sin(time * 0.55) > 0.42 ? 1 : 0) * 1; hand += (act.wave - hand) * (1 - Math.exp(-dt * 7)); act.wave = hand; act.turn = -0.42 * hide + 0.10 * near + 0.10 * Math.sin(time * 0.6) * (1 - hide); act.up = 0.16 * (1 - hide); me.pose(act, hide > 0.9 ? 0 : time);
    },
  };
}
