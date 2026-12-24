import { placeAround } from './space';

/**
 * 誰もいない長い廊下の響き。遠くの物音（distant-drop.ts・footsteps.ts）を、ここに通して距離を出す。
 */
const SECONDS = 2.4;
let hall: AudioBuffer | undefined;

/** 左右を別々の雑音にすると、広い場所に聞こえる */
function echoes(ctx: BaseAudioContext) {
  const length = Math.floor(ctx.sampleRate * SECONDS);
  const echo = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let side = 0; side < 2; side += 1) {
    const samples = echo.getChannelData(side);
    for (let i = 0; i < length; i += 1) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4;
  }
  return echo;
}

/** 廊下の響き。計算が重いので、一度作ったものを使い回す */
export function hallOf(ctx: BaseAudioContext) {
  if (hall?.sampleRate !== ctx.sampleRate) hall = echoes(ctx);
  return hall;
}

/** source の音を廊下の奥に置く。cutoff が低いほど、遠くてこもった音になる。height は 1 が頭の上、-1 が足もと */
export function placeFar(ctx: BaseAudioContext, source: AudioNode, speaker: AudioNode, cutoff: number, height = 0) {
  // 遠い音は、高いところから先に消える。
  const far = ctx.createBiquadFilter();
  far.type = 'lowpass';
  far.frequency.value = cutoff;
  // どちらから聞こえるかは直接の音で分かるので、響きに埋もれない大きさを残す。
  const direct = ctx.createGain();
  direct.gain.value = 0.47;
  direct.connect(speaker);
  const place = placeAround(ctx, direct, 0, height);
  source.connect(far).connect(place.input);
  const room = ctx.createConvolver();
  room.buffer = hallOf(ctx);
  const around = ctx.createGain();
  around.gain.value = 0.32;
  place.input.connect(room).connect(around).connect(speaker);
  return { place, cutoff: far.frequency };
}
