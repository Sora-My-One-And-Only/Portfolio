import type { Locale } from '../../content/interface-copy';
import { playSample } from './samples';
import { somewhere } from './space';

/**
 * 小さな女の子の、短い言葉（public/audio/omote/girl-voice-*.mp3。3 言語とも、ElevenLabs の同じ声 Sumomo）。画面の言語で話す。
 * ready：もういいかい / found：みつけた / behind：うしろにいるよ / look：こっちを見て / stay：行かないで /
 * out：ここから出して / hear：聞こえてる？ / write：わたしが書いてあげる / thanks：ありがとう（welcome.ts だけが使う）
 */
export const LINES = ['ready', 'found', 'behind', 'look', 'stay', 'out', 'hear', 'write'] as const;
export type Line = typeof LINES[number];

export const voiceFile = (line: Line | 'thanks', locale: Locale) => `girl-voice-${line}-${locale}`;

/** 同じ言葉を、次に言うまでの間（ミリ秒）。何度も聞くと怖くなくなるので、多くはページを開いている間に 1 回だけにする */
export const RESTS: Record<Line, number> = {
  ready: 300_000, found: 300_000, behind: Infinity, look: 300_000, stay: Infinity, out: 120_000, hear: 300_000, write: 0,
};

/** 声の大きさと、聞こえてくる向き（左右のどちらかの、正面から何度か）。wall を付けると、その高さから上がこもる（Hz） */
const DELIVERY: Record<Line, { level: number; from: number; to: number; wall?: number }> = {
  ready: { level: 0.34, from: 100, to: 160, wall: 2400 },
  found: { level: 0.42, from: 145, to: 175 },
  behind: { level: 0.4, from: 165, to: 179 },
  look: { level: 0.3, from: 60, to: 110, wall: 3600 },
  stay: { level: 0.32, from: 110, to: 160, wall: 3200 },
  // 箱の中から聞こえる。
  out: { level: 0.5, from: 0, to: 60, wall: 950 },
  hear: { level: 0.32, from: 90, to: 150, wall: 1700 },
  write: { level: 0.38, from: 110, to: 150 },
};

export function speakLine(ctx: BaseAudioContext, out: AudioNode, line: Line, locale: Locale) {
  const { level, from, to, wall } = DELIVERY[line];
  let way = out;
  if (wall) {
    const muffle = ctx.createBiquadFilter();
    muffle.type = 'lowpass';
    muffle.frequency.value = wall;
    muffle.connect(out);
    way = muffle;
  }
  void playSample(ctx, way, voiceFile(line, locale), { level, angle: somewhere(from, to) });
}
