import { useEffect, type FC } from 'react';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { PAGE } from '../../content/artbook/pages';
import { IDEA_BOOK_COPY } from '../../content/idea-book';
import type { Locale } from '../../content/interface-copy';
import { PROJECTS_DATA, type ProjectSpec } from '../../content/works';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { loadTitleFonts } from '../../lib/fonts';
import { soundFX } from '../../lib/sound';
import { ArcaneSpread } from './works/ArcaneSpread';
import { DestinySpread } from './works/DestinySpread';
import { SunderplateSpread } from './works/SunderplateSpread';
import { ToolsSpread } from './works/ToolsSpread';

const TOOLS = ['level-builder', 'gs-particle-studio'];
const TOOLS_TITLE: Record<Locale, string> = { ja: '自作ツール', zh: '自己做的工具', en: 'Tools I built' };
const workOf = (id: string) => PROJECTS_DATA.find((p) => p.id === id)!;

/** 作品の章 (`#works`)。作品ごとに、企画書の絵を並べた見開きを、違う版面で組む */
export const WorksSection: FC<{
  locale: Locale;
  onOpenWorksList: () => void;
  onOpenIdeaBook: () => void;
  onOpenSpec: (proj: ProjectSpec, play?: boolean) => void;
}> = ({ locale, onOpenWorksList, onOpenIdeaBook, onOpenSpec }) => {
  const c = EDITORIAL_COPY[locale];
  useEffect(loadTitleFonts, []);
  const spread = (id: string) => ({ project: workOf(id), locale, chapter: c.nav.works, onOpen: () => onOpenSpec(workOf(id)) });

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
      <ArcaneSpread {...spread('arcane-chronicle')} page={PAGE.arcane} />
      <SunderplateSpread {...spread('sunderplate')} page={PAGE.sunderplate} />
      <DestinySpread {...spread('destiny-breaker')} page={PAGE.destiny} />
      <ToolsSpread tools={TOOLS.map(workOf)} locale={locale} chapter={c.nav.works} title={TOOLS_TITLE[locale]} page={PAGE.tools} onOpen={onOpenSpec} />
    </section>
  );
};
