import React, { useState, useEffect } from 'react';
import { BookOpen, ExternalLink, Play } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import type { ProjectSpec } from '../../content/works/types';
import { soundFX } from '../../lib/sound';
import { PLAY_COPY } from '../../content/works/copy';

/**
 * 作品のイメージ図と、ブラウザ版（playUrl がある作品のみ）
 */
export const WorkPlayStage: React.FC<{
  project: ProjectSpec;
  locale: Locale;
  startPlaying: boolean;
  viewerRef: React.RefObject<HTMLElement | null>;
  proposalPageCount?: number;
}> = ({ project, locale, startPlaying, viewerRef, proposalPageCount }) => {
  const t = PLAY_COPY[locale];
  const [playing, setPlaying] = useState<boolean>(startPlaying && !!project.playUrl);

  useEffect(() => {
    setPlaying(startPlaying && !!project.playUrl);
  }, [project.id, startPlaying, project.playUrl]);

  return (
    <div className="work-stage mb-12">
      <div className="relative aspect-video w-full bg-[var(--c-ink)] overflow-hidden border border-[var(--c-rule)]">
        {playing && project.playUrl ? (
          <iframe
            src={project.playUrl}
            title={project.title[locale]}
            className="absolute inset-0 w-full h-full"
            allow="fullscreen; gamepad; autoplay"
            allowFullScreen
          />
        ) : (
          <>
            <img
              src={project.fullImage ?? project.image}
              style={{ objectPosition: project.focus }}
              alt={project.title[locale]}
              className="absolute inset-0 w-full h-full object-cover"
            />
            {project.playUrl ? (
              <button
                type="button"
                onClick={() => {
                  soundFX.playSelect();
                  setPlaying(true);
                }}
                className="absolute inset-0 flex items-center justify-center bg-[#131210]/45 hover:bg-[#131210]/30 transition-colors cursor-pointer group"
              >
                <span className="inline-flex items-center gap-2.5 px-6 h-12 text-sm font-mono tracking-wider btn-3d-primary">
                  <Play className="w-4 h-4" />
                  {t.play}
                </span>
              </button>
            ) : project.proposalPdf ? (
              proposalPageCount ? (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playSelect();
                    const el = viewerRef.current;
                    if (el) {
                      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 76);
                      window.scrollTo({ top, behavior: 'smooth' });
                      el.focus({ preventScroll: true });
                    }
                  }}
                  className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-2 px-4 h-10 text-xs font-mono tracking-wider btn-3d-primary cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.readProposal(proposalPageCount)}</span>
                </button>
              ) : null
            ) : (
              <div className="absolute bottom-3 right-3 px-2.5 py-1 bg-[#181A1C]/80 backdrop-blur-sm text-[11px] font-mono tracking-[0.12em] text-[#F7F6F2]">
                {t.soon}
              </div>
            )}
          </>
        )}
      </div>

      {project.playUrl && (
        <div className="mt-3 flex justify-end">
          <a
            href={project.playUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--c-ink-2)] hover:text-[var(--c-accent)] transition-colors"
          >
            <span>{t.newTab}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
};
