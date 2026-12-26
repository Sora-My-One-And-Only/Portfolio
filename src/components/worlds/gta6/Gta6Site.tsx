import type { FC } from 'react';
import { GTA6_WORDS } from '../../../content/world-words/gta6';
import type { Egg } from '../../../lib/gta6/link';
import { GTA6_WORLD } from '../../../lib/stage/gta6/world';
import '../../../styles/world-gta6.css';
import '../../../styles/world-gta6-sections.css';
import '../../../styles/world-gta6-pages.css';
import '../../../styles/world-gta6-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { Gta6About } from './Gta6About';
import { Gta6Analysis } from './Gta6Analysis';
import { Gta6Spot, Gta6Voice } from './Gta6Bits';
import { Gta6Contact } from './Gta6Contact';
import { Gta6Cover } from './Gta6Cover';
import { Gta6Ending } from './Gta6Ending';
import { Gta6Header } from './Gta6Header';
import { DOORS_CUT, Gta6Turns } from './Gta6Turns';
import { Gta6Works } from './Gta6Works';

const EGGS: Egg[] = ['blimp', 'horn', 'gator', 'neon'];
/**
 * GTA6 の世界。「楽園を広告にした街を、2 羽が車で走りぬける」話なので、ページは 1 枚の拼貼の表紙で、升の 1 つずつが生きている。
 * 章が替わると、升が引き戸のように滑って、次の表紙に組み替わる
 */
const Gta6Site: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="gta6" spec={GTA6_WORLD} still={2} cut={DOORS_CUT} header={<><Gta6Turns page={nav.page} /><Gta6Header {...props} />{main && <><Gta6Voice locale={locale} />{EGGS.map(egg => <Gta6Spot key={egg} egg={egg} label={GTA6_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <Gta6Cover locale={locale} />
      <Gta6About locale={locale} onOpenProfile={nav.openProfilePage} />
      <Gta6Works locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <Gta6Analysis locale={locale} onOpen={nav.openAnalysisPage} />
      <Gta6Contact locale={locale} />
      <Gta6Ending locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default Gta6Site;
