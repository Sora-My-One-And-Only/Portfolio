import { useEffect, useState, type RefObject } from 'react';
import type { GameAnalysis } from '../../content/game-analysis';
import { readerCopy } from '../../content/reader-copy';
import { ReaderTools } from '../common/ReaderTools';
import type { Locale } from '../../content/interface-copy';
import { read, write } from '../../lib/reader-storage';
import { visit } from '../../lib/engagement';

const FINISHED = 0.995;

function readingRange(body: HTMLElement) {
  const bounds = body.getBoundingClientRect();
  return { top: bounds.top - 96, range: Math.max(1, bounds.height - innerHeight + 96) };
}

interface Props {
  article: GameAnalysis;
  locale: Locale;
  bodyRef: RefObject<HTMLDivElement | null>;
}

export function ArticleInfo({ article, locale, bodyRef }: Props) {
  const key = 'position:' + article.id;
  const [resume, setResume] = useState(() => Number(read(key)));
  const text = article.blocks.map(b => (b.type === 'image' ? b.caption : b.text)[locale]).join(' ');
  const minutes = Math.ceil((locale === 'en' ? text.split(/\s+/).length / 220 : text.length / 450)
    + article.blocks.filter(b => b.type === 'image').length / 6);

  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    let timer: number;
    const measure = () => {
      const { top, range } = readingRange(body);
      const progress = Math.min(1, -top / range);
      if (progress <= 0) return;
      write(key, String(progress));
      setResume(0);
      if (progress >= FINISHED) visit(`analysis:${article.id}`, true);
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = window.setTimeout(measure, 150);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', measure);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', measure);
    };
  }, [article.id, key, bodyRef]);

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-[var(--c-ink-2)]">
      <span>{readerCopy[locale].minutes(minutes)}</span>
      {resume > 0 && resume < FINISHED && (
        <button type="button" className="btn-3d-secondary px-3 min-h-9 cursor-pointer" onClick={() => {
          if (!bodyRef.current) return;
          const { top, range } = readingRange(bodyRef.current);
          window.scrollTo({ top: scrollY + top + resume * range });
        }}>{readerCopy[locale].resume} · {Math.round(resume * 100)}%</button>
      )}
      <ReaderTools item={`analysis:${article.id}`} locale={locale} mode="links" />
    </div>
  );
}
