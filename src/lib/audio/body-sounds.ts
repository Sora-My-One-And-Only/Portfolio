import { playSample } from './samples';

/** 目が合った瞬間に、1 拍だけ打つ心臓 */
export const HEARTBEAT = 'heartbeat-06';
/** すぐ後ろで、息を 1 回吐く */
export const EXHALE = 'calm-breath-02';

/** 訪問者自身の胸の音なので、向きは付けず、正面から動かさない */
export const beatOnce = (ctx: BaseAudioContext, out: AudioNode) => void playSample(ctx, out, HEARTBEAT, { level: 0.34, angle: 0 });

/** 耳のすぐ後ろ。signal で、途中でも消える */
export const breatheOut = (ctx: BaseAudioContext, out: AudioNode, signal: AbortSignal) =>
  void playSample(ctx, out, EXHALE, { level: 0.3, angle: 155, signal });
