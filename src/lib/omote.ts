import { read, write } from './reader-storage';
import { currentEntry, entryAddress, previewEntry } from './preview-entry';

/**
 * 表版（うさぎだけが残った古いサイト）の決まりごと。
 * 表紙のうさぎの目、自己紹介の 2 階層目（明かりが割れたあと）、2 つの章に「文字の異常」が隠れていて、この順に読むとうさぎの名前になる。
 */
export const SIGNS = [
  { place: 'cover', letter: 'S' },
  { place: 'about', letter: 'O' },
  { place: 'analysis', letter: 'R' },
  { place: 'contact', letter: 'A' },
] as const;

/** 表版の章。上から並んでいる順 */
export const CHAPTERS = ['about', 'works', 'analysis', 'contact'] as const;
export type ChapterId = typeof CHAPTERS[number];

export const PASSWORD_LENGTH = SIGNS.length;
const PASSWORD: string = SIGNS.map(sign => sign.letter).join('');
// 日本語入力のまま打つと「そら」になるので、かなも同じうさぎの名前として受け付ける。
const KANA = ['そら', 'ソラ'];

export function isRabbitName(input: string) {
  const text = input.normalize('NFKC').trim();
  return text.toUpperCase() === PASSWORD || KANA.includes(text);
}

/** 動きを減らす設定の人には、故障や打ち込みの動きを見せない */
export const isCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 指で触る端末か。タブの題名が見えず、マウスも無い */
export const isTouchOnly = () => !window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** 表紙がまだ見えているか。表紙では、うさぎの台詞を打つ音のほかに、勝手に鳴る音を出さない */
export const atCover = () => window.scrollY < window.innerHeight * 0.7;

/** 表版での、伏せられた名前 */
export const LOST_NAME = '████';
/** 里版の文章を表版に出すとき、答えの名前だけを塗りつぶす */
export const hideName = (text: string) => text.replace(/sora/gi, LOST_NAME);

const UNSEALED = 'unsealed';
const SEARCHING = 'omote-searching';

export const readUnsealed = () => previewEntry ? currentEntry() === 'ura' : read(UNSEALED) === '1';
export function saveUnsealed(open: boolean) {
  if (!previewEntry) return write(UNSEALED, open ? '1' : '');
  history.replaceState(history.state, '', entryAddress(location.href, open));
  return true;
}

// 名前を探していることは、タブを閉じるまでだけ覚える（次の訪問では最初から探せるように）。
export const readSearching = () => read(SEARCHING, true) === '1';
export const saveSearching = (on: boolean) => {
  write(SEARCHING, on ? '1' : '', true);
  write(MISSED, '', true);
};
/** 名前を一度でも呼び間違えたか。間違えた人には、手がかりを増やす */
const MISSED = 'omote-missed';
export const readMissed = () => read(MISSED, true) === '1';
export const saveMissed = () => write(MISSED, '1', true);

const WARNED = 'omote-warned';
// 注意書きは、サイトを開くたびに 1 回だけ見せる（読み込み直しや、里版から戻ったときには出さない）。
export const readWarned = () => read(WARNED, true) === '1';
export const saveWarned = () => write(WARNED, '1', true);

const VISITS = 'omote-visits';
const VISITING = 'omote-visiting';
/** 何回目の訪問か。同じタブで読み込み直しただけなら数えない（この端末の中だけに保存し、どこにも送らない） */
export const currentVisit = () => (Number(read(VISITS)) || 0) + (read(VISITING, true) ? 0 : 1);
export const saveVisit = (count: number) => {
  write(VISITS, String(count));
  write(VISITING, '1', true);
};

let reloads: number | undefined;
/** 同じタブで、表版を読み込み直した回数（はじめて開いたときは 0） */
export function currentReloads() {
  if (reloads === undefined) {
    reloads = Number(read(RELOADS, true)) || 0;
    write(RELOADS, String(reloads + 1), true);
  }
  return reloads;
}
const RELOADS = 'omote-loads';

/** どこまで見たか。章の順のあとに、最後の問いを見た・答えた、と続く */
export const CHECKPOINTS = [...CHAPTERS, 'ending', 'answered'] as const;
export type Checkpoint = typeof CHECKPOINTS[number];
/** ページを開いているあいだだけ覚えておく所。順番のない「尋ね人」も入る */
export type SeenPoint = Checkpoint | 'poster';
const MARK = 'omote-mark';
/** これまででいちばん先まで見た所。次に来たときの話に使う */
export const readMark = (): Checkpoint | '' => CHECKPOINTS.find(point => point === read(MARK)) ?? '';
export const saveMark = (point: Checkpoint) => {
  const before = readMark();
  if (!before || CHECKPOINTS.indexOf(point) > CHECKPOINTS.indexOf(before)) write(MARK, point);
};
export const clearMark = () => write(MARK, '');

/** うさぎの問いかけへの答え。次に来たときの話に使う */
export const ANSWERS = ['work', 'lost', 'who'] as const;
export type VisitorAnswer = typeof ANSWERS[number];
const ANSWER = 'omote-answer';
export const readAnswer = () => ANSWERS.find(answer => answer === read(ANSWER)) ?? '';
export const saveAnswer = (answer: VisitorAnswer | '') => write(ANSWER, answer);
