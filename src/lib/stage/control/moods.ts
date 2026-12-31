import { Color, type HemisphereLight, type PointLight, type SpotLight, type Vector3Tuple, type WebGLRenderer } from 'three';
import type { Shared } from './concrete';
import type { Makings } from './director';
import type { Mood } from './forms';

const mixed = (a: number, b: number, t: number) => a + (b - a) * t, tint = new Color(), other = new Color();
const move = (a: Vector3Tuple, b: Vector3Tuple, t: number) => { for (let i = 0; i < 3; i++) a[i] = mixed(a[i], b[i], t); }, hue = (a: string, b: string, t: number) => (t >= 1 ? b : `#${tint.set(a).lerp(other.set(b), t).getHexString()}`);
interface Lights { key: SpotLight; dome: HemisphereLight; lamp: PointLight; common: Shared; edge: Makings['edge']; renderer: WebGLRenderer }
/** 明かりの数は変えずに、色・強さ・向きだけを、次の部屋のものへ、なめらかに移す */
export function mooded({ key, dome, lamp, common, edge, renderer }: Lights) {
  let now: Mood | null = null;
  return {
    get now() { return now!; },
    set(goal: Mood, t: number) {
      now ??= structuredClone(goal); const n = now; n.key[0] = hue(n.key[0], goal.key[0], t); n.key[1] = mixed(n.key[1], goal.key[1], t); move(n.key[2], goal.key[2], t); move(n.key[3], goal.key[3], t); n.dome = [hue(n.dome[0], goal.dome[0], t), hue(n.dome[1], goal.dome[1], t), mixed(n.dome[2], goal.dome[2], t)]; n.lamp[0] = hue(n.lamp[0], goal.lamp[0], t); n.lamp[1] = mixed(n.lamp[1], goal.lamp[1], t); move(n.lamp[2], goal.lamp[2], t);
      n.air = [hue(n.air[0], goal.air[0], t), mixed(n.air[1], goal.air[1], t)]; n.void = mixed(n.void, goal.void, t); n.eye = [mixed(n.eye[0], goal.eye[0], t), mixed(n.eye[1], goal.eye[1], t)]; n.rim[0] = hue(n.rim[0], goal.rim[0], t); n.rim[1] = mixed(n.rim[1], goal.rim[1], t); move(n.rim[2], goal.rim[2], t); n.fill = mixed(n.fill ?? 0.12, goal.fill ?? 0.12, t); n.expo = mixed(n.expo ?? 1, goal.expo ?? 1, t);
    },
    /** いまの値を、明かりと石に渡す */
    aim() {
      const n = now!; key.color.set(n.key[0]); key.intensity = n.key[1]; key.position.set(...n.key[2]); key.target.position.set(...n.key[3]); key.target.updateMatrixWorld(); dome.color.set(n.dome[0]); dome.groundColor.set(n.dome[1]); dome.intensity = n.dome[2]; lamp.color.set(n.lamp[0]); lamp.intensity = n.lamp[1]; lamp.position.set(...n.lamp[2]);
      const k = 1 + 2.6 * n.void; tint.set(n.air[0]); common.haze.value.set(tint.r * k, tint.g * k, tint.b * k, n.air[1]); renderer.setClearColor(tint.multiplyScalar(k * n.void), 1); edge.rimHue.value.set(n.rim[0]).multiplyScalar(n.rim[1]); edge.rimWay.value.set(...n.rim[2]).normalize(); edge.fill.value = n.fill ?? 0.12; edge.pale.value = 1 - 0.56 * n.void;
    },
  };
}
