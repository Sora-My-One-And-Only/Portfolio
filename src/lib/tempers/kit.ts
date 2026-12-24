/** 項目の左上を (0, 0) とした場所（px） */
export interface Spot { x: number; y: number }

/** 性子（index.ts）が、外の世界に頼むこと */
export interface Kit {
  item: HTMLElement;
  /** いまのマウスの場所。画面の外にいるときと、指で触る端末では null */
  pointer: () => Spot | null;
  /** ほかの項目。shut は鍵のかかったものだけ */
  others: (shut: boolean) => HTMLElement[];
  /** 漢字の「正」で数える言語か */
  kanji: boolean;
  thump: (force: number, from?: HTMLElement) => void;
  scratch: (ms: number, force: number) => void;
  crackle: (force: number) => void;
  flip: () => void;
  /** 最後まで行った */
  done: () => void;
}

/** 訪問者のしたことへの反応。どれも、項目の上に重ねるだけで、中身には触れない */
export interface Temper {
  /** はじめて触れた。すぐには何も起こさない */
  touch: (at: Spot) => void;
  /** 2 回目から */
  press: (at: Spot) => void;
  /** マウスが動いた。項目の外でも、近くなら届く */
  move?: (at: Spot) => void;
  /** 見えている間にスクロールした（1 コマの px） */
  scroll?: (by: number) => void;
  /** 目を離した（画面の外へ出た・2 階層目へ入った・別のタブへ行った）。戻ってくる前に、変わっておく */
  unseen?: () => void;
  /** 見ていない間にうつった。音も動きもなく、変わったあとの姿だけにする */
  rest: () => void;
  /** 言語や明るさが変わって、項目の中身が書き直された */
  refresh?: () => void;
  remove: () => void;
}

export function createClock() {
  const timers = new Set<number>();
  return {
    later(ms: number, act: () => void) {
      const timer = window.setTimeout(() => { timers.delete(timer); act(); }, ms);
      timers.add(timer);
      return () => { window.clearTimeout(timer); timers.delete(timer); };
    },
    stop() { timers.forEach(timer => window.clearTimeout(timer)); timers.clear(); },
  };
}

/** 中の要素の、項目から見た場所と大きさ */
export function boxOf(item: HTMLElement, inner: Element | null) {
  const [outer, box] = [item.getBoundingClientRect(), (inner ?? item).getBoundingClientRect()];
  return { x: box.left - outer.left, y: box.top - outer.top, width: box.width, height: box.height };
}
/** 題名の、文字がある所だけ */
export function titleBox(item: HTMLElement) {
  const title = item.querySelector('h3');
  if (!title) return boxOf(item, null);
  const range = document.createRange();
  range.selectNodeContents(title);
  const [outer, box] = [item.getBoundingClientRect(), range.getBoundingClientRect()];
  return { x: box.left - outer.left, y: box.top - outer.top, width: box.width, height: box.height };
}
