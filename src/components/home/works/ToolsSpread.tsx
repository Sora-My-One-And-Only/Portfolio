import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import type { ProjectSpec } from '../../../content/works/types';
import { Spread } from '../book/Spread';
import { WorkActions } from './WorkActions';

/** 自分で作った道具。左右のページに 1 つずつ、絵の場所を上と下に振り分けて載せる */
export const ToolsSpread: FC<{ tools: ProjectSpec[]; locale: Locale; page: number; chapter: string; title: string; onOpen: (project: ProjectSpec, play?: boolean) => void }> = ({ tools, locale, page, chapter, title, onOpen }) => (
  <Spread page={page} left={chapter} right={title} className="bk-tools">
    {tools.map((tool) => (
      <article key={tool.id} className="bk-leaf bk-tool" aria-labelledby={`work-${tool.id}`}>
        <button type="button" className="bk-plate-art bk-tool-art" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(tool, Boolean(tool.playUrl))}>
          <img src={tool.image} width={1344} height={756} alt="" loading="lazy" decoding="async" draggable={false} />
        </button>
        <div className="bk-tool-text">
          <h3 id={`work-${tool.id}`}>{tool.title[locale]}</h3>
          <p className="bk-lead">{tool.summary[locale]}</p>
          <p className="bk-text">{tool.designIntent[locale]}</p>
          <ul className="bk-list">{tool.keyMechanics[locale].map((line) => <li key={line}>{line}</li>)}</ul>
          <WorkActions locale={locale} onPlay={tool.playUrl ? () => onOpen(tool, true) : undefined} onOpen={() => onOpen(tool)} />
        </div>
      </article>
    ))}
  </Spread>
);
