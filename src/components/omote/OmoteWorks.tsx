import { useContext, type FC, type MouseEventHandler, type ReactNode } from 'react';
import { ArrowRight, FileText } from 'lucide-react';
import { EDITORIAL_COPY } from '../../content/site-copy';
import type { ProjectSpec } from '../../content/works';
import { useSurfaceWords } from '../../hooks/useSurfaceWords';
import { LampContext } from '../../lib/lamp';
import { OPEN_WORKS, SEALED_WORKS } from '../../lib/omote-sealed';
import { scarred } from '../../lib/scars';
import { StainContext } from '../../lib/stains';
import { FarFigure } from './FarFigure';
import { SpilledText } from './Mosaic';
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
  /** 鍵がかかっていて開かない（変わったかどうかを覚えるための名前） */
  shut?: string;
  stained?: boolean;
  onClick: MouseEventHandler<HTMLElement>;
}> = ({ work, plate, title, summary, badge, footer, className, shut, stained, onClick }) => (
  <article data-shut={shut} data-stained={stained || undefined} onClick={onClick} className={`omote-work group cursor-pointer ${className}`}>
    {/* 絵の説明は、すぐ下の題名と紹介文が兼ねる */}
    <div className="omote-work-photo"><img src={work.image} alt="" loading="lazy" /></div>
    <div className="omote-work-text">
      <div className="flex items-center justify-between flex-wrap gap-x-3 text-[11px] font-mono tracking-[0.2em] text-[var(--c-ink-3)]">{plate}{badge}</div>
      <h3 className="omote-work-title mt-1.5 xl:mt-3 flex items-start font-editorial text-base sm:text-lg xl:text-xl font-semibold tracking-tight leading-snug">{title}</h3>
      <p className="omote-work-summary mt-2 mb-3 text-xs xl:text-sm text-[var(--c-ink-2)] leading-relaxed">{summary}</p>
      {footer}
    </div>
  </article>
);

/** 第 2 章：企画書のある作品はふつうに公開し、制作ツールには鍵をかける。触れるか、明かりが割れると、題名の後ろが塗りつぶされる */
export const OmoteWorks: FC<ChapterProps & { /** 一覧の最後に紛れ込むカード（ExtraWork） */ extra?: ReactNode }> = ({ locale, onOpen, onSealed, extra }) => {
  const t = useSurfaceWords(locale);
  const c = EDITORIAL_COPY[locale];
  const dark = useContext(LampContext) === 'out';
  const stains = useContext(StainContext);

  return (
    <OmoteChapter id="works" locale={locale} chapter={c.worksChapter} title={c.worksTitle}>
      <div className="omote-works relative grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
        {OPEN_WORKS.map((work, idx) => (
          <WorkCard key={work.id} work={work} plate={`${c.platePrefix} #0${idx + 1}`} title={work.title[locale]} summary={work.summary[locale]}
            className="card-3d-console" onClick={() => onOpen({ kind: 'work', id: work.id })}
            badge={<span className="inline-flex items-center gap-1.5 tracking-normal text-[var(--c-accent)]"><FileText className="w-3.5 h-3.5" aria-hidden="true" />{t.proposal}</span>}
            footer={
              <button type="button" className="w-full mt-auto pt-2 xl:pt-3 border-t border-[var(--c-rule)] flex items-center justify-between text-xs cursor-pointer group-hover:text-[var(--c-accent)]">
                {t.openWork}<ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            } />
        ))}
        {SEALED_WORKS.map(({ work, number, head, blocks, masked }) => (
          <WorkCard key={work.id} work={work} plate={`${c.platePrefix} #0${number}`} summary={work.summary[locale]}
            className="omote-sealed" shut={work.id} stained={dark || stains.has(work.id)} onClick={onSealed}
            title={!dark ? <span>{stains.has(work.id) ? <SpilledText text={scarred(work.title[locale], work.id)} masked={masked[locale]} /> : scarred(work.title[locale], work.id)}</span> : <>
              <span className="mr-1.5">{head}</span>
              <span className="omote-ink min-w-0"><span className="flex">{Array.from({ length: blocks }, (_, block) => <span key={block} className="omote-block" />)}</span></span>
            </>}
            footer={<SealedFooter locale={locale} />} />
        ))}
        {extra}
        <FarFigure />
      </div>
    </OmoteChapter>
  );
};
