import { angleOf, placeAround } from './space';

/**
 * 表版の 2 階層目へ出入りするときの音。古い扉のきしみと、扉を叩く音をその場で合成する（音声ファイルは使わない）。
 */

/** 木の扉が鳴りやすい高さ。[周波数, 鋭さ, 大きさ] */
const WOOD: [number, number, number][] = [[410, 7, 0.6], [760, 11, 0.85], [1230, 13, 1.1], [2060, 15, 1.2], [3150, 13, 0.8]];

const random = (low: number, high: number) => low + Math.random() * (high - low);

/**
 * 扉のきしみ。蝶番が引っかかっては滑る細かい振動を、木の響きに通す。
 * pitches は振動の速さの移り変わりで、遅いと「ギギ」、速いと「キィ」に聞こえる。
 */
function creak(ctx: BaseAudioContext, out: AudioNode, start: number, length: number, pitches: number[], level: number) {
  const points = Math.ceil(length * 90);
  const speed = new Float32Array(points);
  const force = new Float32Array(points);
  let grip = 1;
  for (let i = 0; i < points; i++) {
    const place = i / (points - 1);
    const at = place * (pitches.length - 1);
    const step = Math.min(Math.floor(at), pitches.length - 2);
    // 一定の高さだと楽器のように聞こえるので、引っかかりの分だけ揺らす。
    speed[i] = (pitches[step] + (pitches[step + 1] - pitches[step]) * (at - step)) * random(0.9, 1.1);
    grip = grip * 0.55 + random(0.15, 1.25) * 0.45;
    force[i] = level * grip * Math.min(1, place * 9, (1 - place) * 5);
  }
  const hinge = ctx.createOscillator();
  hinge.type = 'sawtooth';
  hinge.frequency.setValueCurveAtTime(speed, start, length);
  const push = ctx.createGain();
  push.gain.value = 0;
  push.gain.setValueCurveAtTime(force, start, length);
  push.connect(out);
  for (const [frequency, sharpness, amount] of WOOD) {
    const wood = ctx.createBiquadFilter();
    wood.type = 'bandpass';
    wood.frequency.value = frequency;
    wood.Q.value = sharpness;
    const share = ctx.createGain();
    share.gain.value = amount;
    hinge.connect(wood).connect(share).connect(push);
  }
  hinge.start(start);
  hinge.stop(start + length);
}

/** 扉が閉まりきったときの、鈍い響き */
function thud(ctx: BaseAudioContext, out: AudioNode, start: number, level: number) {
  const body = ctx.createOscillator();
  body.frequency.setValueAtTime(120, start);
  body.frequency.exponentialRampToValueAtTime(52, start + 0.09);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(level, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(level * 0.004, start + 0.3);
  body.connect(gain).connect(out);
  body.start(start);
  body.stop(start + 0.3);
}

/** 扉を 1 回叩く音。板の低い響きに、こぶしが当たる短い音を重ねる。pitch を下げると、厚い板になる */
function rap(ctx: BaseAudioContext, noise: AudioBuffer, out: AudioNode, start: number, level: number, pitch = 1) {
  for (const [frequency, amount, length] of [[78, 1, 0.24], [151, 0.6, 0.14], [302, 0.28, 0.06], [540, 0.14, 0.03]]) {
    const board = ctx.createOscillator();
    board.frequency.setValueAtTime(frequency * pitch * 1.12, start);
    board.frequency.exponentialRampToValueAtTime(frequency * pitch, start + 0.025);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level * amount, start + 0.002);
    gain.gain.exponentialRampToValueAtTime(level * amount * 0.004, start + length);
    board.connect(gain).connect(out);
    board.start(start);
    board.stop(start + length);
  }
  const fist = ctx.createBufferSource();
  fist.buffer = noise;
  const dull = ctx.createBiquadFilter();
  dull.type = 'lowpass';
  dull.frequency.value = 900;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(level * 0.7, start);
  gain.gain.exponentialRampToValueAtTime(level * 0.003, start + 0.022);
  fist.connect(dull).connect(gain).connect(out);
  fist.start(start, Math.random() * 0.5, 0.025);
}

/** 音量の目盛り。ほかの環境音の邪魔をしない大きさに抑える */
function quieter(ctx: BaseAudioContext, out: AudioNode, volume: number) {
  const gain = ctx.createGain();
  gain.gain.value = volume;
  gain.connect(out);
  return gain;
}
const DOOR_VOLUME = 0.42;

/** 押すたびに、ドン、と 1 回叩く */
export function knock(ctx: BaseAudioContext, noise: AudioBuffer, out: AudioNode) {
  // 機械のように聞こえないよう、強さを少しずつ変える。
  rap(ctx, noise, out, ctx.currentTime + 0.005, random(0.12, 0.15));
}

/** 閉じ込められたものが、内側から叩く音。押したときの音より低く、板 1 枚を隔ててこもっている。pan は叩かれた所（-1〜1） */
export function knockInside(ctx: BaseAudioContext, noise: AudioBuffer, out: AudioNode, force: number, pan: number) {
  const wall = ctx.createBiquadFilter();
  wall.type = 'lowpass';
  wall.frequency.value = 420;
  wall.connect(placeAround(ctx, out, angleOf(pan)).input);
  rap(ctx, noise, wall, ctx.currentTime + 0.005, force * random(0.17, 0.2), random(0.84, 0.9));
}

/** 離れている人を呼ぶ叩き方。beats は叩く時刻（秒）。強くなるほど、板を隔てたこもりが取れて、近くなる。戻り値を呼ぶと、残りも止まる */
export function pound(ctx: BaseAudioContext, noise: AudioBuffer, out: AudioNode, beats: readonly number[], force: number) {
  const door = quieter(ctx, out, 1);
  const wall = ctx.createBiquadFilter();
  wall.type = 'lowpass';
  wall.frequency.value = 380 + 520 * force;
  wall.connect(placeAround(ctx, door, random(150, 210)).input);
  const start = ctx.currentTime + 0.03;
  // 機械のように聞こえないよう、間と強さを少し揺らす。
  beats.forEach(at => rap(ctx, noise, wall, start + at * random(0.97, 1.03), force * random(0.17, 0.21), random(0.8, 0.9)));
  return () => { door.gain.setTargetAtTime(0, ctx.currentTime, 0.02); };
}

/**
 * 入るとき：画面が裂けるあいだに一度きしみ、まぶたが開くのに合わせて扉が開ききる
 * （故障は画面の動きだけで見せ、音は扉だけにする。styles/omote-dread.css の動きと時間を合わせる）。
 */
export function openDoor(ctx: BaseAudioContext, speaker: AudioNode) {
  const out = quieter(ctx, speaker, DOOR_VOLUME);
  const now = ctx.currentTime + 0.01;
  creak(ctx, out, now + 0.22, 0.46, [38, 64, 52], 1.1);
  creak(ctx, out, now + 0.8, 0.74, [70, 150, 235, 190, 120], 1);
}

/** 戻るとき：短くきしんで閉まる */
export function shutDoor(ctx: BaseAudioContext, speaker: AudioNode) {
  const out = quieter(ctx, speaker, DOOR_VOLUME);
  const now = ctx.currentTime + 0.01;
  creak(ctx, out, now + 0.12, 0.34, [170, 120, 60], 0.8);
  thud(ctx, out, now + 0.45, 0.3);
}
