import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { clamp, mix, ramp } from '../maths';
import { STEP } from './hours';
import type { Mood } from './mochi';
import type { Stop } from './street';

/** 飛び移るときの、3 つの区切り（全体を 1 とした割合）：口をはなす・飛ぶ・含む */
const OFF = 0.20, FLY = 0.60;
const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); }, back = (x: number) => { const t = clamp(x) - 1; return 1 + 2.2 * t * t * t + 1.2 * t * t; };
/** 途中 t での、横の進みぐあい */
export const flown = (t: number) => ease((t - OFF) / (FLY - OFF));
/** 物の、いちばん高い所（皮の頭） */
export const crest = ({ thing: { wrap } }: Stop) => Math.max(...wrap.lumps.map(l => l.at[1] + l.half[1]));
/** もちの動き。物から物へ飛び移り、上からかぶさって、ひと口で含む */
export function hop() {
  const from = new Vector3(), to = new Vector3(), at = new Vector3(), was = new Vector3(), rush = new Vector3(), turn = new Quaternion(), spin = new Euler(), size = new Vector3(), put = new Matrix4(); let since = 9, wink = 2.4, landed = false;
  return {
    /** 降りてからの秒数（ゆれの残りぐあい） */ since: () => since,
    /** 途中 t（0〜1）の様子を、mood に書く。a から飛び立ち、b を含む。a が null なら、画面の左から来る */
    fill(mood: Mood, a: Stop | null, b: Stop, t: number, dt: number, time: number, calm: boolean) {
      const spot = (stop: Stop, to: Vector3) => to.set(stop.thing.all.position.x, crest(stop) - 0.18, -0.10), far = a ? Math.abs(b.face.x - a.face.x) : 6; spot(b, to); if (a) spot(a, from); else from.set(to.x - 6, 0.42, 0.7);
      const fly = clamp((t - OFF) / (FLY - OFF)), on = t < OFF + 0.02 && a ? a : b, grip = t >= 1 ? 1 : on === a ? 1 - ease(t / OFF) : back((t - FLY) / (1 - FLY)), high = Math.min(0.34 + Math.min(0.5, far * 0.02), Math.max(0.10, 3.02 - Math.max(from.y, to.y)));
      at.lerpVectors(from, to, ease(fly)); at.y = mix(from.y, to.y, ease(fly)) + high * 4 * fly * (1 - fly); if (!a && fly < 1) at.z = mix(0.7, -0.10, ease(fly));
      // 飛び立つ前に沈み、飛んでいる間は伸び、口をあけて落ちてくる
      const sink = ramp(0.55, 1, t / OFF) * ramp(1.35, 1, t / OFF), pull = Math.sin(Math.PI * fly) * 0.18, wide = 1 - pull * 0.55 + sink * 0.16; size.set(wide, 1 + pull - sink * 0.24, wide); spin.set(0, 0, -Math.sign(b.face.x - from.x || 1) * (far > STEP * 1.5 ? Math.PI * 2 : 0.5) * (far > STEP * 1.5 ? ease(fly) : Math.sin(Math.PI * fly))); turn.setFromEuler(spin); put.compose(at, turn, size);
      const done = t >= 1; if (done && !landed) since = 0; landed = done; since = done ? since + dt : 9; if (calm) since = 9;
      wink -= dt; if (wink < -0.16) wink = 2.6 + 3.2 * Math.abs(Math.sin(time * 3.7)); const blink = wink < 0 ? Math.sin((-wink / 0.16) * Math.PI) : 0, open = ramp(0.30, 0.86, fly) * (t < 1 ? 1 : 0);
      if (dt > 0) { rush.subVectors(at, was).divideScalar(Math.max(dt, 0.008)).clampLength(0, 22); if (done) rush.set(0, 0, 0); } was.copy(at);
      Object.assign(mood, { open, grip, cover: 1, at: put, on: on.thing.all.matrixWorld, thing: on.shape, shut: calm ? 0 : Math.max(blink, sink * 0.8), rush, time, dt }); mood.wave[0] = 0.075 * Math.exp(-since * 3.0) + (fly > 0 && fly < 1 ? 0.012 : 0); mood.wave[1] = since * 13 + time * 2; mood.wave[2] = 8; mood.swell = calm ? 0 : 0.006 * Math.sin(time * 1.7) + 0.05 * Math.exp(-since * 5) * Math.cos(since * 15);
      return done;
    },
  };
}
export type Hop = ReturnType<typeof hop>;
