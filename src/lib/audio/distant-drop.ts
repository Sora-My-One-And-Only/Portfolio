import { createBag } from '../shuffle';
import { placeFar } from './hallway';
import { somewhere } from './space';

/**
 * 誰もいないはずの遠くで、何かが床に落ちる音。その場で合成する（音声ファイルは使わない）。
 * 落ちる物は毎回変わる。落ちて、何度か跳ねて、止まる。
 */
interface Thing {
  /** 物そのものの鳴り。[周波数, 大きさ, 消えるまでの秒数]。整数倍にならない高さを並べると、楽器に聞こえない */
  body: [number, number, number][];
  /** 床に当たる鈍い音の大きさ（重い物ほど大きい） */
  weight: number;
  /** 当たった瞬間の、ざらついた音の大きさ */
  grit: number;
  /** どこまで高い音が届くか。ガラスや硬貨は、こもらせると何の音か分からなくなる */
  cutoff: number;
  bounces: number;
  /** 最初に跳ねてから、次に落ちるまでの秒数 */
  gap: number;
  /** 跳ねるたびに、間と強さが何倍になるか */
  shrink: number;
  fade: number;
  /** 割れて飛び散る破片の数 */
  shards?: number;
}

const THINGS: Thing[] = [
  // 空き缶
  { body: [[312, 0.8, 0.22], [547, 0.6, 0.17], [893, 0.45, 0.13], [1421, 0.28, 0.09]], weight: 0.8, grit: 0.55, cutoff: 1400, bounces: 6, gap: 0.34, shrink: 0.61, fade: 0.58 },
  // 鉄パイプ。長く鳴り続ける
  { body: [[236, 0.5, 1.5], [651, 0.6, 1.1], [1274, 0.45, 0.75], [2108, 0.3, 0.45]], weight: 0.7, grit: 0.4, cutoff: 2300, bounces: 5, gap: 0.27, shrink: 0.68, fade: 0.6 },
  // 木の板。響かずに、二度倒れて終わる
  { body: [[176, 1, 0.09], [389, 0.7, 0.06], [702, 0.4, 0.035]], weight: 1.5, grit: 1.1, cutoff: 1100, bounces: 3, gap: 0.24, shrink: 0.5, fade: 0.55 },
  // ガラス瓶。割れずに、軽く跳ねて転がる
  { body: [[1240, 0.5, 0.3], [2310, 0.5, 0.24], [3380, 0.3, 0.15]], weight: 0.35, grit: 0.25, cutoff: 3800, bounces: 8, gap: 0.26, shrink: 0.78, fade: 0.7 },
  // 皿。一度で割れて、破片が散る
  { body: [[820, 0.7, 0.07], [1690, 0.6, 0.06], [2870, 0.4, 0.05]], weight: 0.7, grit: 1.5, cutoff: 4200, bounces: 1, gap: 0, shrink: 1, fade: 1, shards: 16 },
  // 硬貨。床で回りながら、だんだん速くなって倒れる
  { body: [[2640, 0.55, 0.26], [4130, 0.35, 0.18]], weight: 0.06, grit: 0.14, cutoff: 5200, bounces: 14, gap: 0.25, shrink: 0.8, fade: 0.84 },
];

const random = (low: number, high: number) => low + Math.random() * (high - low);
const pick = createBag(THINGS);

export function dropFar(ctx: BaseAudioContext, noise: AudioBuffer, speaker: AudioNode, thing = pick()) {
  const source = ctx.createGain();
  placeFar(ctx, source, speaker, thing.cutoff, -0.3).place.set(somewhere(40, 160));

  const ring = (at: number, frequency: number, level: number, length: number) => {
    const wave = ctx.createOscillator();
    wave.frequency.value = frequency;
    const decay = ctx.createGain();
    decay.gain.setValueAtTime(level, at);
    decay.gain.exponentialRampToValueAtTime(0.0001, at + length);
    wave.connect(decay).connect(source);
    wave.start(at);
    wave.stop(at + length + 0.01);
    return wave.frequency;
  };

  const hit = (at: number, level: number, pitch: number) => {
    const floor = ring(at, 150 * pitch, level * thing.weight, 0.2);
    floor.setValueAtTime(150 * pitch, at);
    floor.exponentialRampToValueAtTime(72, at + 0.12);
    for (const [frequency, amount, length] of thing.body) ring(at, frequency * pitch, level * amount * 0.5, length);

    const scrape = ctx.createBufferSource();
    scrape.buffer = noise;
    const burst = ctx.createGain();
    burst.gain.setValueAtTime(level * thing.grit, at);
    burst.gain.exponentialRampToValueAtTime(0.0001, at + 0.045);
    scrape.connect(burst).connect(source);
    scrape.start(at, random(0, 0.8), 0.05);
  };

  const start = ctx.currentTime + 0.05;
  const pitch = random(0.9, 1.1);
  let at = start;
  let level = 0.66;
  let gap = thing.gap * random(0.9, 1.12);
  for (let bounce = 0; bounce < thing.bounces; bounce += 1) {
    hit(at, level, pitch * random(0.96, 1.05));
    at += gap;
    gap *= thing.shrink * random(0.94, 1.06);
    level *= thing.fade;
  }
  // 破片は、割れた直後に多く、だんだんまばらになる。
  for (let shard = 0; shard < (thing.shards ?? 0); shard += 1) {
    const late = Math.random() ** 2;
    ring(start + 0.03 + late * 0.85, random(1900, 4600), 0.2 * (1 - late * 0.8), random(0.04, 0.16));
  }
}
