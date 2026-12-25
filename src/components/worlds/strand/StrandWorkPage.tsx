import { useRef, type FC } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { WORLD_COPY } from '../../../content/worlds';
import { getProposalDeck } from '../../../content/proposals';
import { PROJECTS_DATA } from '../../../content/works';
import { DESIGN_COPY, PLAY_COPY } from '../../../content/works/copy';
import { useStartAtTop } from '../../../hooks/useStartAtTop';
import { around } from '../../../lib/neighbours';
import { ReaderTools } from '../../common/ReaderTools';
import type { WorkPageProps } from '../../layout/PageStage';
import { WorkPlayStage } from '../../works/WorkPlayStage';
import { WorkProposal } from '../../works/WorkProposal';
import { RepoLink } from '../RepoLink';
import { WorkTitle } from '../WorkTitle';

/**
 * 作品の詳細：1 件の配達を、上から下へ歩いてたどる。
 * 霧から現れる大きな絵 → 伝票 → 曲がりくねった山道（仕組み）→ 黒いタールの海（企画書と、次の作品）
 */
export const StrandWorkPage: FC<WorkPageProps> = ({ project, locale, play, backLabel, onBack, onSelect }) => {
  const t = WORLD_COPY[locale];
  const design = DESIGN_COPY[locale];
  const viewerRef = useRef<HTMLElement>(null);
  const deck = project.proposalPdf ? getProposalDeck(project.id) : null;
  const { prev, next } = around(PROJECTS_DATA, project);
  useStartAtTop(project.id);

  return (
    <article className="st-page st-work" key={project.id}>
      <button type="button" data-back className="st-back" onClick={onBack}><ArrowLeft className="h-4 w-4" />{backLabel}</button>
      <WorkPlayStage project={project} locale={locale} startPlaying={play} viewerRef={viewerRef} proposalPageCount={deck?.pages.length} />

      <div className="st-work-top">
        <header>
          <p className="st-work-kind">{project.roleTag[locale]}</p>
          <WorkTitle title={project.title[locale]} />
          <p className="st-work-lead">{project.summary[locale]}</p>
          <section className="st-work-role">
            <h2>{PLAY_COPY[locale].role}</h2>
            <p>{project.role[locale]}</p>
          </section>
        </header>
        <aside className="st-slip">
          <dl>
            {project.metrics.map(metric => (
              <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{metric.value[locale]}</dd></div>
            ))}
          </dl>
          <div className="world-actions"><RepoLink project={project} /></div>
          <ReaderTools item={`work:${project.id}`} locale={locale} />
        </aside>
      </div>

      <section className="st-intent">
        <h2>{t.intent}</h2>
        <p>{project.designIntent[locale]}</p>
      </section>

      <section className="st-climb">
        <h2>{t.mechanics}</h2>
        <ol>
          {project.keyMechanics[locale].map((item, i) => <li key={i}><b aria-hidden="true">{i + 1}</b><p>{item}</p></li>)}
        </ol>
      </section>

      {project.spellCommands.length > 0 && (
        <section className="st-kit">
          <h2>{design.commands}</h2>
          <table>
            <thead><tr><th>{design.spell}</th><th>{design.command}</th><th>{design.element}</th></tr></thead>
            <tbody>
              {project.spellCommands.map(row => (
                <tr key={row.name.en}><td>{row.name[locale]}</td><td>{row.input}</td><td>{row.element}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <div className="st-tar">
        <WorkProposal project={project} deck={deck} locale={locale} viewerRef={viewerRef} />
        <nav className="st-next" aria-label={t.nextWork}>
          <button type="button" className="st-next-main" onClick={() => onSelect(next)}>
            <img src={next.image} alt="" style={{ objectPosition: next.focus }} loading="lazy" />
            <span><small>{t.nextWork}</small><strong>{next.title[locale]}</strong></span>
            <ArrowRight className="h-9 w-9" strokeWidth={1} />
          </button>
          <button type="button" className="st-next-back" onClick={() => onSelect(prev)}>
            <ArrowLeft className="h-4 w-4" /><span>{t.prevWork}</span>{prev.title[locale]}
          </button>
        </nav>
      </div>
    </article>
  );
};
