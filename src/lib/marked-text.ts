/** 台詞の中で、色を変えて目立たせる範囲（何文字目から何文字目の手前まで） */
export type Mark = readonly [from: number, to: number];

/** 【】で囲んだ所を手がかりとして抜き出し、囲みを取った台詞と、その範囲を返す */
export function readMarks(line: string) {
  const letters: string[] = [];
  const marks: Mark[] = [];
  let from = 0;
  for (const letter of line) {
    if (letter === '【') from = letters.length;
    else if (letter === '】') marks.push([from, letters.length]);
    else letters.push(letter);
  }
  return { say: letters.join(''), marks };
}
