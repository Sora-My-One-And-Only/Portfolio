import { useEffect, useRef, type FC } from 'react';
import shipSmall from '../../../assets/textures/sky/ship-s.webp';
import type { Runner } from '../../../lib/scene/runner';
import { VOYAGE } from '../../../lib/voyage/voyage';
import '../../../styles/world-sky.css';
import '../../../styles/world-sky-sections.css';
import '../../../styles/world-sky-voyage.css';
import type { WorldSiteProps } from '../sites';
import { WorldHeader } from '../WorldHeader';
import { WorldShell } from '../WorldShell';
import { SKY_CUT } from './cut';
import { SkyAbout } from './SkyAbout';
import { SkyAnalysis } from './SkyAnalysis';
import { SkyContact } from './SkyContact';
import { SkyCover } from './SkyCover';
import { SkyEscape, SkyParade } from './SkyDoodle';
import { SkyEnding } from './SkyEnding';
import { SkyVoyage } from './SkyVoyage';
import { SkyWorks } from './SkyWorks';

/**
 * GRANBLUE FANTASY: Relink の世界。騎空艇で島から島へ、右へ右へと渡っていく。読み進めると、朝から夕暮れになる。
 * 章の一覧は、下の端の航路（小さな船が進む）。プロフィールは騎空団の 4 枚の旗、作品は帆に掲げた絵と依頼書、
 * 記事は空図の上の 12 の島、連絡先は手紙、お礼は夕日へ帰っていく船。
 */
const SkySite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props;
  const { locale, page } = nav;
  const runner = useRef<Runner | null>(null);
  const first = useRef(true);
  // ページが入れ替わるたびに、うしろの雲も一気に流す
  useEffect(() => {
    if (!first.current) runner.current?.pulse();
    first.current = false;
  }, [page]);
  const header = (
    <WorldHeader {...props} className="sk-header" glyph={() => <span className="sk-star" />}>
      <img className="sk-little-ship" src={shipSmall} alt="" />
    </WorldHeader>
  );
  return (
    <WorldShell {...props} id="sky" spec={VOYAGE} still={1.5} runner={runner} cut={SKY_CUT} header={header} flows>
      <SkyVoyage>
        <SkyCover locale={locale} />
        <SkyAbout locale={locale} onOpenProfile={nav.openProfilePage} />
        <SkyWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
        <SkyAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
        <SkyContact locale={locale} />
        <SkyEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
      </SkyVoyage>
      <SkyEscape />
      <SkyParade />
    </WorldShell>
  );
};

export default SkySite;
