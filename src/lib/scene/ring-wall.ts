import type { Uniforms } from '../finale/gl';
import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, mail, poked } from '../stage/egg';
import { behind, type Framing } from './plates';
import { stand, type Spot } from './ring-ground';
import { reading, sign } from './ring-messages';
import { ramp, type Moment } from './runner';
import type { Sprite } from './sprites';

/**
 * まぼろしの壁：強敵の間の入口の、左の壁。叩くと、叩いた所から石がほどけて、奥に、小さな祝福と寝床が現れる。
 * はじめは、赤い外套の兔が寝ていて、起こすと「しーっ」と口止めし、壁が元に戻る。2 度目は、頭巾をかぶって隠れる。
 * 3 度目からは、書き置きだけが残っている（大樹を見に行った。お礼の場面の岸にいる）
 */

/** 奥の絵（den.webp）を重ねる所：絵の割合で [左, 下, 幅, 高さ]。scripts/make-ring-art.py とそろえる */
const DEN = [0.17, 0.40, 0.23, 0.50];
/** 壁の真ん中・祝福・兔の足もと・書き置き */
const HEART = [0.283, 0.640] as const;
const BED: Spot = { q: [0.2844, 0.5005], metre: 0.0963, near: 0.70 };
const LETTER: Spot = { q: [0.2880, 0.4930], metre: 0.0720, near: 0.70 };

/** 壁がほどけるまでと、戻るまで（秒） */
const OPENS = 1.5, SHUTS = 1.9;
/** 開けた回ごとの、兔のすること：[始まる時刻（開いてからの秒）, 姿] と、壁が戻り始める時刻 */
const ACTS = [
  { shuts: 6.2, poses: [[0, 'nap'], [2.3, 'start'], [3.2, 'hush']] },
  { shuts: 6.0, poses: [[0, 'hide']] },
] as const;
const EMPTY = 9;

export const WALL_NEEDS = `
/** まぼろしの壁：叩いた所 xy（絵の割合）・ほどけた分・指している分。奥の場所：画面の上の xy・広さ・見えている分 */
uniform vec4 wall, nook;
float wallEdge(vec2 q) {
  vec2 w = (q - vec2(${DEN[0].toFixed(3)}, ${DEN[1].toFixed(3)})) / vec2(${DEN[2].toFixed(3)}, ${DEN[3].toFixed(3)});
  return smoothstep(0.0, 0.18, w.x) * smoothstep(1.0, 0.84, w.x) * smoothstep(0.0, 0.13, w.y) * smoothstep(1.0, 0.86, w.y);
}`;
/** 指している間、石の目がゆらぐ */
export const WALL_BEND = `
  if (i == 2 && wall.w > 0.002) q += wall.w * wallEdge(q) * vec2(sin(q.y * 70.0 + clock * 2.6), cos(q.x * 90.0 - clock * 2.1)) * 0.0011;`;
export const WALL_LIVE = `
  if (i == 2 && wall.z > 0.0) {
    float edge = wallEdge(q);
    if (edge > 0.0) {
      vec2 d = (q - wall.xy) * vec2(WIDE, 1.0);
      float gone = wall.z * 0.72 - length(d) - (fbm(q * vec2(WIDE, 1.0) * 11.0) - 0.5) * 0.34;
      vec3 inner = textureLod(den, (q - vec2(${DEN[0].toFixed(3)}, ${DEN[1].toFixed(3)})) / vec2(${DEN[2].toFixed(3)}, ${DEN[3].toFixed(3)}), 0.0).rgb;
      inner += grace((q - vec2(0.354, 0.487)) * vec2(WIDE, 1.0) / 0.070) * 0.85;
      c = mix(c, inner, smoothstep(-0.030, 0.012, gone) * edge);
      // ほどけていく縁に、金の光が走る
      c += GOLD * (0.62 * exp(-abs(gone) * 70.0) + 0.16 * exp(-abs(gone) * 16.0)) * edge * smoothstep(1.0, 0.82, wall.z) * smoothstep(0.0, 0.10, wall.z);
    }
  }`;
/** 文字のために沈めてある左の暗がりを、奥が見えている間だけ、そこだけ明るくする。0〜1 */
export const WALL_LIGHT = `nook.w * smoothstep(nook.z, nook.z * 0.45, length((uv - nook.xy) * vec2(aspect, 1.0)))`;

// 音は、指されたときに読んでおく
poked('wall', 'wall-hit', 'wall-gone', 'read');
const den = { visits: 0, away: false, openAt: -1e6, shutAt: -1e6, hit: [...HEART] as [number, number], over: 0, wokeAt: 1e6, hopAt: -1e6 };
/** お礼の場面の岸へ、兔が来ているか。1 度見せたら、もう寝床には戻らない */
export const hareCame = () => den.visits > 0;
export const hareMoved = () => { den.away = true; };

const gone = () => den.away || den.visits > ACTS.length;
/** ほどけた分（0〜1） */
function openness(time: number) {
  if (calm) return time >= den.openAt && time < den.shutAt ? 1 : 0;
  return Math.min(ramp(time, den.openAt, den.openAt + OPENS), 1 - ramp(time, den.shutAt, den.shutAt + SHUTS));
}

/** 壁を叩いた。at は、画面の割合（左下が 0） */
function knock(framing: Framing, at: readonly number[], time: number) {
  den.hit = behind(framing, at, 0.70);
  den.visits += den.away ? 0 : 1;
  [den.openAt, den.wokeAt, den.hopAt] = [time, 1e6, -1e6];
  den.shutAt = time + (gone() ? EMPTY : ACTS[den.visits - 1].shuts);
  soundFX.playEgg('wall-hit', { pan: at[0] * 1.2 - 0.6 });
  // 石を打つ音が聞こえてから、ほどける
  soundFX.playEgg('wall-gone', { pan: at[0] * 1.2 - 0.6, wait: 0.20 });
}

/** 開いている間に押した：寝ている兔は起き、起きている兔ははねる。だれもいなければ、書き置きを読む */
function touch(time: number) {
  const since = time - den.openAt;
  if (gone()) { reading.open('gone'); den.shutAt = time + EMPTY; return; }
  if (den.visits === 1 && since < 2.3 && den.wokeAt > time) {
    den.wokeAt = time;
    den.shutAt = time + ACTS[0].shuts - 2.3;
  } else den.hopAt = time;
}

/** 1 コマ進めて、奥にいる物を返す。この場面が見えている間だけ呼ばれる */
export function wallCast(framing: Framing, now: Moment): Sprite[] {
  const time = performance.now() / 1000;
  const taps = mail('wall');
  for (const word of taps) {
    const [x, y] = word.split(' ').map(Number);
    // ほどける途中と、戻る途中に押しても、何も起きない
    if (time > den.shutAt + (calm ? 0 : SHUTS * 0.7)) knock(framing, [x, 1 - y], time);
    else if (time < den.shutAt && time > den.openAt + (calm ? 0 : 0.7)) touch(time);
  }
  // 書き置きを読んでいる間と、だれもいない寝床を指している間は、閉じない
  if (gone() && time < den.shutAt && (reading.id === 'gone' || isPointed('wall'))) den.shutAt = Math.max(den.shutAt, time + 2.5);
  const open = openness(time);
  den.over += ((isPointed('wall') && open === 0 ? 1 : 0) - den.over) * (calm ? 1 : 0.12);
  if (open > 0 || den.over > 0.01 || taps.length) keepDrawing();
  if (open <= 0) return [];
  const alpha = ramp(open, 0.30, 0.62), dim = 0.92;
  if (gone()) {
    const { at, size } = stand(framing, LETTER);
    return sign('gone', 'sign-2', 0.24, at, size, now).map(one => ({ ...one, alpha: one.alpha! * alpha }));
  }
  const { at, size } = stand(framing, BED), since = time - den.openAt, act = ACTS[den.visits - 1];
  // 起こされたら、そこから後の姿へ進む
  const clock = den.wokeAt < 1e5 ? 2.3 + time - den.wokeAt : since;
  const [began, cell] = act.poses.reduce((best, pose) => (clock >= pose[0] ? pose : best), act.poses[0] as (typeof act.poses)[number]);
  const fresh = clock - began, hop = Math.max(0, 1 - Math.abs((time - den.hopAt) / 0.17 - 1)), leap = cell === 'start' ? Math.max(0, 1 - Math.abs(fresh / 0.16 - 1)) : 0;
  const breath = calm ? 0 : cell === 'nap' ? 0.022 * Math.sin(time * 1.9) : cell === 'hide' ? 0.010 * Math.sin(time * 38) : 0.008 * Math.sin(time * 3.1);
  const pop = calm || cell === 'nap' || cell === 'hide' ? 0 : 0.16 * Math.exp(-fresh * 9) * Math.cos(fresh * 24);
  const up = calm ? 0 : (0.16 * hop + 0.12 * leap) * size;
  return [
    { cell: 'shade', at: [at[0], at[1] + 0.02 * size], size: size * 0.86, squash: [1, 0.8], alpha: 0.62 * alpha },
    { cell, at: [at[0], at[1] + up], size, squash: [1 - breath * 0.7 - pop * 0.6, 1 + breath + pop], alpha, tint: [dim, dim, dim] },
  ];
}

/** シェーダーへ、壁の様子を渡す */
export function wallUniforms(put: Uniforms, gl: WebGL2RenderingContext, framing: Framing | undefined) {
  const time = performance.now() / 1000, open = openness(time);
  gl.uniform4f(put('wall'), den.hit[0], den.hit[1], open, den.over);
  const { at, size } = framing ? stand(framing, { q: HEART, metre: 0.34, near: 0.70 }) : { at: [0, 0], size: 1 };
  gl.uniform4f(put('nook'), at[0], at[1], size, ramp(open, 0.1, 0.6));
}
/** 押す所の真ん中（画面の割合。左上が 0） */
export function wallPin(framing: Framing): readonly [number, number] {
  const { at } = stand(framing, { q: HEART, metre: 1, near: 0.70 });
  return [at[0], 1 - at[1]];
}
