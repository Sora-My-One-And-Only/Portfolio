import { createBag } from '../shuffle';
import { playSample } from './samples';
import { somewhere } from './space';

/** ボタンを押したときと、低い音の奥で、ときどき混ざる笑い声 */
export const LAUGHS = ['ghost-girl-01', 'ghost-girl-02', 'ghost-girl-03'] as const;
/** 低い音の奥で、くり返し聞こえる声 */
export const DISTANT_VOICE = 'ghost-girl-06';
/** 最後の問いを断り続けると聞こえる、すすり泣き */
export const CRYING = 'girl-cry-01';

const nextLaugh = createBag(LAUGHS);

/** 斜め後ろで笑う。振り向きたくなるように、正面には置かない */
export function laugh(ctx: BaseAudioContext, out: AudioNode, level = 0.36) {
  const angle = somewhere(80, 160);
  void playSample(ctx, out, nextLaugh(), {
    level, angle,
    // 笑いながら、耳の後ろへ回り込む。
    move: (place, _, end) => place.moveTo(angle * 1.15, end),
  });
}

/** 離れた所を、ゆっくり歩きながら声を出している。depth（0〜1）はページのどこまで下りたか */
export function callFromAfar(ctx: BaseAudioContext, out: AudioNode, depth: number) {
  const from = somewhere(40, 170);
  void playSample(ctx, out, DISTANT_VOICE, {
    level: 0.1 + 0.18 * depth, angle: from,
    move: (place, _, end) => place.moveTo(from + somewhere(50, 90), end),
  });
}

/** 泣き声。near（0〜1）が上がるほど、こもりが取れて大きくなり、最後は真後ろから聞こえる */
export function cry(ctx: BaseAudioContext, out: AudioNode, near: number, signal: AbortSignal) {
  const wall = ctx.createBiquadFilter();
  wall.type = 'lowpass';
  wall.frequency.value = 650 + 3600 * near ** 2;
  wall.connect(out);
  void playSample(ctx, wall, CRYING, { level: 0.14 + 0.24 * near, angle: near === 1 ? somewhere(150, 178) : somewhere(50, 140), signal });
}
