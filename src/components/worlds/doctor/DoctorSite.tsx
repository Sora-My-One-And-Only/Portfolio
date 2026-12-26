import type { FC } from 'react';
import { DOCTOR_WORDS } from '../../../content/world-words/doctor';
import { EGGS } from '../../../lib/stage/doctor/acts';
import { DOCTOR_WORLD } from '../../../lib/stage/doctor/world';
import '../../../styles/world-doctor.css';
import '../../../styles/world-doctor-sections.css';
import '../../../styles/world-doctor-wide.css';
import '../../../styles/world-doctor-pages.css';
import '../../../styles/world-doctor-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { DoctorAbout } from './DoctorAbout';
import { DoctorAnalysis } from './DoctorAnalysis';
import { DoctorSpot, DoctorVoice } from './DoctorBits';
import { DoctorContact } from './DoctorContact';
import { DoctorCover } from './DoctorCover';
import { DoctorEnding } from './DoctorEnding';
import { DoctorHeader } from './DoctorHeader';
import { FLAT_CUT, DoctorTurns } from './DoctorTurns';
import { DoctorWorks } from './DoctorWorks';

/**
 * 節奏医生の世界。「ぼたんは 1 つだけ。七つめの拍で押せば、だれかが助かる」話なので、章は、夜の病院の、1 つ 1 つの部屋にある。
 * スクロールすると、部屋が窓ごと縮んで、1 本の心電線の上を 7 拍で跳ねていき、七つめで、次の部屋が画面いっぱいに着く
 */
const DoctorSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale } = nav, main = nav.page.kind === 'main';
  useFocusedChapter();
  return (
    <WorldShell {...props} id="doctor" spec={DOCTOR_WORLD} still={0} cut={FLAT_CUT} header={<><DoctorTurns page={nav.page} /><DoctorHeader {...props} />{main && <><DoctorVoice locale={locale} />{EGGS.map(egg => <DoctorSpot key={egg} egg={egg} label={DOCTOR_WORDS[locale].eggs[egg]} />)}</>}</>}>
      <DoctorCover locale={locale} />
      <DoctorAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <DoctorWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <DoctorAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <DoctorContact locale={locale} />
      <DoctorEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};
export default DoctorSite;
