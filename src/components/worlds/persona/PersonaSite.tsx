import { useEffect, type FC } from 'react';
import { PROJECTS_DATA } from '../../../content/works';
import { stage, type Kind } from '../../../lib/persona/stage';
import { PERSONA_WELL } from '../../../lib/scene/persona-well';
import '../../../styles/world-persona.css';
import '../../../styles/world-persona-sections.css';
import '../../../styles/world-persona-works.css';
import '../../../styles/world-persona-analysis.css';
import '../../../styles/world-persona-ending.css';
import '../../../styles/world-persona-pages.css';
import '../../../styles/world-persona-phone.css';
import type { WorldSiteProps } from '../sites';
import { useFocusedChapter } from '../useFocusedChapter';
import { WorldShell } from '../WorldShell';
import { PersonaAbout } from './PersonaAbout';
import { PersonaAnalysis } from './PersonaAnalysis';
import { PersonaContact } from './PersonaContact';
import { PersonaCover } from './PersonaCover';
import { PersonaEnding } from './PersonaEnding';
import { PersonaHeader } from './PersonaHeader';
import { PersonaTurns, WIPE_CUT } from './PersonaTurns';
import { PersonaWorks } from './PersonaWorks';

/** 専用ページを開いている間の、うしろの舞台：作品のページだけ、その作品の舞台を見せる */
const ASIDE = { 'works-list': 1, 'spec-detail': 2, 'idea-book': 1, 'profile-detail': 1, 'interest-detail': 1, 'analysis-detail': 1, main: 0 } as const;

/**
 * Persona 5 の世界。黒と白の紙に、赤いインク。赤は、いま選んでいる所だけに使う。
 * どの字も別の紙から切り抜いてあり、ページぜんたいが、斜めに積んだ 1 つの大きなメニューになっている。動きはどれも毎秒 12 コマで、止まりながら進む
 */
const PersonaSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props, { locale, page } = nav;
  useFocusedChapter();
  useEffect(() => {
    if (page.kind !== 'spec-detail') return;
    const kind = PROJECTS_DATA.findIndex(one => one.id === page.project.id);
    if (kind >= 0 && kind !== stage.to) stage.turn(kind as Kind, 0.5, 0.5, -1e6);
  }, [page]);
  return (
    <WorldShell {...props} id="persona" spec={PERSONA_WELL} still={ASIDE[page.kind]} cut={WIPE_CUT}
      header={<><PersonaHeader {...props} /><PersonaTurns page={page} /></>}>
      <PersonaCover locale={locale} scroll={scroll} />
      <PersonaAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <PersonaWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <PersonaAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <PersonaContact locale={locale} />
      <PersonaEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};

export default PersonaSite;
