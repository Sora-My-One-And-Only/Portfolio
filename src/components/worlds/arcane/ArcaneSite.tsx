import { useRef, type FC, type RefObject } from 'react';
import type { SectionScroll } from '../../../hooks/useSectionScroll';
import type { Page, ScrollTarget } from '../../../lib/navigation';
import { ARCANE_PAPER } from '../../../lib/scene/arcane-paper';
import { WIDE } from '../../../lib/scene/arcane-sheet';
import { ARCANE_CUT } from '../../../lib/scene/arcane-sweep';
import { sectionTop } from '../../../lib/section-top';
import { cancelActiveSmoothScroll } from '../../../lib/smooth-scroll';
import '../../../styles/world-arcane.css';
import '../../../styles/world-arcane-sections.css';
import '../../../styles/world-arcane-flow.css';
import '../../../styles/world-arcane-pages.css';
import '../../../styles/world-arcane-profile.css';
import '../../../styles/world-arcane-eggs.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { ArcaneAbout } from './ArcaneAbout';
import { ArcaneAnalysis } from './ArcaneAnalysis';
import { ArcaneContact } from './ArcaneContact';
import { ArcaneCover } from './ArcaneCover';
import { ArcaneEnding } from './ArcaneEnding';
import { ArcaneHeader } from './ArcaneHeader';
import { ArcaneWorks } from './ArcaneWorks';
import { useSheet } from './useSheet';

/** 専用ページを開いている間、うしろに見せる場所（章の番号） */
const ASIDE: Partial<Record<Page['kind'], number>> = { 'profile-detail': 1, 'interest-detail': 1, 'works-list': 2, 'spec-detail': 2, 'idea-book': 2 };

/**
 * ARCANE CHRONICLE の世界。呪文を一節ずつ書き足していくゲームなので、ページぜんたいを、1 枚の紙に手で書いた、1 つの魔法陣にした：
 * 読み進めるたびに紙を 90 度回し、火・水・雷・風の区画を順に書く。書き終えて遠ざかると、陣が 1 つにつながって、呪文が放たれる
 */
const ArcaneSite: FC<WorldSiteProps> = props => {
  const { nav, onLeave } = props, { locale } = nav, page = useRef<HTMLDivElement>(null), scroll = straight(props.scroll, nav.page.kind === 'main');
  useFocusedChapter();
  return (
    <div ref={page} className="ac-page">
      <WorldShell {...props} id="arcane" spec={ARCANE_PAPER} still={ASIDE[nav.page.kind] ?? 3} cut={ARCANE_CUT} header={<ArcaneHeader {...props} scroll={scroll} />}>
        <Turning root={page} />
        <ArcaneCover locale={locale} onGo={scroll.scrollToSection} />
        <ArcaneAbout locale={locale} onOpenProfile={nav.openProfilePage} />
        <ArcaneWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
        <ArcaneAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
        <ArcaneContact locale={locale} />
        <ArcaneEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
      </WorldShell>
    </div>
  );
};
/** 目次や「先頭へ」で、離れた章へ行くとき。スクロールはいちどに済ませ、紙のほうを、近いほうへ回す（lib/scene/arcane-sheet.ts の leap） */
function straight(scroll: SectionScroll, isMain: boolean): SectionScroll {
  if (!isMain || !WIDE.matches) return scroll;
  const land = (id: ScrollTarget) => { cancelActiveSmoothScroll(); scrollTo({ top: sectionTop(id) ?? 0, behavior: 'instant' }); };
  return {
    ...scroll,
    scrollToSection: id => { scroll.scrollToSection(id); land(id); },
    handleLogoClick: () => { scroll.handleLogoClick(); land('top'); },
    returnToTop: () => { scroll.returnToTop(); land('top'); },
  };
}
/** 章と一緒に現れて、章がある間だけ、紙に合わせて動かす */
const Turning: FC<{ root: RefObject<HTMLElement | null> }> = ({ root }) => { useSheet(root); return null; };
export default ArcaneSite;
