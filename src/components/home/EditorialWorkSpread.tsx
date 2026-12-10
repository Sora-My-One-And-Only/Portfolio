import { useRef, type FC } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowUpRight, FileText, Play } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import type { ProjectSpec } from '../../content/works';
import { soundFX } from '../../lib/sound';
import { EASE_OUT_EXPO } from '../../lib/motion';

/**
 * Annotated Editorial Work Plate with True Multi-Plane Scroll Parallax & Kinetic Reveal
 */
interface EditorialWorkSpreadProps {
  project: ProjectSpec;
  idx: number;
  locale: Locale;
  platePrefix: string;
  annotationHeader: string;
  openSpecLabel: string;
  playNowLabel: string;
  onOpenSpec: (proj: ProjectSpec, play?: boolean) => void;
}

export const EditorialWorkSpread: FC<EditorialWorkSpreadProps> = ({
  project,
  idx,
  locale,
  platePrefix,
  annotationHeader,
  openSpecLabel,
  playNowLabel,
  onOpenSpec,
}) => {
  const spreadRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: spreadRef,
    offset: ['start end', 'end start'],
  });

  const smoothSpread = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 22,
    mass: 0.5,
  });

  // Multi-plane parallax: inner artwork glides counter to scroll while annotation column floats with depth
  const imageParallaxY = useTransform(smoothSpread, [0, 1], ['-7%', '7%']);
  const imageParallaxScale = useTransform(smoothSpread, [0, 0.5, 1], [1.1, 1.03, 1.1]);
  const noteColumnY = useTransform(smoothSpread, [0, 1], [24, -24]);

  const isEven = idx % 2 === 1;
  const plateNumber = `0${idx + 1}`;

  return (
    <motion.article
      ref={spreadRef}
      initial={{ opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
      className="group grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
    >
      {/* Large Visual Plate Column (7 Columns) */}
      <div
        className={`lg:col-span-7 ${
          isEven ? 'lg:order-2' : 'lg:order-1'
        }`}
      >
        {/* Large Artbook Visual Plate with Inner Parallax */}
        <div
          onClick={() => onOpenSpec(project)}
          className="relative aspect-[16/10] w-full bg-[var(--c-ink)] overflow-hidden border border-[var(--c-rule)] dark:border-[var(--c-rule)] cursor-pointer"
        >
          <motion.img
            src={project.image}
            alt={project.title[locale]}
            referrerPolicy="no-referrer"
            style={{ y: imageParallaxY, scale: imageParallaxScale }}
            className="w-full h-full object-cover will-change-transform transition-filter duration-500 group-hover:brightness-105"
          />
          {/* Subtle Plate Number Stamp */}
          <div className="absolute bottom-3 right-3 px-2.5 py-1 bg-[#181A1C]/80 backdrop-blur-sm text-[10px] font-mono tracking-[0.2em] text-[#F7F6F2]">
            {platePrefix} #{plateNumber}
          </div>
        </div>
      </div>

      {/* Concise Unified Game Spec Column (5 Columns) */}
      <motion.div
        style={{ y: noteColumnY }}
        className={`lg:col-span-5 flex flex-col justify-between will-change-transform ${
          isEven ? 'lg:order-1' : 'lg:order-2'
        }`}
      >
        <div>
          <div className="text-xs font-mono tracking-[0.22em] text-[var(--c-accent)] dark:text-[var(--c-accent)] mb-3">
            {annotationHeader} #{plateNumber}
          </div>

          <h3
            onClick={() => onOpenSpec(project)}
            className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight leading-[1.24] group-hover:text-[var(--c-accent)] dark:group-hover:text-[var(--c-accent)] transition-colors cursor-pointer"
          >
            {project.title[locale]}
          </h3>

          <p className="mt-4 text-sm sm:text-base text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-relaxed">
            {project.summary[locale]}
          </p>

          {/* Unified Core Game Info Rows */}
          <div className="mt-6 pt-5 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)] divide-y divide-[var(--c-rule)]/70 dark:divide-[var(--c-rule)]/70">
            {project.metrics.map((m, mIdx) => (
              <div
                key={mIdx}
                className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-xs font-mono"
              >
                <span className="text-[var(--c-ink-3)] shrink-0">
                  0{mIdx + 1}. {m.label[locale]}
                </span>
                <span className="font-medium text-[var(--c-ink)] dark:text-[var(--c-ink)] text-right">
                  {m.value[locale]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Editorial Action Links (Fixed Button Dimensions Across Locales) */}
        <div className="mt-7 pt-6 rule-top flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenSpec(project)}
            className="inline-flex items-center justify-center gap-2 h-10 min-w-[188px] px-4 text-xs font-mono tracking-wider btn-3d-primary cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>{openSpecLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </button>

          {project.proposalPdf && (
            <a
              href={project.proposalPdf.url}
              target="_blank"
              rel="noreferrer"
              onMouseEnter={() => soundFX.playBlip(620)}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 text-xs font-mono tracking-wider btn-3d-secondary cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 text-[var(--c-accent)] dark:text-[var(--c-accent)] shrink-0" />
              <span>{project.proposalPdf.title}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </a>
          )}

          {project.playUrl && (
            <button
              type="button"
              onClick={() => onOpenSpec(project, true)}
              className="inline-flex items-center justify-center gap-2 h-10 min-w-[156px] px-4 text-xs font-mono tracking-wider btn-3d-secondary cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 text-[var(--c-accent)] dark:text-[var(--c-accent)] shrink-0" />
              <span>{playNowLabel}</span>
            </button>
          )}
        </div>
      </motion.div>
    </motion.article>
  );
};
