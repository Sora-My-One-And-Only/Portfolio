import { soundFX } from '../../sound';
import { calm, isPointed, keepDrawing, mail, poked, tell } from '../egg';

/** 役者は同じ。別のスレッドで描くときだけ、音と字幕を表へ送り返す。 */
export const voice = { calm, isPointed, keepDrawing, mail, poked, tell, playEgg: soundFX.playEgg.bind(soundFX) };
export type Voice = typeof voice;
