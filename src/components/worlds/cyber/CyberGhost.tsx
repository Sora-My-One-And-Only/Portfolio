import { useEffect, useRef, type FC } from 'react';
import sitAway from '../../../assets/scenes/cyber/sit-away.webp';
import sitLook from '../../../assets/scenes/cyber/sit-look.webp';
import squatAway from '../../../assets/scenes/cyber/squat-away.webp';
import squatLook from '../../../assets/scenes/cyber/squat-look.webp';
import type { Locale } from '../../../content/interface-copy';
import { CYBER_WORDS, GHOST_LINES } from '../../../content/world-words/cyber';
import { haunt, type Ghost } from '../../../lib/scene/cyber-ghost';
import '../../../styles/world-cyber-eggs.css';
import { useGhost, type GhostSpot } from './useGhost';

const LOOKS = { sit: { away: sitAway, look: sitLook }, squat: { away: squatAway, look: squatLook } };

/** 看板に腰かけている、サングラスのうさぎ。ふだんは通りを眺めていて、指すと、眼鏡をずらしてこちらを見る。押すと、ひとこと言って消える */
export const CyberGhost: FC<{ locale: Locale; spots: readonly GhostSpot[] }> = ({ locale, spots }) => {
  const seat = useRef<HTMLSpanElement>(null), canvas = useRef<HTMLCanvasElement>(null), ghost = useRef<Ghost>(null);
  const { spot, here, line, look, notice, talk, leave } = useGhost(seat, spots);
  const pose = spot === 'step' ? 'squat' : 'sit';
  const lines = GHOST_LINES[locale];
  const say = line === null ? '' : typeof line === 'number' ? lines.talk[line % lines.talk.length] : lines[line];

  useEffect(() => {
    ghost.current = haunt(canvas.current!, LOOKS[pose]);
    return () => ghost.current?.stop();
  }, [pose]);
  useEffect(() => { ghost.current?.show(here ? look ? 'look' : 'away' : ''); }, [here, look, pose]);
  // 読み終わるくらいの間、待ってから消える
  useEffect(() => {
    if (!say) return;
    const timer = setTimeout(leave, 2600 + say.length * (locale === 'en' ? 55 : 120));
    return () => clearTimeout(timer);
  }, [say, locale]);

  return (
    <span ref={seat} className="cy-ghost" data-spot={spot} data-here={here || undefined}>
      <button
        type="button" data-quiet data-egg="ghost" aria-label={CYBER_WORDS[locale].ghost} aria-hidden={!here} tabIndex={here ? 0 : -1} onClick={talk}
        onPointerEnter={() => notice(true)} onPointerLeave={() => notice(false)} onFocus={() => notice(true)} onBlur={() => notice(false)}
      >
        <canvas ref={canvas} aria-hidden="true" />
      </button>
      <span className="cy-say" aria-live="polite">{say && <span>{say}</span>}</span>
    </span>
  );
};
