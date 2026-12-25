/** 画面の部品が、うしろの場面へ送る合図。値は、部品ごとに決めた番号（何もなければ -1） */
export const CUE = { value: -1, turns: 0 };
/** turns は合図のたびに増える。動きを減らす設定で景色を止めてある人にも、少しの間だけ描き直して、変わったあとを見せるため（stage.ts） */
export const cue = (value: number) => () => { CUE.value = value; CUE.turns++; };
