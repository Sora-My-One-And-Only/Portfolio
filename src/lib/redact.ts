/** 1 度に塗りつぶす単位：英数字は 1 語、そのほかは 2〜3 文字ずつ。句読点と空白は残して、文の形が分かるようにする */
const CHUNK = /[A-Za-z0-9'’]+|[^\sA-Za-z0-9、。，．,.!?？！：:；「」『』《》“”（）()…・\-–—]{1,3}|[\s\S]/g;
const WORD = /[^\s、。，．,.!?？！：:；「」『』《》“”（）()…・\-–—]/;

/**
 * 文のところどころを黒塗りにする。ratio は塗る割合（0〜1）。
 * 表示のたびに変わらないよう、場所は文字と seed だけで決める。元の文字は画面の外にも残さない。
 */
export function redact(text: string, ratio: number, seed = 0) {
  let state = seed * 7919 + text.length * 31 + 17;
  return (text.match(CHUNK) ?? []).map((chunk) => {
    if (!WORD.test(chunk)) return chunk;
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648 < ratio ? '█'.repeat([...chunk].length) : chunk;
  }).join('');
}
