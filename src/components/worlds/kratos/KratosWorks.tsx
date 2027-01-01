import { useChapterChoice } from '../../../hooks/useChapterChoice';
import { useEffect, useRef, useState, type CSSProperties, type FC } from 'react';
import { animate, useInView } from 'motion/react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import type { ProjectSpec } from '../../../content/works';
import type { Piece } from '../../../lib/scene/kratos-pieces';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Boss } from './Boss';
import { KratosTitle } from './KratosTitle';
import { Relief } from './Relief';

/** 作品ごとの円い板と、その世界へ渡る光の色 */
const REALMS: readonly { medal: Piece; light: readonly [number, number, number] }[] = [
  { medal: 'arcane', light: [0.24, 0.66, 1.0] },
  { medal: 'sunder', light: [1.0, 0.40, 0.18] },
  { medal: 'destiny', light: [1.0, 0.70, 0.22] },
  { medal: 'level', light: [0.26, 0.92, 0.56] },
  { medal: 'spark', light: [0.66, 0.42, 1.0] },
];
const STEP = 360 / FRONT_WORKS.length;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 作品：世界を渡る大きな輪。選ぶと輪が回って、その印が右の針の所で止まり、光の橋が作品の絵まで伸びる */
export const KratosWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale];
  const orbit = useRef<HTMLDivElement>(null), bridge = useRef<HTMLElement>(null), turned = useRef(90);
  const near = useInView(orbit, { once: true, amount: 0.35 });
  const [active, setActive] = useChapterChoice('works');
  const [aimed, setAimed] = useState<number | null>(null);
  /** 光の橋が届いて、絵が見えている作品 */
  const [reached, setReached] = useState<number | null>(calm ? active : null);
  const nameOf = (one: ProjectSpec) => one.title[locale].split(/｜|: /)[0];
  const project = FRONT_WORKS[active];

  // 輪の角度と、橋の伸びは、壁を描く側も読むので、要素の変数に書く
  useEffect(() => {
    const [wheel, beam] = [orbit.current!, bridge.current!];
    const spin = (value: number) => { turned.current = value; wheel.style.setProperty('--turn', `${value}`); wheel.querySelector<HTMLElement>('[data-relief="wheel"]')!.style.setProperty('--turn', `${value}`); };
    const goal = 90 - active * STEP, from = turned.current, short = ((goal - from) % 360 + 540) % 360 - 180;
    ['--r', '--g', '--b'].forEach((name, i) => beam.style.setProperty(name, `${REALMS[active].light[i]}`));
    if (calm || !near) { spin(goal); beam.style.setProperty('--on', near ? '1' : '0'); if (near) setReached(active); return; }
    beam.style.setProperty('--on', '0');
    const turning = animate(from, from + short, { duration: Math.max(0.25, Math.abs(short) / 150), ease: [0.6, 0, 0.2, 1], onUpdate: spin });
    const reaching = animate(0, 1, { duration: 0.85, delay: Math.abs(short) / 150 * 0.85 + 0.1, ease: 'easeOut', onUpdate: value => { beam.style.setProperty('--on', `${value}`); if (value > 0.72) setReached(active); } });
    return () => { turning.stop(); reaching.stop(); };
  }, [active, near]);

  const go = (i: number) => {
    if (i === active) return;
    soundFX.playTurn();
    setReached(null);
    setActive(i);
  };
  return (
    <section id="works" className="kr-section kr-works">
      <header data-soot="0.55">
        <KratosTitle runes="ᚹᛖᚱᚲ">{c.worksTitle}</KratosTitle>
        <p className="kr-lead">{c.worksLead}</p>
      </header>
      <div ref={orbit} className="kr-orbit" style={{ '--turn': 90 } as CSSProperties}>
        <Relief piece="wheel" className="kr-wheel" />
        <p aria-hidden="true" data-soot="0.58">{/* 円に収まるように、くっついた 2 語の間でだけ折り返せるようにする */}{nameOf(FRONT_WORKS[aimed ?? active]).replace(/([a-z])([A-Z])/g, '$1\u200b$2')}</p>
        <nav aria-label={c.worksTitle}>
          {FRONT_WORKS.map((one, i) => (
            <button key={one.id} type="button" aria-label={nameOf(one)} aria-current={i === active || undefined} style={{ '--at': i * STEP - 90 } as CSSProperties} onPointerEnter={() => setAimed(i)} onPointerLeave={() => setAimed(null)} onFocus={() => setAimed(i)} onBlur={() => setAimed(null)} onClick={() => go(i)}>
              <Relief piece={REALMS[i].medal} lit={i === active || i === aimed} />
            </button>
          ))}
        </nav>
      </div>
      <i ref={bridge} className="kr-bridge" data-beam="" aria-hidden="true" />
      <button type="button" className="kr-vision" data-open={reached === active || undefined} tabIndex={-1} aria-hidden="true" onClick={() => onOpen(project)}>
        <Relief piece="frame" lit={reached === active} />
        <img key={project.id} src={project.image} alt="" style={{ objectPosition: project.focus }} />
      </button>
      <article key={project.id} aria-live="polite" data-soot="0.7">
        <p className="kr-role">{project.roleTag[locale]}</p>
        <WorkTitle title={project.title[locale]} as="h3" />
        <p>{project.summary[locale]}</p>
        <dl>{project.metrics.map(metric => <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{metric.value[locale]}</dd></div>)}</dl>
        <WorkActions project={project} locale={locale} onOpen={onOpen} />
        <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
      </article>
      <Boss rune="rune-a" />
    </section>
  );
};
