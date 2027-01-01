import { useLayoutEffect, useRef, type FC } from 'react';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { IDEA_BOOK_COPY } from '../../../content/idea-book';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { ALL_WORKS_COPY } from '../../../content/works/copy';
import { SHUT_MS, shutter } from '../../../lib/control/cover';
import type { Page } from '../../../lib/navigation';
import type { PageCut } from '../../layout/SubPageTransition';

/** 去るページは、石の戸が閉まるまで、向こう側でそのまま待つ */
export const BLOCK_CUT: PageCut = {
  from: { opacity: 1 },
  rest: () => ({ opacity: 1, transition: { duration: 0 } }),
  gone: () => ({ opacity: 0.999, transition: { duration: (SHUT_MS + 40) / 1000 } }),
};
/** 戸に塗る、行き先の名前 */
function nameOf(page: Page, locale: Locale) {
  if (page.kind === 'main') return 'SORA STUDIO'; if (page.kind === 'works-list') return ALL_WORKS_COPY[locale].title; if (page.kind === 'spec-detail') return page.project.title[locale].split(/｜|: /)[0];
  if (page.kind === 'idea-book') return IDEA_BOOK_COPY[locale].title; return page.kind === 'analysis-detail' ? ANALYSIS_COPY[locale].title : EDITORIAL_COPY[locale].aboutTitle;
}
/** ページが替わるたびに、左右から石の戸を閉める。戸には、行き先の名前が白く塗ってあり、閉まりきったときに、1 つの言葉になる */
export const ControlTurns: FC<{ page: Page; locale: Locale }> = ({ page, locale }) => {
  const before = useRef(page), words = useRef(locale);
  words.current = locale;
  useLayoutEffect(() => {
    const old = before.current;
    before.current = page;
    // 同じ種類のページの中の移動（ほかのタブなど）では、入れ替えだけにする
    if (old === page || (old.kind === page.kind && old.kind !== 'analysis-detail')) return;
    const name = nameOf(page, words.current);
    shutter.shut(words.current === 'en' ? name.toUpperCase() : name, { ja: "'Outfit', 'Noto Sans JP'", zh: "'Outfit', 'Noto Sans SC'", en: "'Outfit'" }[words.current]);
    const timer = window.setTimeout(shutter.open, SHUT_MS + 280);
    return () => { clearTimeout(timer); shutter.drop(); };
  }, [page]);
  return null;
};
