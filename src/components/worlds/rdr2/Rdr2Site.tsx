import { useEffect, type FC } from 'react';
import { RDR2_WORDS } from '../../../content/world-words/rdr2';
import type { Egg } from '../../../lib/rdr2/link';
import { deadEye } from '../../../lib/rdr2/marks';
import { RDR2_WORLD } from '../../../lib/stage/rdr2/world';
import '../../../styles/world-rdr2-shapes.css';
import '../../../styles/world-rdr2.css';
import '../../../styles/world-rdr2-sections.css';
import '../../../styles/world-rdr2-pages.css';
import '../../../styles/world-rdr2-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { Rdr2About } from './Rdr2About';
import { Rdr2Analysis } from './Rdr2Analysis';
import { Chisel, Rdr2Spot, Rdr2Voice } from './Rdr2Bits';
import { Rdr2Contact } from './Rdr2Contact';
import { Rdr2Cover } from './Rdr2Cover';
import { Rdr2Ending } from './Rdr2Ending';
import { Rdr2Header } from './Rdr2Header';
import { EXPRESS_CUT, Rdr2Turns } from './Rdr2Turns';
import { Rdr2Works } from './Rdr2Works';

const EGGS: Egg[] = ['greet', 'bottle', 'rider', 'star', 'deer'];
/**
 * レッド・デッド・リデンプション 2 の世界。「時代に置いていかれても、まだ馬を進めている」話なので、ページは、日の入りから日の出までの、1 本の道。
 * 絵は、赤・黒・日の色の 3 色だけで刷った木版で、押せるものを指すと、時間がゆっくりになる
 */
const Rdr2Site: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  useEffect(() => deadEye(), []);
  return (
    <WorldShell {...props} id="rdr2" spec={RDR2_WORLD} still={2} cut={EXPRESS_CUT} header={<><Chisel /><Rdr2Turns page={nav.page} /><Rdr2Header {...props} />{main && <><Rdr2Voice locale={locale} />{EGGS.map(egg => <Rdr2Spot key={egg} egg={egg} label={RDR2_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <Rdr2Cover locale={locale} />
      <Rdr2About locale={locale} onOpenProfile={nav.openProfilePage} />
      <Rdr2Works locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <Rdr2Analysis locale={locale} onOpen={nav.openAnalysisPage} />
      <Rdr2Contact locale={locale} />
      <Rdr2Ending locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default Rdr2Site;
