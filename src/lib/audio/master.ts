import { Knob } from './knob';

/**
 * 表版の音ぜんたいの出口。曲・低い音・効果音は、それぞれ別の AudioContext で鳴るが、どれも最後にここを通す。
 * 訪問者が決めた音量を掛け、急に大きくなった音だけを抑えて、静かな曲に合わせた音量のままでも驚かせすぎないようにする。
 * 端末そのものの音量は、ブラウザからは読めない。だから、はじめの注意書きで試し聴きをしてもらう（omote/SoundCheck）。
 */
export const DEFAULT_VOLUME = 0.5;

/** つまみの位置（0〜1）を、耳に自然な増え方に直す。真ん中で元の音の約半分にし、小さなスピーカーの人のために、上に余裕を残す */
export const masterGain = (volume: number) => 2.2 * Math.min(1, Math.max(0, volume)) ** 2;

/** ブラウザの圧縮器は、小さい音をこの倍率で持ち上げてしまう（下の設定で実測した値）。その分を先に引いておく */
const MAKEUP = 2.463;

const level = new Knob(DEFAULT_VOLUME, masterGain);
/** 音の入口 */
const entries = new WeakMap<BaseAudioContext, GainNode>();

/** ctx の音をつなぐ先。1 つの ctx に 1 つだけ作る */
export function outlet(ctx: BaseAudioContext): AudioNode {
  const made = entries.get(ctx);
  if (made) return made;
  const evenOut = ctx.createDynamicsCompressor();
  evenOut.threshold.value = -22;
  evenOut.knee.value = 10;
  evenOut.ratio.value = 4;
  evenOut.attack.value = 0.004;
  evenOut.release.value = 0.35;
  const undo = ctx.createGain();
  undo.gain.value = 1 / MAKEUP;
  // 音量は圧縮のあとに掛ける。先に掛けると、音量を上げても、大きい音だけが上がらない。
  const enter = ctx.createGain();
  enter.connect(evenOut).connect(undo).connect(level.on(ctx));
  entries.set(ctx, enter);
  return enter;
}

export const setMasterVolume = (volume: number) => level.turn(volume);
