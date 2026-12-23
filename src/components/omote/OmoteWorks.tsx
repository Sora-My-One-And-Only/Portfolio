import type { FC, MouseEventHandler, ReactNode } from 'react';
import { ArrowRight, FileText } from 'lucide-react';
import { EDITORIAL_COPY } from '../../content/site-copy';
import type { ProjectSpec } from '../../content/works';
import { useSurfaceWords } from '../../hooks/useSurfaceWords';
import { OPEN_WORKS, SEALED_WORKS } from '../../lib/omote-sealed';
import { OmoteChapter, SealedFooter } from './OmoteChapter';
import type { ChapterProps } from './types';

/** 作品のカード。開けても鍵がかかっていても、並びと大きさは同じにする */
const WorkCard: FC<{
  work: ProjectSpec;
  plate: string;
  title: ReactNode;
  summary: string;
  badge?: ReactNode;
  footer: ReactNode;
  className: string;
  /** 鍵がかかっていて開かない */
  shut?: boolean;
  onClick: MouseEventHandler<HTMLElement>;
}> = ({ work, plate, title, summary, badge, footer, className, shut, onClick }) => (
  <article data-shut={shut} onClick={onClick} className={`group flex flex-col cursor-pointer ${className}`}>
    {/* 絵の説明は、すぐ下の題名と紹介文が兼ねる */}
    <div className="overflow-hidden"><img src={work.image} alt="" loading="lazy" className="block w-full aspect-[16/10] object-cover" /></div>
    <div className="p-5 flex-1 flex flex-col">
      <div className="flex items-center justify-between gap-3 text-[11px] font-mono tracking-[0.2em] text-[var(--c-ink-3)]">{plate}{badge}</div>
      <h3 className="mt-3 flex items-center font-editorial text-xl font-semibold tracking-tight leading-snug">{title}</h3>
      <p className="mt-3 mb-5 text-sm text-[var(--c-ink-2)] leading-relaxed">{summary}</p>
      {footer}
    </div>
  </article>
);

/** 第 2 章：企画書のある作品はふつうに公開し、制作ツールは題名の後ろを黒塗りにして、鍵をかける */
export const OmoteWorks: FC<ChapterProps> = ({ locale, onOpen, onSealed }) => {
  const t = useSurfaceWords(locale);
  const c = EDITORIAL_COPY[locale];

  return (
    <OmoteChapter id="works" locale={locale} chapter={c.worksChapter} title={c.worksTitle}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {OPEN_WORKS.map((work, idx) => (
          <WorkCard key={work.id} work={work} plate={`${c.platePrefix} #0${idx + 1}`} title={work.title[locale]} summary={work.summary[locale]}
            className="card-3d-console" onClick={() => onOpen({ kind: 'work', id: work.id })}
            badge={<span className="inline-flex items-center gap-1.5 tracking-normal text-[var(--c-accent)]"><FileText className="w-3.5 h-3.5" aria-hidden="true" />{t.proposal}</span>}
            footer={
              <button type="button" className="w-full mt-auto pt-3 border-t border-[var(--c-rule)] flex items-center justify-between text-xs cursor-pointer group-hover:text-[var(--c-accent)]">
                {t.openWork}<ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            } />
        ))}
        {SEALED_WORKS.map(({ work, number, head, blocks }) => (
          <WorkCard key={work.id} work={work} plate={`${c.platePrefix} #0${number}`} summary={work.summary[locale]}
            className="omote-sealed" shut onClick={onSealed}
            title={<>
              <span className="mr-1.5">{head}</span>
              <span className="omote-ink min-w-0"><span className="flex">{Array.from({ length: blocks }, (_, block) => <span key={block} className="omote-block" />)}</span></span>
            </>}
            footer={<SealedFooter locale={locale} />} />
        ))}
      </div>
    </OmoteChapter>
  );
};
