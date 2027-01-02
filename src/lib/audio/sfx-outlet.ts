import { Knob } from './knob';

/**
 * 効果音ぜんたいの出口。宇宙の入口・いつものサイト・ゲームの世界の効果音は、どれも最後にここを通し、曲とは別の音量を掛ける。
 * 表版の音は、ここではなく master.ts を通す（曲も効果音も、1 つの音量で決めるため）。
 */

/** つまみの、はじめの位置。ここでは、1 つずつの音に決めてある大きさのまま鳴る */
export const DEFAULT_SFX_VOLUME = 0.6;

/** つまみの位置（0〜1）を、耳に自然な増え方に直す。いっぱいまで上げると 2.8 倍で、いちばん大きい録音でも、まだ割れない */
export const sfxGain = (volume: number) => (Math.min(1, Math.max(0, volume)) / DEFAULT_SFX_VOLUME) ** 2;

const level = new Knob(DEFAULT_SFX_VOLUME, sfxGain);

/** ctx の効果音をつなぐ先 */
export const sfxOutlet = (ctx: BaseAudioContext) => level.on(ctx);

export const turnSfx = (volume: number) => level.turn(volume);
