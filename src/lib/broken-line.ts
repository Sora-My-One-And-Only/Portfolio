/**
 * うさぎの台詞の、こわれ方。content/omote/ の台詞の中に、次の印で書く。
 *   言いかけ=>本文            言いかけを書いてから消し、本文に書き直す
 *   [いつもの言葉|本音]       書き終えたあと、一瞬だけ本音に化けて、すぐ戻る
 *   █                         書いたそばから塗りつぶされる
 * 読み上げには、いつもの言葉だけを渡す。
 */
export interface Slip { from: number; to: number; other: string }
export interface BrokenLine { say: string; draft?: string; slips: Slip[] }

/** 塗る言葉の候補。漢字・カタカナの 2 文字と、長めの英単語 */
const WORDS = /[\p{Script=Han}\p{Script=Katakana}]{2}|[A-Za-z]{4,}/gu;
/** これより短い台詞は、塗ると何の話か分からなくなる */
const LONG_ENOUGH = 8;
/** いちばん多くこわれたときの段階 */
export const MOST_WEAR = 3;

/** どれだけ積み重なったか（lib/dread.ts）と、いまの場面から、台詞のこわれ具合（0〜3）を決める */
export const wearOf = (dread: number, searching: boolean, dark: boolean) =>
  Math.min(MOST_WEAR, Math.floor(dread * 3) + Number(searching) + Number(dark));

/** 同じ台詞は、いつも同じ所がこわれるようにする（描き直すたびに変わると、読めなくなる） */
const seedOf = (text: string) => [...text].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)!) % 9973, 7);

/** こわれ具合が上がるほど、塗られる台詞が増える。1 つの台詞で塗るのは、多くても 2 か所 */
function wearDown(text: string, wear: number) {
  const seed = seedOf(text);
  if (seed % MOST_WEAR >= wear || [...text].length < LONG_ENOUGH) return text;
  const words = [...text.matchAll(WORDS)];
  if (words.length < 2) return text;
  const first = seed % words.length;
  const lost = new Set(wear === MOST_WEAR && words.length > 5 ? [first, (first + 3) % words.length] : [first]);
  let nth = -1;
  return text.replace(WORDS, (word) => {
    nth += 1;
    return lost.has(nth) ? '█'.repeat(Math.min(3, Math.ceil(word.length / (/^[A-Z]/i.test(word) ? 2 : 1)))) : word;
  });
}

export function readBroken(line: string, wear = 0): BrokenLine {
  const cut = line.indexOf('=>');
  const letters: string[] = [];
  const slips: Slip[] = [];
  for (const part of line.slice(cut < 0 ? 0 : cut + 2).split(/(\[[^[\]|]+\|[^[\]|]+\])/)) {
    const [, usual, other] = /^\[([^|]+)\|([^|]+)\]$/.exec(part) ?? [];
    const from = letters.length;
    letters.push(...(usual ?? wearDown(part, wear)));
    if (usual) slips.push({ from, to: letters.length, other });
  }
  return { say: letters.join(''), draft: cut < 0 ? undefined : line.slice(0, cut), slips };
}
