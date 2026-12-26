import { useEffect, useRef, type FC } from 'react';
import canBody from '../../../assets/scenes/cyber/can-body.webp';
import canEnd from '../../../assets/scenes/cyber/can-end.webp';
import machine from '../../../assets/scenes/cyber/vendor.webp';
import type { Locale } from '../../../content/interface-copy';
import { CYBER_WORDS } from '../../../content/world-words/cyber';
import { soundFX } from '../../../lib/sound';
import '../../../styles/world-cyber-eggs.css';
import { useVendor } from './useVendor';

/** 宛先の大きな文字の上に立っている、おしゃべりな自動販売機。押すと話し、何度か付き合うと、缶を 1 本くれる */
export const CyberVendor: FC<{ locale: Locale }> = ({ locale }) => {
  const seat = useRef<HTMLDivElement>(null), face = useRef<HTMLCanvasElement>(null), can = useRef<HTMLSpanElement>(null);
  const { line, typed, given, hover, press } = useVendor(face, locale);

  // 缶は、文字の上を左へ転がって、背の高い「@」に当たって止まる。文字の上に立っていない狭い画面では、床を少しだけ転がる
  useEffect(() => {
    if (!given) return;
    const roll = () => {
      const mail = seat.current!.parentElement!.querySelector('a')!, text = mail.firstChild!, at = text.textContent!.indexOf('@');
      const box = can.current!.getBoundingClientRect(), start = box.left + box.width * 0.558;
      const letter = document.createRange();
      letter.setStart(text, Math.max(0, at));
      letter.setEnd(text, at + 1);
      const stands = getComputedStyle(seat.current!).position === 'absolute' && at > 0;
      const far = Math.max(40, stands ? start - letter.getBoundingClientRect().right - box.width * 0.36 : innerWidth * 0.36);
      can.current!.style.setProperty('--far', `${-far}px`);
      can.current!.style.setProperty('--spin', `${-far / (box.width * 0.386) * 57.3}deg`);
    };
    roll();
    soundFX.playEgg('drop');
    soundFX.playEgg('roll', { wait: 0.32 });
    soundFX.playEgg('drop', { wait: 1.86, level: 0.22, rate: 1.7 });
    addEventListener('resize', roll);
    return () => removeEventListener('resize', roll);
  }, [given]);

  return (
    <div ref={seat} className="cy-vendor">
      <button
        type="button" data-quiet data-egg="vendor" aria-label={CYBER_WORDS[locale].vendor} onClick={press}
        onPointerEnter={() => { hover(true); soundFX.prepareEggs(['say', 'drop', 'roll']); }} onPointerLeave={() => hover(false)} onFocus={() => hover(true)} onBlur={() => hover(false)}
      >
        <img src={machine} alt="" loading="lazy" decoding="async" />
        <canvas ref={face} aria-hidden="true" />
      </button>
      {given && <span ref={can} className="cy-can" aria-hidden="true"><i><img src={canBody} alt="" /><img src={canEnd} alt="" /></i></span>}
      {/* 読み上げには、1 文字ずつではなく、まとめて渡す */}
      <span className="sr-only" aria-live="polite">{line?.say}</span>
      <span className="cy-say" aria-hidden="true">{line && <span key={line.say}>{line.say.slice(0, typed)}<i>{line.say.slice(typed)}</i></span>}</span>
    </div>
  );
};
