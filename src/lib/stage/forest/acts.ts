import { mix, ramp } from '../maths';
import { between, type Hare, type Pose, pose } from './hare';
import { stand } from './land';

/** 走る・歩く姿勢。beat は、歩数（1 で、左右 1 歩ずつ）、fast が 1 に近いほど、腕も足も、大きく振る */
export const stride = (beat: number, fast = 1): Pose => { const a = Math.sin(beat * Math.PI * 2), up = Math.abs(Math.cos(beat * Math.PI * 2)); return pose({ up: 0.055 * up * fast, lean: 0.14 * fast, legs: [0.75 * a * fast, -0.75 * a * fast], right: [-0.85 * a * fast, 0.38], left: [0.85 * a * fast, 0.38], nod: -0.08, ears: [0.10, 0.10 + 0.34 * fast + 0.10 * up] }); };
/** 時計にそって並べた姿勢を、なめらかにつなぐ。[時刻, 姿勢] */
export function score(keys: [number, Partial<Pose>][], t: number): Pose { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const [a, b] = [keys[i], keys[Math.min(keys.length - 1, i + 1)]]; return a === b ? pose(a[1]) : between(pose(a[1]), pose(b[1]), ramp(a[0], b[0], t)); }
/** 島の上の道すじ。[時刻, x, s（章の線から）] */
export function path(keys: [number, number, number][], t: number) { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const [a, b] = [keys[i], keys[Math.min(keys.length - 1, i + 1)]], k = a === b ? 0 : ramp(a[0], b[0], t), [dx, ds] = [b[1] - a[1], b[2] - a[2]]; return { x: mix(a[1], b[1], k), s: mix(a[2], b[2], k), /** 進む向き */ turn: Math.atan2(dx, -ds), going: Math.hypot(dx, ds) > 0.05 && k > 0.001 && k < 0.999, /** いまの速さ（m/秒） */ pace: a === b ? 0 : Math.hypot(dx, ds) / (b[0] - a[0]) }; }
/** 住人を、島の上に置く。up は、地面からの浮き。置かれた人だけが、そのコマに見える（住人は、章から章へ、歩いて移るため） */
export const place = (one: Hare, x: number, s: number, turn = 0, up = 0) => { stand(one.all, x, s, turn, up); one.all.visible = true; };
