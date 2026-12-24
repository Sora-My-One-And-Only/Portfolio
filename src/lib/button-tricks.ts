/** 最後の問いを断るたびに、答えのボタンに起きるいたずら。1 段ずつ順に進み、終わると、また押せるようになる */
export interface Move {
  /** この段の長さ（ミリ秒） */
  ms: number;
  /** 断るほうのボタンに鍵がかかる */
  locked?: boolean;
  /** 消えているボタン。refusal は断るほうだけ、both は両方 */
  gone?: 'refusal' | 'both';
  /** この段の始めに、隣のボタンと場所を入れ替える */
  swap?: boolean;
}

/** 断った回数ごとのいたずら（数は content/omote/plea.ts の PLEA_LIMIT と同じ）。だんだん手が込んでいく */
export const TRICKS: readonly (readonly Move[])[] = [
  [{ ms: 1000, locked: true }],
  [{ ms: 700, locked: true }, { ms: 600, swap: true }],
  [{ ms: 600, locked: true }, { ms: 500, gone: 'refusal' }, { ms: 900, gone: 'refusal', swap: true }],
  [{ ms: 500, locked: true }, { ms: 480, swap: true }, { ms: 480, swap: true }, { ms: 600, swap: true }],
  [{ ms: 500, locked: true }, { ms: 500, gone: 'both' }, { ms: 800, gone: 'both', swap: true }],
  [{ ms: 1000, locked: true }, { ms: 500, gone: 'refusal' }, { ms: 1900, gone: 'refusal', swap: true }],
];

/** いたずらが終わってから、押せるようになるまでの間（ミリ秒）。動き終わったボタンを見て、選び直せるようにする */
export const SETTLE_MS = 400;
/** 前に押してからこれより早く押したものは、連打とみなす（ミリ秒） */
export const CALM_MS = 450;

/**
 * 押したことを、答えとして受け取ってよいか。pressed は押した時刻、before はその前に押した時刻、openAt は押せるようになる時刻。
 * 断るほう（refusal）は、連打している人が次のいたずらへ進めるように、押せるようになっていれば受け取る。
 * まだ一度も断っていない間（calm）は、いたずらが起きていないので、どんなに早く押しても受け取る。
 * もう片方は、入れ替わってきた所をうっかり押しただけかもしれないので、連打の途中では受け取らない。
 */
export const isAnswer = (refusal: boolean, pressed: number, before: number, openAt: number, calm = false) =>
  calm || pressed >= openAt && (refusal || pressed - before >= CALM_MS);
