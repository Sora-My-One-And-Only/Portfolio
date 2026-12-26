import { DataTexture, LinearFilter, type Material, Mesh, MeshBasicMaterial, type Object3D, PointLight, SphereGeometry, Sprite, SpriteMaterial, Vector3 } from 'three';
import type { WalkWord } from '../../../content/world-words/walk';
import { type Egg, onTouch, say } from '../../walk/link';
import { clamp, mix, ramp } from '../maths';
import { reel } from '../reel';
import type { cast, Look } from './cast';
import { ground } from './land';
import { type noodles, noodles as threads } from './noodle';
import { CREAM, pal, type Want, waving } from './pal';
import { gadgets } from './props';
import { from } from './stones';

const ALL: Egg[] = ['radio', 'horn', 'balloon', 'flare'], HOME: Record<Egg, number> = { radio: 0, horn: 1, balloon: 3, flare: 5 };
/** いつからいつまで、どのひとことを出すか（秒） */
const LINES: Record<Egg, [number, number, WalkWord][]> = { radio: [[1.2, 5.6, 'over']], horn: [[1.75, 3.5, 'hey']], balloon: [[2.5, 3.9, 'got'], [4.7, 7.4, 'wait']], flare: [[2.9, 6.8, 'seen']] };

/** 真ん中から外へ、なめらかに消える、まるい光 */
function glow(n = 64) { const data = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r = Math.min(1, Math.hypot(i - n / 2 + 0.5, j - n / 2 + 0.5) / (n / 2)); data.set([255, 255, 255, Math.round(255 * (1 - r) ** 2.4)], (j * n + i) * 4); } const map = new DataTexture(data, n, n); map.minFilter = map.magFilter = LinearFilter; map.needsUpdate = true; return map; }
/** 場面に隠した 4 つの出来事：対岸との無線・拡声器・木に引っかかった風船・信号の光 */
export function eggs(parent: Object3D, limbs: ReturnType<typeof noodles>, paint: Material, top: (x: number, z: number) => number, crew: ReturnType<typeof cast>, calm: boolean) {
  const { radio, horn, balloon, cord, flare } = gadgets(paint), far = pal({ head: '#e2742c', ear: '#7c3f86', body: '#7c3f86', leg: CREAM, long: 0.6, round: [0.26, 0.32], face: 0.32, flop: 0.6 }, 5, limbs, paint), star = new Mesh(new SphereGeometry(0.11, 20, 14), new MeshBasicMaterial({ color: '#ff5a3c' })), halo = new Sprite(new SpriteMaterial({ map: glow(), color: '#ff6a48', transparent: true, depthWrite: false })), lamp = new PointLight('#ff4a30', 0, 40, 1.4), smoke = threads(1, new MeshBasicMaterial({ color: '#ffd9cc', transparent: true, opacity: 0.55 }));
  parent.add(radio, horn, balloon, flare, far.root, star, halo, lamp, smoke.mesh); smoke.mesh.castShadow = smoke.mesh.receiveShadow = false; star.visible = halo.visible = smoke.mesh.visible = false;
  const seat = (stop: number, f: number, s: number, up = 0) => { const [x, z] = from(stop, f, s); return new Vector3(x, top(x, z) + up, z); }, rest = { radio: seat(0, 9.3, 1.25), horn: seat(1, 10.6, -1.45, 0.22), balloon: seat(3, 12.2, -0.1), flare: seat(5, 10.2, 3.3, 0.02), far: seat(0, 30.6, -2.3) }; rest.balloon.y += 4.7;
  const reels = { radio: reel(7, 2.6), horn: reel(5.2, 2.2), balloon: reel(13, 3.6), flare: reel(9.5, 4.2) }, t: Record<Egg, number> = { radio: -1, horn: -1, balloon: -1, flare: -1 }, near: Record<Egg, number> = { radio: 0, horn: 0, balloon: 0, flare: 0 }, spot: Record<Egg, { at: Vector3; r: number }> = { radio: { at: rest.radio.clone().add(new Vector3(0, 0.32, 0)), r: 0.42 }, horn: { at: rest.horn.clone(), r: 0.40 }, balloon: { at: rest.balloon.clone(), r: 0.55 }, flare: { at: rest.flare.clone().add(new Vector3(0, 0.2, 0)), r: 0.40 } };
  const mouth = new Vector3(), a = new Vector3(), voice = new Vector3(), trail = Array.from({ length: 5 }, () => new Vector3()); let last = -1, gone = false;
  const drop = onTouch((egg, event) => { near[egg] = 1; if (event === 'press' && !(egg === 'balloon' && gone)) reels[egg].start(); });
  const yawTo = (one: Vector3, x: number, z: number) => Math.atan2(one.x - x, one.z - z);

  return {
    near, t, spot, voice,
    get gust() { return t.horn > 1.7 && t.horn < 3.3 ? ramp(1.7, 1.85, t.horn) * (1 - ramp(2.9, 3.3, t.horn)) : 0; },
    /** 時計を進め、ひとことを出す */
    clock(dt: number, p: number, main: boolean) {
      const stop = Math.round(p); if (stop !== last) { if (last === 3) gone = false; last = stop; say(null); }
      for (const egg of ALL) {
        const was = t[egg]; t[egg] = reels[egg].go(dt, calm); near[egg] = Math.max(0, near[egg] - dt * 0.8); if (egg === 'balloon' && t[egg] > 3.2) gone = true; if (!main || HOME[egg] !== stop || (was < 0 && t[egg] < 0)) continue;
        const now = LINES[egg].find(([from_, to]) => t[egg] >= from_ && t[egg] < to); if (now) say({ egg, word: now[2] }); else if (was >= 0) say(null);
      }
    },
    /** 出来事に加わる 1 羽の、立ち位置と身ぶりを書き換える */
    change(wants: Want[], { time, camera }: Look) {
      const { pals } = crew, eye = camera.position;
      if (t.radio >= 0) { const on = t.radio > 0.7 && t.radio < 6; wants.forEach((one, n) => { one.look = on ? far.eyes : rest.radio; if (on && n !== 2 && n !== 0) one.hands = [n % 2 ? null : waving(pals[n], -1, one.yaw, time + n, new Vector3()), n % 2 ? waving(pals[n], 1, one.yaw, time + n, new Vector3()) : null]; }); }
      if (t.horn >= 0 && t.horn < 4.6) {
        const one = wants[0], [x, z] = from(1, 9.8, -1.6); one.x = x; one.z = z; one.yaw = yawTo(pals[2].at, x, z); one.look = pals[2].eyes; const up = ramp(0.75, 1.35, t.horn) * (1 - ramp(3.6, 4.3, t.horn)); mouth.set(Math.sin(one.yaw), 0.05, Math.cos(one.yaw)).multiplyScalar(0.40).add(pals[0].eyes); a.lerpVectors(rest.horn, mouth, up); one.hands = pals[0].speed < 1.5 ? [null, a.clone()] : [null, null]; one.lean = t.horn > 1.6 && t.horn < 3 ? 0.20 : 0;
        horn.position.copy(a); horn.rotation.set(-0.10 * up, mix(0.9, one.yaw, up), 0);
        const gust = t.horn > 1.7 && t.horn < 3.2; if (gust) wants.slice(1).forEach((other, n) => { other.look = null; other.lean = -0.26; other.blown = a.set(pals[n + 1].at.x - pals[0].at.x, 0.12, pals[n + 1].at.z - pals[0].at.z).normalize().clone(); });
      } else { horn.position.copy(rest.horn); horn.rotation.set(0.06, 0.9, 0); horn.position.y += Math.abs(Math.sin(time * 9)) * near.horn * 0.05; }
      if (t.balloon >= 0) {
        const k = t.balloon, [x, z] = [rest.balloon.x, rest.balloon.z], tall = pals[1], small = pals[2], fly = ramp(3.4, 11, k) ** 1.4, up = fly * 9, sway = Math.sin(time * 1.4) * 0.35 * clamp((k - 3.4) / 2);
        if (k < 11) { Object.assign(wants[1], { x, z, yaw: yawTo(eye, x, z), look: k > 3.2 ? small.eyes : balloon.position, hands: k > 4.6 ? [waving(tall, -1, 0, time, new Vector3()), null] : [null, null], haste: undefined }); if (k > 1.5) { balloon.position.set(rest.balloon.x + sway + fly * 2.4, rest.balloon.y + up, rest.balloon.z - fly * 2); const hang_ = k > 3.4, grab = balloon.position.clone().add(new Vector3(0, -1.25, 0)); Object.assign(wants[2], { x: hang_ ? grab.x : tall.crown.x, z: hang_ ? grab.z : tall.crown.z, y: hang_ ? grab.y - 1.72 : tall.crown.y - 0.03, yaw: yawTo(eye, x, z), look: hang_ && k > 4.6 ? eye : balloon.position, hands: k > 2.2 ? [grab, hang_ ? grab : null] : [null, null], haste: 9 }); } else Object.assign(wants[2], { x: x + 0.7, z: z + 0.2 }); }
        { const [ax, az] = from(3, 19, -1.1); if (k < 11) Object.assign(wants[0], { x: ax, z: az }); }
        [0, 3, 4].forEach(n => { wants[n].look = k > 3.2 ? small.eyes : balloon.position; if (k > 5) wants[n].hands = [null, waving(pals[n], 1, wants[n].yaw, time * 0.8 + n, new Vector3())]; }); balloon.visible = k < 11;
      } else { balloon.visible = !gone; balloon.position.copy(rest.balloon); balloon.position.x += Math.sin(time * 0.9) * 0.05 + Math.sin(time * 13) * near.balloon * 0.07; balloon.rotation.z = Math.sin(time * 0.9) * 0.06; }
      cord.scale.y = 1.15;
      if (t.flare >= 0) {
        const k = t.flare, one = wants[0], x = rest.flare.x - 0.45, z = rest.flare.z; one.x = x; one.z = z; one.yaw = yawTo(eye, x, z); const up = ramp(0.7, 1.3, k) * (1 - ramp(7.6, 8.4, k)), high = waving(pals[0], 1, 0, 0, a).add(new Vector3(0, 0.1, 0)); flare.position.lerpVectors(rest.flare, high, up); one.hands = pals[0].speed < 1.5 ? [null, flare.position.clone()] : [null, null];
        const rise = ramp(1.5, 4.4, k), sink = ramp(4.4, 9.4, k), on = ramp(1.5, 2.3, k) * (1 - ramp(7.4, 9.0, k)); const [fx, fz] = from(5, 10.2 + rise * 15, 3.3 - rise * 3.4 - sink * 0.8); star.position.set(fx, rest.flare.y + 1.9 + rise * 6.6 - sink * 2.6, fz); halo.position.copy(star.position); lamp.position.copy(star.position); star.visible = halo.visible = smoke.mesh.visible = on > 0.01; star.scale.setScalar(0.3 + on * (1 + rise)); halo.scale.setScalar(0.4 + on * (3.4 + rise * 3.4) * (1 + Math.sin(time * 5) * 0.04)); lamp.position.lerpVectors(high, star.position, 0.25); lamp.intensity = on * 30;
        trail.forEach((point, i) => point.lerpVectors(high, star.position, i / 4).add(new Vector3(Math.sin(i * 1.9 + time * 0.6) * 0.14 * Math.sin(i / 4 * Math.PI), 0, 0))); smoke.set(0, trail, [0.02 * on, 0.05 * on, 0.095 * on, 0.10 * on, 0.03 * on]); smoke.done(); if (k > 1.6) wants.forEach(other => { other.look = star.position; });
      } else { flare.position.copy(rest.flare); flare.rotation.z = 0.16 + Math.sin(time * 11) * near.flare * 0.12; star.visible = halo.visible = smoke.mesh.visible = false; lamp.intensity = 0; }
      radio.position.copy(rest.radio); radio.rotation.set(0, 0.42, Math.sin(time * 24) * 0.05 * Math.max(near.radio, +(t.radio > 0.2 && t.radio < 6)));
      spot.balloon.at.copy(balloon.position); const speaker: Record<Egg, Vector3> = { radio: rest.radio, horn: horn.position, balloon: pals[2].crown, flare: pals[0].crown }, live = ALL.find(egg => t[egg] >= 0); if (live) { voice.copy(speaker[live]).add(a.set(0, live === 'radio' ? 1.15 : live === 'flare' ? 1.3 : 0.35, 0)); if (live === 'horn') voice.add(a.set(Math.sin(wants[0].yaw), 0.15, Math.cos(wants[0].yaw)).multiplyScalar(0.9)); }
    },
    /** 対岸の 1 羽。無線がつながっている間だけ、岩の上に立つ */
    tick(dt: number, look: Look) {
      const on = t.radio > 0.5 && t.radio < 6.4; far.root.visible = look.p < 0.4 && on; if (!far.root.visible) { far.jump(rest.far.x, rest.far.z, -30); far.tick(dt, look.time, { x: rest.far.x, z: rest.far.z, y: -30, yaw: 0 }, () => -30); return; }
      const yaw = yawTo(look.camera.position, rest.far.x, rest.far.z); if (far.at.y < -5) far.jump(rest.far.x, rest.far.z, rest.far.y); far.tick(dt, look.time, { x: rest.far.x, z: rest.far.z, y: rest.far.y, yaw, look: look.camera.position, joy: 1, hands: [waving(far, -1, yaw, look.time, a), waving(far, 1, yaw, look.time, mouth)] }, ground);
    },
    stop() { drop(); say(null); },
  };
}
