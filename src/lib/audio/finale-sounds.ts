import type { Locale } from '../../content/interface-copy';
import { createBag } from '../shuffle';
import { voiceFile } from './girl-voice';
import { loadSample, playSample } from './samples';
import { angleOf } from './space';

/**
 * 名前を呼んだあとの幕切れの音。どれを使い、どこを切り、どの大きさで重ねるかは、すべて GPT に聴き比べてもらって決めた。
 * 音どうしの大きさの比は、ファイルに含めてある（scripts/make-finale-sounds.py）。鳴らす時刻は lib/finale/score.ts。
 */
const LAUGH = 'ghost-girl-02';
const HANDS = ['finale-hand-01', 'finale-hand-02', 'finale-hand-03'] as const;
const SLAPS = ['finale-slap-01', 'finale-slap-02'] as const;
const FLIPS = ['finale-flip-01', 'finale-flip-02'] as const;
const CRACKS = ['finale-crack-01', 'finale-crack-02', 'finale-crack-03', 'finale-crack-04'] as const;
const [PRESS, STRAIN, BREAK, RUSH, HOLE, DEBRIS, BANG, ARRIVE] = ['finale-press', 'finale-strain', 'finale-break', 'finale-rush', 'finale-hole', 'finale-debris', 'finale-bang', 'finale-arrive'];
export const finaleFiles = (locale: Locale) => [LAUGH, ...HANDS, ...SLAPS, PRESS, ...CRACKS, STRAIN, BREAK, RUSH, HOLE, DEBRIS, BANG, ...FLIPS, ARRIVE, voiceFile('found', locale)];

/** 手形 1 つの大きさ。ほかの音は、これに対する比で決めてある */
const LEVEL = 0.62;
/** 手形がどれだけ速く増えても、音は 1 秒に 5 つほどまで。これより詰めると、機関銃のように聞こえる（秒。そろわないよう、毎回少し変える） */
const HAND_REST = [0.17, 0.24] as const;
/** 密になるにつれて、1 つずつは小さく、こもらせる */
const QUIETEST = 0.35;
const [CLEAR_HZ, DULL_HZ] = [15000, 4200];

export type FinaleSounds = ReturnType<typeof createFinaleSounds>;

export function createFinaleSounds(ctx: BaseAudioContext, out: AudioNode, locale: Locale, signal: AbortSignal) {
  for (const file of finaleFiles(locale)) loadSample(ctx, file).catch(() => {});
  const nextHand = createBag(HANDS);
  let ready = -Infinity;
  let slaps = 0;
  const dull = ctx.createBiquadFilter();
  dull.type = 'lowpass';
  dull.frequency.value = CLEAR_HZ;
  dull.connect(out);
  const play = (name: string, level: number, angle: number, height = 0, rate = 1) => void playSample(ctx, out, name, { level, angle, height, rate, signal });

  // 手形が増えるにつれて、低いうなりが、足もとからせり上がる。
  const low = ctx.createOscillator();
  const lower = ctx.createOscillator();
  const swell = ctx.createGain();
  [low.frequency.value, lower.frequency.value] = [41, 43.7];
  swell.gain.value = 0;
  low.connect(swell);
  lower.connect(swell);
  swell.connect(out);
  low.start();
  lower.start();
  const hush = (seconds: number) => {
    swell.gain.cancelScheduledValues(ctx.currentTime);
    swell.gain.setTargetAtTime(0, ctx.currentTime, seconds);
  };
  signal.addEventListener('abort', () => {
    hush(0.05);
    low.stop(ctx.currentTime + 0.5);
    lower.stop(ctx.currentTime + 0.5);
  }, { once: true });

  return {
    /** 笑いながら、耳の後ろへ回り込む */
    laugh() {
      void playSample(ctx, out, LAUGH, { level: LEVEL * 0.76, angle: 95, signal, move: (place, _, end) => place.moveTo(165, end) });
    },
    /** x・y は画面の中の位置（0〜1）。ガラスを叩く音のすぐあとに、粘る音が続く */
    hand(x: number, y: number, order: number) {
      if (ctx.currentTime < ready) return;
      ready = ctx.currentTime + HAND_REST[0] + Math.random() * (HAND_REST[1] - HAND_REST[0]);
      const dense = Math.min(1, order / 26);
      dull.frequency.setTargetAtTime(CLEAR_HZ * (DULL_HZ / CLEAR_HZ) ** dense, ctx.currentTime, 0.05);
      const how = { level: LEVEL * (1 - (1 - QUIETEST) * dense), angle: angleOf(x * 2 - 1), height: 0.6 - y, signal };
      void playSample(ctx, dull, SLAPS[slaps++ % SLAPS.length], how);
      void playSample(ctx, dull, nextHand(), { ...how, after: 0.02, rate: 0.84 + Math.random() * 0.12 });
    },
    swell(seconds: number) {
      swell.gain.setTargetAtTime(0.2, ctx.currentTime, seconds / 2);
    },
    /** 数えきれない手が押し寄せる、低い敷き音 */
    press() { play(PRESS, LEVEL, 0); },
    crack(step: number) {
      play(CRACKS[Math.min(step, CRACKS.length - 1)], LEVEL, (step % 2 ? 1 : -1) * 12);
    },
    /** 抜け落ちるまで、ガラスがきしみ続ける */
    strain() { play(STRAIN, LEVEL, 0); },
    /** 割れて抜けた瞬間、うなりも途切れる */
    shatter() {
      hush(0.04);
      play(BREAK, LEVEL, 0);
    },
    rush() { play(RUSH, LEVEL, 0); },
    /** すぐ後ろで「みつけた」 */
    found() { play(voiceFile('found', locale), LEVEL * 0.85, 172); },
    /** 黒い穴。かけらは、まわりをだんだん速く回りながら落ちていく */
    hole() {
      play(HOLE, LEVEL, 0);
      void playSample(ctx, out, DEBRIS, { level: LEVEL, angle: -60, after: 0.3, signal, move: (place, start, end) => {
        for (let i = 1; i <= 16; i++) place.moveTo(-60 + 900 * (i / 16) ** 1.7, start + ((end - start) * i) / 16);
      } });
    },
    /** しんとしたあとの、大爆発と、飛び散っていく世界 */
    bang() { play(BANG, LEVEL, 0); },
    /** 標志が 1 枚めくれる。share は、どこまで進んだか（0〜1）。大きくなるにつれて、音も近く、高くなり、最後の 1 枚は低く止まる */
    flip(share: number, order: number) {
      const last = share >= 1;
      play(FLIPS[order % FLIPS.length], LEVEL * (0.45 + 0.55 * share), last ? 0 : (order % 2 ? 1 : -1) * (6 + 14 * share), 0, last ? 0.72 : 0.92 + 0.3 * share);
    },
    /** 最後の標志だけが残って、低く落ち着く。幕切れの絵が片づいたあとも、余韻は最後まで鳴らす */
    arrive() { void playSample(ctx, out, ARRIVE, { level: LEVEL, angle: 0 }); },
  };
}
