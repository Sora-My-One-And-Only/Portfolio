import type { FC } from 'react';
import { KRATOS_WALL } from '../../../lib/scene/kratos-wall';
import '../../../styles/world-kratos.css';
import '../../../styles/world-kratos-sections.css';
import type { WorldSiteProps } from '../sites';
import { WorldShell } from '../WorldShell';
import { Compass } from './Compass';
import { KratosAbout } from './KratosAbout';
import { KratosAnalysis } from './KratosAnalysis';
import { KratosContact } from './KratosContact';
import { KratosCover } from './KratosCover';
import { useBarePlanks } from './KratosEggs';
import { KratosEnding } from './KratosEnding';
import { KratosWorks } from './KratosWorks';
import { KRATOS_CUT, ShrineDoors } from './ShrineDoors';

/**
 * God of War の世界。父が子に聞かせる旅の話を、社の板壁に彫りつけてある。ページぜんたいが 1 枚の壁で、マウスが、手にしたたいまつになる。
 * 世界を取り巻く大蛇の胴が、表紙の頭から、お礼の章のしっぽまで、章の境目を渡りながら続く。章の一覧は、上端の羅針盤。
 */
const KratosSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props;
  const { locale } = nav;
  useBarePlanks();
  return (
    <WorldShell {...props} id="kratos" spec={KRATOS_WALL} still={1.5} cut={KRATOS_CUT} header={<><Compass {...props} /><i className="kr-gauge" aria-hidden="true" /><ShrineDoors page={nav.page} /></>}>
      <KratosCover locale={locale} />
      <KratosAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <KratosWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <KratosAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <KratosContact locale={locale} />
      <KratosEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};

export default KratosSite;
