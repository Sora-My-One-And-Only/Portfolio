/**
 * 表紙のうさぎが、1 回だけいなくなる。何度目かに戻ると、うさぎも会話の枠もなく、音もしない。
 * もう一度下へ行って戻ると、何もなかったように、いつもの所で話の続きをする。
 */
export interface Vacancy {
  /** waiting：まだ / due：次に戻るといない / met：いない表紙を見ている / over：もう済んだ */
  state: 'waiting' | 'due' | 'met' | 'over';
  /** 何回目に戻ったときにいないか。1 回目は、いるのが当たり前だと思わせておく */
  after: number;
  /** 決めたときに、名前を探していたか */
  searching: boolean;
}

export const newVacancy = (): Vacancy => ({ state: 'waiting', after: 2 + Math.floor(Math.random() * 2), searching: false });

/** 表紙を通り過ぎた。次に戻ったときにいるかどうかは、表紙が見えていないうちに決める */
export function leaveCover(now: Vacancy, returned: number, searching: boolean): Vacancy {
  if (now.state === 'over') return now;
  if (now.state === 'met') return { ...now, state: 'over' };
  return { ...now, searching, state: returned + 1 >= now.after ? 'due' : 'waiting' };
}

/** いま、表紙にうさぎがいないか。名前を探し始めて手がかりを聞きに戻るときと、溶けたあとは、かならずいる */
export const isVacant = (now: Vacancy, searching: boolean, melted: boolean) =>
  (now.state === 'due' || now.state === 'met') && now.searching === searching && !melted;
