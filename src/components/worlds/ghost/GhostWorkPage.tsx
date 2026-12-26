import { useRef, type CSSProperties, type FC } from 'react';
import { ArrowLeft } from 'lucide-react';
import { getProposalDeck } from '../../../content/proposals';
import { PROJECTS_DATA } from '../../../content/works';
import { DESIGN_COPY, PLAY_COPY } from '../../../content/works/copy';
import { WORLD_COPY } from '../../../content/worlds';
import { useStartAtTop } from '../../../hooks/useStartAtTop';
import { brush } from '../../../lib/ghost/ink';
import { around } from '../../../lib/neighbours';
import { ReaderTools } from '../../common/ReaderTools';
import type { WorkPageProps } from '../../layout/PageStage';
import { WorkPlayStage } from '../../works/WorkPlayStage';
import { WorkProposal } from '../../works/WorkProposal';
import { RepoLink } from '../RepoLink';
import { GhostInk } from './GhostInk';
import { GhostNext } from './GhostNext';
import { GhostTitle } from './GhostTitle';
import { PIGMENTS } from './GhostWorks';

const NUMBERS = [...'一二三四五六七八九十'];
/** 作品の名前と、添えてある名前に分ける */
const parts = (title: string) => title.split(/｜|: /);

/**
 * 作品の詳細：開ききった屏風の、白い紙の上。はじめに、運ばれてきた絵と、筆で書いた題名。
 * 意図は、その作品の色で払った刷毛の跡の上に、仕組みは、折り目の付いた扇に 1 つずつ書く
 */
export const GhostWorkPage: FC<WorkPageProps> = ({ project, locale, play, backLabel, onBack, onSelect }) => {
  const t = WORLD_COPY[locale], design = DESIGN_COPY[locale];
  const viewerRef = useRef<HTMLElement>(null);
  const deck = project.proposalPdf ? getProposalDeck(project.id) : null;
  const { prev, next } = around(PROJECTS_DATA, project);
  const [name, subtitle] = parts(project.title[locale]), mechanics = project.keyMechanics[locale];
  useStartAtTop(project.id);

  return (
    <article className="gh-page gh-work" key={project.id}>
      <button type="button" data-back className="gh-back" onClick={onBack}><ArrowLeft />{backLabel}</button>
      <header className="gh-work-head">
        <p className="gh-kind">{project.roleTag[locale]}</p>
        <GhostTitle as="h1" text={name.toUpperCase()} locale={locale} delay={260} />
        {subtitle && <p className="gh-subtitle">{subtitle}</p>}
      </header>
      <div className="gh-work-view"><WorkPlayStage project={project} locale={locale} startPlaying={play} viewerRef={viewerRef} proposalPageCount={deck?.pages.length} /></div>

      <div className="gh-work-words">
        <p className="gh-work-lead">{project.summary[locale]}</p>
        <section><h2>{PLAY_COPY[locale].role}</h2><p>{project.role[locale]}</p></section>
        <section>
          <dl>{project.metrics.map(one => <div key={one.label.en}><dt>{one.label[locale]}</dt><dd>{one.value[locale]}</dd></div>)}</dl>
          <div className="gh-work-tools"><RepoLink project={project} /><ReaderTools item={`work:${project.id}`} locale={locale} /></div>
        </section>
      </div>

      <section className="gh-intent">
        <GhostInk ms={1100} dyes={[PIGMENTS[PROJECTS_DATA.indexOf(project)] ?? PIGMENTS[0]]} draw={(ctx, w, h) => {
          for (const [i, from] of [0.02, -0.5, 0.3].entries()) brush(ctx, { path: [[-w * 0.06, h * (0.52 + i * 0.012), 0.9], [w * 0.24, h * 0.47, 1], [w * 0.64, h * 0.5, 1], [w * 1.08, h * (0.44 + i * 0.01), 0.94]], wide: h * (0.92 - i * 0.03), dry: 0.92, from, seed: 5 + i * 9, tone: 0.3 });
        }} />
        <h2>{t.intent}</h2>
        <p>{project.designIntent[locale]}</p>
      </section>

      <section className="gh-ways">
        <GhostTitle text={t.mechanics} locale={locale} />
        <ol style={{ '--n': mechanics.length } as CSSProperties}>
          {mechanics.map((item, i) => <li key={i}><GhostTitle as="p" text={NUMBERS[i] ?? String(i + 1)} locale="ja" delay={i * 130} /><p>{item}</p></li>)}
        </ol>
      </section>

      {project.spellCommands.length > 0 && (
        <section className="gh-spells">
          <h2>{design.commands}</h2>
          <table>
            <thead><tr><th>{design.spell}</th><th>{design.command}</th><th>{design.element}</th></tr></thead>
            <tbody>{project.spellCommands.map(row => <tr key={row.name.en}><td>{row.name[locale]}</td><td>{row.input}</td><td>{row.element}</td></tr>)}</tbody>
          </table>
        </section>
      )}

      <WorkProposal project={project} deck={deck} locale={locale} viewerRef={viewerRef} />
      <GhostNext label={t.nextWork} title={parts(next.title[locale])[0]} under={parts(next.title[locale])[1]} image={next.image} focus={next.focus} onOpen={() => onSelect(next)}
        back={{ label: t.prevWork, title: parts(prev.title[locale])[0], onOpen: () => onSelect(prev) }} />
    </article>
  );
};
