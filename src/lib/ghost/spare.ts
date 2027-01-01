// まだ画面に入っていない絵や題字を、開いた瞬間にまとめて描くと、入るときや戻るときの絵が止まる。落ち着いてから、1 枚ずつ下ごしらえする
const waiting: (() => void)[] = [];
let timer = 0;
const next = () => { waiting.shift()?.(); timer = waiting.length ? window.setTimeout(next, 90) : 0; };

/** 手が空いてから描く。画面から消えたら、返した関数で順番から外す */
export function spare(work: () => void) {
  waiting.push(work);
  timer ||= window.setTimeout(next, 900);
  return () => { const at = waiting.indexOf(work); if (at >= 0) waiting.splice(at, 1); };
}
