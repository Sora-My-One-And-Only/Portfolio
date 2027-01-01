import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import type { ProjectSpec } from '../../../content/works/types';
import { Spread } from '../book/Spread';
import { WorkActions } from './WorkActions';

/** 専用の版面がない作品の見開き。左右のページに 1 つずつ、絵の場所を上と下に振り分けて載せる。1 つだけのときは、左に絵、右に文章 */
export const PlainSpread: FC<{ works: ProjectSpec[]; locale: Locale; page: number; chapter: string; onOpen: (project: ProjectSpec, play?: boolean) => void }> = ({ works, locale, page, chapter, onOpen }) => (
  <Spread page={page} left={chapter} right={chapter} className="bk-tools">
    {works.map((work) => (
      <article key={work.id} className="bk-leaf bk-tool" aria-labelledby={`work-${work.id}`}>
        <button type="button" className="bk-plate-art bk-tool-art" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(work, Boolean(work.playUrl))}>
          <img src={work.image} width={1344} height={756} alt="" loading="lazy" decoding="async" draggable={false} />
        </button>
        <div className="bk-tool-text">
          <h3 id={`work-${work.id}`}>{work.title[locale]}</h3>
          <p className="bk-lead">{work.summary[locale]}</p>
          <p className="bk-text">{work.designIntent[locale]}</p>
          <ul className="bk-list">{work.keyMechanics[locale].map((line) => <li key={line}>{line}</li>)}</ul>
          <WorkActions locale={locale} onPlay={work.playUrl ? () => onOpen(work, true) : undefined} onOpen={() => onOpen(work)} />
        </div>
      </article>
    ))}
  </Spread>
);
