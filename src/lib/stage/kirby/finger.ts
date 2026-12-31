import { Matrix4, type PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three';
import { clamp } from '../maths';
import type { Mood } from './mochi';
import { pane } from './skin';
import type { Stop } from './street';

/** マウスで、もちをつつく：指された所がへこみ、目は、そちらを見る。タッチでは、何もしない */
export function finger() {
  const mouse = new Vector2(9, 9), ray = new Raycaster(), back = new Matrix4(), from = new Vector3(), way = new Vector3(), at = new Vector3(), hit = new Vector3(); let [deep, down] = [0, false]; const look = [0, 0];
  const move = (event: PointerEvent) => { if (event.pointerType === 'mouse') mouse.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2); }, press = (event: PointerEvent) => { if (event.pointerType === 'mouse') down = event.type === 'pointerdown'; }, away = () => mouse.set(9, 9);
  addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', press, { passive: true }); addEventListener('pointerup', press, { passive: true }); document.documentElement.addEventListener('pointerleave', away);
  /** 皮までまっすぐ進んで、触れた所を探す。口の中（絵の前）なら、触れていない */
  function feel(eye: PerspectiveCamera, { thing, far }: Stop) {
    ray.setFromCamera(mouse, eye); back.copy(thing.all.matrixWorld).invert(); from.copy(ray.ray.origin).applyMatrix4(back); way.copy(ray.ray.direction).transformDirection(back); let t = Math.max(0.1, from.length() - 4.2);
    for (let n = 0; n < 40; n++) { at.copy(from).addScaledVector(way, t); const gap = far(at.x, at.y, at.z); if (gap < 0.012) { const { mouth, open } = thing.wrap; if (open === 'front' && at.z > 0 && pane(at.x - mouth.at[0], at.y - mouth.at[1], mouth.half, mouth.round) < 0.02) return false; hit.copy(at).applyMatrix4(thing.all.matrixWorld); return true; } t += Math.max(0.01, gap * 0.9); if (t > 40) break; } return false;
  }
  return {
    /** へこみと目の向きを、mood に書く。stop は、いま含んでいる物（移っている間は null） */
    touch(mood: Mood, eye: PerspectiveCamera, stop: Stop | null, dt: number) {
      const on = stop && Math.abs(mouse.x) < 1 && Math.abs(mouse.y) < 1 ? feel(eye, stop) : false, quick = 1 - Math.exp(-dt * 14); if (on) { if (deep < 0.004) mood.dent.at.copy(hit); else mood.dent.at.lerp(hit, 1 - Math.exp(-dt * 26)); } deep += ((on ? (down ? 0.17 : 0.095) : 0) - deep) * (on ? quick : 1 - Math.exp(-dt * 8)); if (deep < 0.002) deep = 0; mood.dent.deep = deep; mood.dent.wide = 0.30;
      let [x, y] = [0, 0]; if (stop && mouse.x < 2) { at.set(...stop.thing.wrap.eyes[0]); at.x = 0; at.applyMatrix4(stop.thing.all.matrixWorld).project(eye); x = clamp((mouse.x - at.x) * 1.5, -1, 1); y = clamp((mouse.y - at.y) * 1.1, -1, 1); } const slow = 1 - Math.exp(-dt * 7); look[0] += (x - look[0]) * slow; look[1] += (y - look[1]) * slow; mood.look[0] = look[0]; mood.look[1] = look[1];
    },
    drop() { removeEventListener('pointermove', move); removeEventListener('pointerdown', press); removeEventListener('pointerup', press); document.documentElement.removeEventListener('pointerleave', away); },
  };
}
