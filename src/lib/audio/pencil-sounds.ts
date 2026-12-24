import { createBag } from '../shuffle';
import { playSample } from './samples';

/** 鉛筆の音。大きさの比は、できたファイルに含めてある（scripts/make-card-sounds.py） */
const SOFT = createBag(['pencil-soft-01', 'pencil-soft-02']);
const HARD = createBag(['pencil-hard-01', 'pencil-hard-02']);
const STROKE = createBag(['pencil-stroke-01', 'pencil-stroke-02']);
/** これより短い線は、一筆の音にする（ミリ秒）。これより強く引く線は、塗りつぶす音にする */
const STROKE_MS = 260;
const HARD_FORCE = 0.45;

/** 鉛筆で ms の間、線を引く。線を引き終わる所で、音も止める */
export function scratchPaper(ctx: BaseAudioContext, out: AudioNode, ms: number, force: number, angle: number) {
  const end = new AbortController();
  const sound = ms <= STROKE_MS ? STROKE() : force > HARD_FORCE ? HARD() : SOFT();
  void playSample(ctx, out, sound, { level: 0.5 + force * 0.4, angle, rate: 0.95 + Math.random() * 0.1, signal: end.signal })
    .then(late => window.setTimeout(() => end.abort(), late * 1000 + ms));
}

/** 裂ける音。続けて押しても、同じ音が並ばないようにする */
const TEAR = createBag(['tear-01', 'tear-02', 'tear-03', 'tear-04']);
export const crackle = (ctx: BaseAudioContext, out: AudioNode, force: number, angle: number) =>
  void playSample(ctx, out, TEAR(), { level: 0.45 + force * 0.5, angle, rate: 0.94 + Math.random() * 0.12 });

/** 項目が裏返る。鳴り始めてから 0.35 秒で、紙が打ち付けられる */
export const flip = (ctx: BaseAudioContext, out: AudioNode, angle: number) => void playSample(ctx, out, 'card-flip', { level: 0.9, angle });

/** 触れた人だけが聞く音なので、はじめて触れたときに読み込む */
export const CARD_SOUNDS = ['pencil-soft-01', 'pencil-soft-02', 'pencil-hard-01', 'pencil-hard-02', 'pencil-stroke-01', 'pencil-stroke-02', 'tear-01', 'tear-02', 'tear-03', 'tear-04', 'card-flip'] as const;
