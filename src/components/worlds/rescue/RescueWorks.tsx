import { useState, type FC } from 'react';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { PROJECTS_DATA } from '../../../content/works';
import { RESCUE_WORDS } from '../../../content/world-words/rescue';
import { soundFX } from '../../../lib/sound';
import { point, poke } from '../../../lib/stage/egg';
import type { WorksProps } from '../props';
import { useTold } from '../useTold';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';

/** かばんの升目（横 16・縦 10）での置き場所：行 / 列 / 行の終わり / 列の終わり。すき間の持ち物は、背景の実物（lib/stage/rescue/case.ts） */
const PLACES = ['1 / 1 / 6 / 10', '1 / 10 / 5 / 17', '6 / 1 / 10 / 8', '5 / 10 / 8 / 15', '8 / 12 / 11 / 17'];
/** 作品：開いたアタッシュケース。作品も持ち物も、升目にぴったり詰めてある。選んだ物の説明が、机の右に出る */
export const RescueWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale];
  const [at, setAt] = useState(0);
  const project = PROJECTS_DATA[at];
  const golden = useTold('gold') === 'yes';
  const pick = (i: number) => {
    if (i === at) return;
    soundFX.playTurn();
    setAt(i);
  };
  return (
    <section id="works" className="rs-screen">
      <div className="rs-stage rs-works">
        <header><h2>{c.worksTitle}</h2><p>{c.worksLead}</p></header>
        <div className="rs-case">
          <ul data-sheet="case">
            {PROJECTS_DATA.map((one, i) => (
              <li key={one.id} style={{ gridArea: PLACES[i] }}>
                <button type="button" aria-pressed={i === at} aria-label={one.title[locale]} onClick={() => pick(i)}><img src={one.image} alt="" /></button>
              </li>
            ))}
            {/* 背景の拳銃の上に重ねた、見えないボタン。押すと、指にかけたように回る（lib/stage/rescue/case.ts） */}
            <li className="rs-gun" style={{ gridArea: '8 / 8 / 10 / 12' }}>
              <button type="button" data-quiet aria-label={RESCUE_WORDS[locale].pistol} onClick={() => poke('pistol')} onPointerEnter={() => point('pistol', true)} onPointerLeave={() => point('pistol', false)} />
            </li>
            {/* 表紙で拾った金のたまご。広い画面では、背景のかばんに実物が入る */}
            {golden && <li className="rs-gem" aria-hidden="true" />}
          </ul>
        </div>
        <article key={at} aria-live="polite">
          <p className="rs-role">{project.roleTag[locale]}</p>
          <WorkTitle title={project.title[locale]} as="h3" />
          <p>{project.summary[locale]}</p>
          <dl>{project.metrics.map(metric => <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{metric.value[locale]}</dd></div>)}</dl>
          <WorkActions project={project} locale={locale} onOpen={onOpen} />
        </article>
        <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
      </div>
    </section>
  );
};
