import { read, write } from './reader-storage';

/**
 * 前に来たときの傷あと。鍵のかかった項目に触れた人が、次にサイトを開くと、その題名の文字が抜け落ちている。
 * 触れるたびに 1 文字ずつ増える（MOST_SCARS まで）。触れていない人には、何も起きない。この端末の中だけに残す。
 */
const SCARS = 'omote-scars';
export const MOST_SCARS = 3;

function load(): Record<string, number> {
  try {
    const saved: unknown = JSON.parse(read(SCARS) || '{}');
    return saved && typeof saved === 'object' ? Object.fromEntries(Object.entries(saved).filter(([, count]) => Number.isInteger(count) && count > 0)) : {};
  } catch {
    return {};
  }
}

/** ページを開いたときにあった傷。触れた瞬間に題名が欠けると、次に開いたときの変化に気づけないので、開いている間は変えない */
let found: Record<string, number> | undefined;
const scars = () => found ??= load();
/** 傷は、1 回開いている間に、項目ごとに 1 つまで */
const touched = new Set<string>();

export function leaveScar(id: string) {
  scars();
  if (touched.has(id)) return;
  touched.add(id);
  const now = load();
  write(SCARS, JSON.stringify({ ...now, [id]: Math.min(MOST_SCARS, (now[id] ?? 0) + 1) }));
}

/** 抜けても、何の題名かが分かる所だけを抜く。先頭と、記号や空白は残す */
const LETTER = /[\p{L}\p{N}]/u;

/** count 文字だけ、抜け落ちた文にする。前後がずれないよう、同じ文字数の空白に替える */
export function chip(text: string, count: number) {
  const letters = [...text];
  const places = letters.flatMap((letter, i) => (i > 0 && LETTER.test(letter) ? [i] : []));
  // 文字が少ない題名では、半分より多くは抜かない。
  const lost = Math.min(count, Math.floor(places.length / 2));
  for (let nth = 0; nth < lost; nth += 1) {
    const at = places.splice(Math.floor(places.length * [0.55, 0.2, 0.8][nth % 3]), 1)[0];
    letters[at] = letters[at].codePointAt(0)! > 0x2e80 ? '　' : ' ';
  }
  return letters.join('');
}

/** 前に触れた項目なら、題名を欠けさせる */
export const scarred = (text: string, id: string) => chip(text, scars()[id] ?? 0);
