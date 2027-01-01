import { useEffect, type FC } from 'react';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { hasSpread, PAGE, type SpreadWork } from '../../content/artbook/pages';
import { FRONT_WORKS } from '../../content/front-page';
import { IDEA_BOOK_COPY } from '../../content/idea-book';
import type { Locale } from '../../content/interface-copy';
import type { ProjectSpec } from '../../content/works';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { loadTitleFonts } from '../../lib/fonts';
import { soundFX } from '../../lib/sound';
import { ArcaneSpread } from './works/ArcaneSpread';
import { DestinySpread } from './works/DestinySpread';
import { MoreWorks } from './works/MoreWorks';
import { PlainSpread } from './works/PlainSpread';
import { SunderplateSpread } from './works/SunderplateSpread';

const SPREADS: Record<SpreadWork, FC<{ project: ProjectSpec; locale: Locale; page: number; chapter: string; onOpen: () => void }>> = {
  'arcane-chronicle': ArcaneSpread,
  sunderplate: SunderplateSpread,
  'destiny-breaker': DestinySpread,
};
const designed = FRONT_WORKS.flatMap((project) => (hasSpread(project.id) ? [{ project, Page: SPREADS[project.id] }] : []));
const plain = FRONT_WORKS.filter(({ id }) => !hasSpread(id));
const pairs = Array.from({ length: Math.ceil(plain.length / 2) }, (_, i) => plain.slice(i * 2, i * 2 + 2));

/**
 * 作品の章 (`#works`)。選んだ作品（content/front-page.ts）ごとに、企画書の絵を並べた見開きを、違う版面で組む。
 * 残りの作品は、章の終わりの細い 1 枚から、一覧で見てもらう
 */
export const WorksSection: FC<{
  locale: Locale;
  onOpenWorksList: () => void;
  onOpenIdeaBook: () => void;
  onOpenSpec: (proj: ProjectSpec, play?: boolean) => void;
}> = ({ locale, onOpenWorksList, onOpenIdeaBook, onOpenSpec }) => {
  const c = EDITORIAL_COPY[locale];
  useEffect(loadTitleFonts, []);

  return (
    <section id="works" className="bk bk-works">
      <header className="bk-opening">
        <h2>{c.worksTitle}</h2>
        <p>{c.worksLead}</p>
        <div className="bk-opening-links">
          <button type="button" className="bk-btn" onMouseEnter={() => soundFX.playBlip(620)} onClick={onOpenIdeaBook}>
            <Lightbulb aria-hidden="true" />{IDEA_BOOK_COPY[locale].entry}
          </button>
          <button type="button" className="bk-btn" onMouseEnter={() => soundFX.playBlip(580)} onClick={onOpenWorksList}>
            {c.viewAllWorks}<ArrowRight aria-hidden="true" />
          </button>
        </div>
      </header>
      {designed.map(({ project, Page }, i) => <Page key={project.id} project={project} locale={locale} page={PAGE.works + i * 4} chapter={c.nav.works} onOpen={() => onOpenSpec(project)} />)}
      {pairs.map((pair, i) => <PlainSpread key={pair[0].id} works={pair} locale={locale} page={PAGE.plain + i * 2} chapter={c.nav.works} onOpen={onOpenSpec} />)}
      <MoreWorks locale={locale} onOpen={onOpenSpec} onOpenList={onOpenWorksList} />
    </section>
  );
};
