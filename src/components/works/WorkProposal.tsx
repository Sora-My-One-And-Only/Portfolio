import type { FC, RefObject } from 'react';
import { Download, ExternalLink, FileText } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import type { ProposalDeck } from '../../content/proposals';
import { PLAY_COPY } from '../../content/works/copy';
import type { ProjectSpec } from '../../content/works/types';
import { soundFX } from '../../lib/sound';
import { ProposalViewer } from './ProposalViewer';

/** 作品の企画書。ページの絵があればビューアで、なければ PDF をそのまま埋めこんで見せる */
export const WorkProposal: FC<{
  project: ProjectSpec;
  deck: ProposalDeck | null;
  locale: Locale;
  viewerRef: RefObject<HTMLElement | null>;
}> = ({ project, deck, locale, viewerRef }) => {
  const pdf = project.proposalPdf;
  if (!pdf) return null;
  if (deck) {
    return (
      <ProposalViewer
        key={project.id}
        viewerRef={viewerRef}
        projectId={project.id}
        title={pdf.title}
        pdfUrl={pdf.url}
        fileName={pdf.fileName}
        deck={deck}
        locale={locale}
      />
    );
  }
  return (
    <section className="mt-12 pb-12 rule-bottom">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--c-accent)] mb-1.5">
            ── {PLAY_COPY[locale].pdfSection}
          </div>
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-[var(--c-accent)] shrink-0" />
            <span>{pdf.title}</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={pdf.url}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => soundFX.playBlip(580)}
            className="inline-flex items-center gap-2 h-10 px-4 text-xs font-mono tracking-wider btn-3d-primary whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>{PLAY_COPY[locale].openPdf}</span>
          </a>
          <a
            href={pdf.url}
            download={pdf.fileName}
            onMouseEnter={() => soundFX.playBlip(620)}
            className="inline-flex items-center gap-2 h-10 px-4 text-xs font-mono tracking-wider btn-3d-secondary whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{PLAY_COPY[locale].downloadPdf}</span>
          </a>
        </div>
      </div>

      <div className="w-full h-[540px] sm:h-[680px] border border-[var(--c-rule)] bg-[#1C1D20] overflow-hidden">
        <iframe
          src={`${pdf.url}#view=FitH`}
          title={pdf.title}
          className="w-full h-full border-0"
        />
      </div>
    </section>
  );
};
