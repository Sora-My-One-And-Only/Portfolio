import type { FC } from 'react';
import { ASTRO_WORLD } from '../../../lib/stage/astro/world';
import '../../../styles/world-astro.css';
import '../../../styles/world-astro-sections.css';
import '../../../styles/world-astro-works.css';
import '../../../styles/world-astro-pages.css';
import '../../../styles/world-astro-phone.css';
import type { WorldSiteProps } from '../sites';
import { WorldShell } from '../WorldShell';
import { AstroAbout } from './AstroAbout';
import { AstroAnalysis } from './AstroAnalysis';
import { AstroContact } from './AstroContact';
import { AstroCover } from './AstroCover';
import { AstroEnding } from './AstroEnding';
import { AstroHeader } from './AstroHeader';
import { AstroTurns, BALLOON_CUT } from './AstroTurns';
import { AstroWorks } from './AstroWorks';

/** 専用ページを開いている間、画面の隅で見せる章 */
const ASIDE = { 'works-list': 2, 'spec-detail': 2, 'idea-book': 2, 'profile-detail': 1, 'interest-detail': 1, 'analysis-detail': 3, main: 0 } as const;

/**
 * ASTRO BOT の世界。どの章も、カプセルの玩具の星球が 1 つと、その上に立つ主役が 1 つ。章が替わると、舞台が裏返って、次の主役が出てくる。
 * 表紙は題名の字、プロフィールはカプセル自販機、作品は携帯ゲーム機、記事は大きなロボットの顔、連絡先はポスト、お礼は小さな船。どの主役にも、迷子が 1 体かくれている
 */
const AstroSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  return (
    <WorldShell {...props} id="astro" spec={ASTRO_WORLD} still={ASIDE[nav.page.kind]} cut={BALLOON_CUT}
      header={<><AstroHeader {...props} /><AstroTurns page={nav.page} />{!main && <i className="as-aside" data-seat="aside" aria-hidden="true" />}</>}>
      <AstroCover locale={locale} />
      <AstroAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <AstroWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <AstroAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <AstroContact locale={locale} />
      <AstroEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};

export default AstroSite;
