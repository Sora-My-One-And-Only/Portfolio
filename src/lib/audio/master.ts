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

let volume = DEFAULT_VOLUME;
/** 音の入口と、音量のつまみ */
const outlets = new Map<BaseAudioContext, { enter: GainNode; level: GainNode }>();

/** ctx の音をつなぐ先。1 つの ctx に 1 つだけ作る */
export function outlet(ctx: BaseAudioContext): AudioNode {
  const made = outlets.get(ctx);
  if (made) return made.enter;
  const level = ctx.createGain();
  level.gain.value = masterGain(volume);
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
  enter.connect(evenOut).connect(undo).connect(level).connect(ctx.destination);
  outlets.set(ctx, { enter, level });
  return enter;
}

export function setMasterVolume(next: number) {
  volume = next;
  for (const [ctx, { level }] of outlets) {
    if (ctx.state === 'closed') outlets.delete(ctx);
    else level.gain.setTargetAtTime(masterGain(next), ctx.currentTime, 0.04);
  }
}
