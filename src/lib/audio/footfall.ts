/**
 * 床を踏む 1 歩ぶんの音。履いているものと場所で、響き方を変える。
 */
export type Shoe = 'bare' | 'hard' | 'wet' | 'light' | 'overhead';

interface Sole {
  /** 床板の低い響き。[はじめの高さ, 落ち着く高さ, 長さ] */
  floor: [number, number, number];
  /** 足の裏が床に当たる音。[大きさ, 長さ] */
  slap: [number, number];
  /** 当たる音のこもり方（これより高い音を削る） */
  dull: number;
  /** 靴のかかとの硬い音。[高さ, 大きさ] */
  heel?: [number, number];
}

const SOLES: Record<Shoe, Sole> = {
  bare: { floor: [168, 68, 0.11], slap: [0.75, 0.04], dull: 9000 },
  hard: { floor: [210, 96, 0.08], slap: [0.45, 0.018], dull: 7000, heel: [940, 0.5] },
  // 濡れた足は、当たる音が長く、べちゃっと残る。
  wet: { floor: [140, 62, 0.1], slap: [1.25, 0.12], dull: 1500 },
  light: { floor: [245, 118, 0.07], slap: [0.6, 0.026], dull: 6000 },
  // 上の階の足音は、板を伝わる低い音だけが届く。
  overhead: { floor: [104, 44, 0.24], slap: [0.3, 0.05], dull: 300 },
};

/** 音の頭を立ててから消していく出口 */
function fade(ctx: BaseAudioContext, out: AudioNode, at: number, level: number, length: number) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(out);
  return gain;
}

function tone(ctx: BaseAudioContext, out: AudioNode, at: number, level: number, [from, to, length]: [number, number, number]) {
  const body = ctx.createOscillator();
  body.frequency.setValueAtTime(from, at);
  body.frequency.exponentialRampToValueAtTime(to, at + length * 0.55);
  body.connect(fade(ctx, out, at, level, length));
  body.start(at);
  body.stop(at + length + 0.01);
}

export function footfall(ctx: BaseAudioContext, noise: AudioBuffer, out: AudioNode, at: number, level: number, pitch: number, shoe: Shoe) {
  const { floor, slap, dull, heel } = SOLES[shoe];
  tone(ctx, out, at, level, [floor[0] * pitch, floor[1] * pitch, floor[2]]);
  if (heel) tone(ctx, out, at, level * heel[1], [heel[0] * pitch, heel[0] * pitch * 0.8, 0.03]);
  const sole = ctx.createBufferSource();
  sole.buffer = noise;
  const soften = ctx.createBiquadFilter();
  soften.type = 'lowpass';
  soften.frequency.value = dull;
  sole.connect(soften).connect(fade(ctx, out, at, level * slap[0], slap[1] + 0.004));
  sole.start(at, Math.random() * 0.8, slap[1] + 0.01);
}

/** 片足を引きずる音 */
export function drag(ctx: BaseAudioContext, noise: AudioBuffer, out: AudioNode, at: number, level: number, length: number) {
  const cloth = ctx.createBufferSource();
  cloth.buffer = noise;
  const rough = ctx.createBiquadFilter();
  rough.type = 'bandpass';
  rough.frequency.setValueAtTime(420, at);
  rough.frequency.linearRampToValueAtTime(760, at + length);
  rough.Q.value = 1.1;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level, at + length * 0.35);
  gain.gain.linearRampToValueAtTime(0, at + length);
  cloth.connect(rough).connect(gain).connect(out);
  cloth.start(at, Math.random() * 0.5, length);
}
