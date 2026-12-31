import { useEffect, useRef, useState } from 'react';
import type { GameAnalysis } from '../content/game-analysis';
import { assetUrl } from '../lib/asset-url';

/** 目次の上を通りすぎただけでは、絵を替えない（ms） */
const REST = 110;

/**
 * 記事の目次で、いま指している 1 本。
 * 絵が届いてから替えるので、途中で白くならない。before は、替わる前に出ていた 1 本（新しい絵の下に、しばらく残す）
 */
export function usePointedArticle(articles: GameAnalysis[]) {
  const [shown, setShown] = useState<{ now: GameAnalysis; before: GameAnalysis | null }>({ now: articles[0], before: null });
  const wait = useRef(0);
  const wanted = useRef(articles[0].id);
  useEffect(() => () => window.clearTimeout(wait.current), []);

  const point = (article: GameAnalysis) => {
    window.clearTimeout(wait.current);
    wanted.current = article.id;
    if (article.id === shown.now.id) return;
    wait.current = window.setTimeout(() => {
      const picture = Object.assign(new Image(), { src: assetUrl(article.cover) });
      const turn = () => { if (wanted.current === article.id) setShown(({ now }) => (now.id === article.id ? { now, before: null } : { now: article, before: now })); };
      picture.decode().then(turn, turn);
    }, REST);
  };
  return { ...shown, point };
}
