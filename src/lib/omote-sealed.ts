import { FRONT_WORKS } from '../content/front-page';
import { GAME_ANALYSES, type GameAnalysis } from '../content/game-analysis';
import type { Locale } from '../content/interface-copy';
import { PROJECTS_DATA } from '../content/works';
import { redact } from './redact';

/**
 * 表版で何を見せて、何に鍵をかけるか。
 * 応募先に見てもらう内容（経歴・設計の考え・スキル・企画書のある作品・先頭の記事）は読めるままにし、
 * それ以外は、何があるかだけを見せて開けないようにする。
 */

/** トップに選んだ作品のうち、企画書のあるものは、題名も含めてすべて公開する */
export const OPEN_WORKS = FRONT_WORKS.filter(work => work.proposalPdf);

/** 鍵のかかった作品の数。カードは 3 枚と 2 枚の 2 段で、ちょうど 1 画面に収まるので、作品が増えても、これより増やさない */
const SEALED = 2;

/** 題名の後ろを塗る */
const sealTail = (title: string) => [...title].map((letter, i) => (i < Math.ceil([...title].length / 3) ? letter : '█')).join('');
/** 残りの作品は鍵をかけ、題名の後ろも塗る。blocks は塗るマスの数 */
export const SEALED_WORKS = PROJECTS_DATA
  .filter(work => !OPEN_WORKS.includes(work))
  .slice(0, SEALED)
  .map((work, idx) => ({ work, number: OPEN_WORKS.length + idx + 1 }))
  .map(({ work, number }) => {
    const title = work.title.en;
    const head = title.slice(0, Math.ceil(title.length / 3));
    return {
      work, number, head, blocks: title.length - head.length,
      masked: { ja: sealTail(work.title.ja), zh: sealTail(work.title.zh), en: sealTail(work.title.en) } satisfies Record<Locale, string>,
    };
  });

/** ゲーム分析は先頭の記事だけを全文公開する。謎解きの R は、残りの記事のほうに隠れている */
export const OPEN_ARTICLES = 3;
/** 表版に並べる記事の数 */
export const LISTED_ARTICLES = 6;

/** 鍵のかかった記事。何の記事かは、題名の残った文字からうかがえるだけにする。中身は渡さない */
function sealArticle(article: GameAnalysis, seed: number): GameAnalysis {
  const mask = (text: Record<Locale, string>, salt: number): Record<Locale, string> => ({
    ja: redact(text.ja, 0.5, seed + salt), zh: redact(text.zh, 0.5, seed + salt), en: redact(text.en, 0.5, seed + salt),
  });
  return { ...article, title: mask(article.title, 1), game: mask(article.game, 2), blocks: [] };
}

export const listedArticle = (index: number) =>
  (index < OPEN_ARTICLES ? GAME_ANALYSES[index] : sealArticle(GAME_ANALYSES[index], index));
