import { useRef, type FC } from 'react';
import { ExternalLink } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { workOtherWords } from '../../../content/omote/otherside';
import { getProposalDeck } from '../../../content/proposals';
import type { ProjectSpec } from '../../../content/works';
import { PLAY_COPY } from '../../../content/works/copy';
import { SubPageFrame } from '../../common/SubPageFrame';
import { ProposalViewer } from '../../works/ProposalViewer';
import { WorkDesign } from '../../works/WorkDesign';
import { TwoSides } from './TwoSides';

/**
 * 作品のページ。企画書まで、里版と同じ内容をそのまま見せる（鍵のかかった制作ツールは、1 階層目で止まるのでここには来ない）。
 * 説明の文章は、ときどき、もうひとつの文章に入れ替わる（担当・仕様・企画書は変わらない）。
 * GitHub とブラウザ版へのリンクは、URL に答えの名前が入っているので置かない。
 */
export const WorkSheet: FC<{ work: ProjectSpec; locale: Locale; backLabel: string; onBack: () => void }> = ({ work, locale, backLabel, onBack }) => {
  const viewerRef = useRef<HTMLElement>(null);
  const deck = getProposalDeck(work.id);
  const pdf = work.proposalPdf;
  const title = work.title[locale];

  return (
    <TwoSides words={workOtherWords(work.id, locale)} page={work.id}>
      <SubPageFrame backLabel={backLabel} onBack={onBack} tag={[work.code, work.roleTag[locale], work.engineTag].join(' · ')}
        title={title} lead={work.summary[locale]}>
        <img src={work.fullImage ?? work.image} alt={title} style={{ objectPosition: work.focus }} className="omote-fades w-full aspect-[16/9] object-cover border border-[var(--c-rule)]" />

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
          <div className="lg:col-span-7 p-4 h-fit bg-[var(--c-inset)] border-l-2 border-l-[var(--c-accent)]">
            <div className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-accent)] mb-1">{PLAY_COPY[locale].role}</div>
            <p className="text-sm leading-relaxed">{work.role[locale]}</p>
          </div>
          <dl className="lg:col-span-5 m-0 divide-y divide-[var(--c-rule)] text-sm">
            {work.metrics.map(metric => (
              <div key={metric.label.en} className="py-2.5 first:pt-0 flex justify-between gap-4">
                <dt className="text-[var(--c-ink-3)] shrink-0">{metric.label[locale]}</dt>
                <dd className="m-0 font-medium text-right">{metric.value[locale]}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-10"><WorkDesign project={work} locale={locale} /></div>

        {pdf && (deck
          ? <ProposalViewer viewerRef={viewerRef} projectId={work.id} title={pdf.title} pdfUrl={pdf.url} fileName={pdf.fileName} deck={deck} locale={locale} />
          : (
            <a href={pdf.url} target="_blank" rel="noreferrer" className="mt-12 inline-flex items-center gap-2 h-10 px-4 text-xs font-mono tracking-wider btn-3d-primary">
              <ExternalLink className="w-3.5 h-3.5" />{pdf.title}
            </a>
          ))}
      </SubPageFrame>
    </TwoSides>
  );
};
