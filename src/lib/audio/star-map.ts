/** 銀河を外から見る画面の音。open は宇宙から外へ引く、close は中へ戻る、tick は行き先を指す、set は行き先へ飛びこむ */
export type MapCue = 'tick' | 'open' | 'close' | 'set';

/** ガラスの縁をなでたような、にじんだ 1 音 */
function glass(ctx: BaseAudioContext, out: AudioNode, at: number, hz: number, level: number, long: number, swell = 0.012) {
  for (const [ratio, share] of [[1, 1], [2.003, 0.34], [3.01, 0.1]]) {
    const [tone, gain] = [ctx.createOscillator(), ctx.createGain()];
    tone.frequency.value = hz * ratio;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level * share, at + swell);
    gain.gain.exponentialRampToValueAtTime(level * share * 0.001, at + long / ratio ** 0.5);
    tone.connect(gain).connect(out);
    tone.start(at);
    tone.stop(at + long);
  }
}

/** 大きなものが遠ざかる（近づく）、低い風。from から to へ、こもり方が変わる */
function wind(ctx: BaseAudioContext, noise: AudioBuffer, out: AudioNode, at: number, long: number, from: number, to: number, level: number, peak: number) {
  const [source, low, gain] = [ctx.createBufferSource(), ctx.createBiquadFilter(), ctx.createGain()];
  source.buffer = noise;
  source.loop = true;
  low.type = 'bandpass';
  low.Q.value = 0.7;
  low.frequency.setValueAtTime(from, at);
  low.frequency.exponentialRampToValueAtTime(to, at + long);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(level, at + long * peak);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + long);
  source.connect(low).connect(gain).connect(out);
  source.start(at, Math.random() * 0.5);
  source.stop(at + long);
}

/** place は、何番目の行き先か。隣へ移るたびに、高さが少しずつ変わる（5 つの音の中だけで動かし、続けて触れても濁らない） */
export function soundMap(ctx: BaseAudioContext, noise: AudioBuffer, out: AudioNode, cue: MapCue, place = 0) {
  const now = ctx.currentTime + 0.005;
  if (cue === 'tick') glass(ctx, out, now, 523.25 * 2 ** (([0, 2, 4, 7, 9][place % 5] + 12 * (Math.floor(place / 5) % 2)) / 12), 0.016, 0.8);
  else if (cue === 'open') {
    wind(ctx, noise, out, now, 2.5, 1500, 130, 0.075, 0.3);
    glass(ctx, out, now + 1.25, 196, 0.022, 3.4, 0.7);
    glass(ctx, out, now + 1.5, 293.66, 0.016, 3.2, 0.7);
    glass(ctx, out, now + 1.75, 440, 0.01, 3, 0.7);
  } else if (cue === 'close') wind(ctx, noise, out, now, 1.6, 150, 1100, 0.055, 0.72);
  else {
    glass(ctx, out, now, 587.33, 0.024, 1.4);
    wind(ctx, noise, out, now + 0.05, 1.4, 170, 1900, 0.085, 0.76);
  }
}
