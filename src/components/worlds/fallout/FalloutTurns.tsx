import { useLayoutEffect, useRef, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { FALLOUT_WORDS } from '../../../content/world-words/fallout';
import { SHUT_MS, tuner } from '../../../lib/fallout/cover';
import type { Page } from '../../../lib/navigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、画面が流れきるまで、そのまま待つ */
export const TUNE_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
const FACES: Record<Locale, string> = { ja: "'League Gothic', 'Noto Sans JP'", zh: "'League Gothic', 'Noto Sans SC'", en: "'League Gothic'" };
/** ページが替わるたびに、テレビの画面が縦に流れて、待ち受けの絵をはさみ、次のページが映る */
export const FalloutTurns: FC<{ page: Page; locale: Locale }> = ({ page, locale }) => {
  const before = useRef(page), words = useRef(locale);
  words.current = locale;
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    const text = FALLOUT_WORDS[words.current].wait;
    tuner.shut(words.current === 'en' ? text.toUpperCase() : text, FACES[words.current]);
    const timer = window.setTimeout(tuner.open, SHUT_MS + 300);
    return () => { clearTimeout(timer); tuner.drop(); };
  }, [page]);
  return null;
};
