import { isTouchOnly } from './omote';

/** うさぎのほうから話しかける間合い（ミリ秒） */
interface VoicePace {
  /** 話し終えてから、次に向こうから話しかけるまで、必ず空ける時間。訪問者がはっきりしたことへの返事は待たない */
  gap: number;
  /** 章に着いてから、話しかけるまで */
  dwell: number;
  /** 手が止まってから、声をかけるまで */
  idle: number;
  /** 手元のこと（時計や電池など）を話し始めるまでと、その次まで */
  first: [number, number];
  next: [number, number];
}

const DESK: VoicePace = { gap: 0, dwell: 700, idle: 40_000, first: [35_000, 55_000], next: [75_000, 130_000] };
/** スマホでは、枠が画面を大きくふさぎ、指で送るだけで章を次々に通るので、ずっと間を空ける */
const HAND: VoicePace = { gap: 50_000, dwell: 2_000, idle: 90_000, first: [70_000, 110_000], next: [180_000, 300_000] };

export const voicePace = (touch = isTouchOnly()) => (touch ? HAND : DESK);
