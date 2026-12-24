import type { Locale } from '../../content/interface-copy';
import { voiceFile } from './girl-voice';
import { loadSample, playSample } from './samples';

/** お礼と「みつけた」の間の笑い声。ボタンの笑い声と違い、いつも同じものにする（長さが決まっていないと、間が崩れる） */
const LAUGH = 'ghost-girl-01';
/** 打ち込んだ指が離れてから話し出すまでと、笑い出すまで・「みつけた」までの間（秒） */
const GAPS = [0.35, 0.45, 0.7] as const;

export const welcomeFiles = (locale: Locale) => [voiceFile('thanks', locale), LAUGH, voiceFile('found', locale)];

/** それぞれの音が始まる時刻（秒）。前の音が消えてから、次を鳴らす */
export function welcomeTimes(lengths: readonly number[]) {
  let at = 0;
  return lengths.map((length, i) => {
    const start = at + GAPS[i];
    at = start + length;
    return start;
  });
}

/**
 * 名前を教えてもらったとき：お礼を言う → 笑いながら後ろへ回る → 「みつけた」。
 * はじめは、すぐ前でふつうにお礼を言うだけにする。どれか 1 つでも読み込めなければ、何も鳴らさない（笑い声だけだと、意味が通らない）。
 */
export async function welcome(ctx: BaseAudioContext, out: AudioNode, locale: Locale) {
  try {
    const files = welcomeFiles(locale);
    const sounds = await Promise.all(files.map(file => loadSample(ctx, file)));
    const [thanks, laugh, found] = welcomeTimes(sounds.map(sound => sound.duration));
    const side = Math.random() < 0.5 ? -1 : 1;
    void playSample(ctx, out, files[0], { level: 0.4, angle: 25 * side, after: thanks });
    void playSample(ctx, out, files[1], {
      level: 0.34, angle: 70 * side, after: laugh,
      move: (place, start, end) => {
        // 笑い出すまでは、その場で待つ。
        place.moveTo(70 * side, start);
        place.moveTo(155 * side, end);
      },
    });
    void playSample(ctx, out, files[2], { level: 0.42, angle: 168 * side, after: found });
  } catch {
    // 音が出せない環境でも、会話は続ける。
  }
}
