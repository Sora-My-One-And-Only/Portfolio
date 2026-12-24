/** 画面の部品が、うしろの場面へ送る合図。値は、部品ごとに決めた番号（何もなければ -1） */
export const CUE = { value: -1 };
export const cue = (value: number) => () => { CUE.value = value; };
