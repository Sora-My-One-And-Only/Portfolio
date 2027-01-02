/**
 * 音量のつまみ。曲と効果音は、それぞれ別の AudioContext で鳴ることがあるので、1 つの ctx に 1 つずつ、音の出口のすぐ手前に挟む。
 * gainOf は、つまみの位置（0〜1）を、音に掛ける大きさに直す。
 */
export class Knob {
  private readonly made = new Map<BaseAudioContext, GainNode>();

  constructor(private volume: number, private readonly gainOf: (volume: number) => number) {}

  /** ctx の音をつなぐ先。1 つの ctx に 1 つだけ作る */
  on(ctx: BaseAudioContext): AudioNode {
    let knob = this.made.get(ctx);
    if (!knob) {
      knob = ctx.createGain();
      knob.gain.value = this.gainOf(this.volume);
      knob.connect(ctx.destination);
      this.made.set(ctx, knob);
    }
    return knob;
  }

  turn(volume: number) {
    this.volume = volume;
    for (const [ctx, { gain }] of this.made) {
      if (ctx.state === 'closed') this.made.delete(ctx);
      else gain.setTargetAtTime(this.gainOf(volume), ctx.currentTime, 0.04);
    }
  }
}
