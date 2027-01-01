import { useEffect, useEffectEvent, useRef, useState, type FC } from 'react';
import { Lock } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { OMEN_WORDS } from '../../content/omote/omens';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { useSurfaceWords } from '../../hooks/useSurfaceWords';
import { arrivedAt } from '../../lib/omens';
import { watchView } from '../../lib/in-view';
import { OPEN_WORKS, SEALED_WORKS } from '../../lib/omote-sealed';

/** 触れられてから消えるまで（styles/omote-omens.css の omote-extra-gone と合わせる） */
const GONE_MS = 520;

/** 作品の一覧に紛れ込んだ、訪問者自身のカード。触れるか、見ている所から外れると、無かったことになる */
export const ExtraWork: FC<{ locale: Locale; name: string; onGone: () => void }> = ({ locale, name, onGone }) => {
  const card = useRef<HTMLElement>(null);
  const [touched, setTouched] = useState(false);
  const { locked } = useSurfaceWords(locale);
  const words = OMEN_WORDS[locale];
  const gone = useEffectEvent(onGone);

  useEffect(() => {
    let seen = false;
    const observer = watchView(entry => {
      // 2 階層目に隠れている間は、まだ見られていない。
      if (entry.isIntersecting) seen = !document.querySelector('.omote-sheet') || seen;
      else if (seen) gone();
    });
    observer.observe(card.current!);
    // 一覧がずっと画面の中にあると、見張りに変化が届かないので、覆いが外れたかを確かめ続ける。
    const watch = window.setInterval(() => {
      const { top, bottom } = card.current!.getBoundingClientRect();
      if (bottom > 0 && top < window.innerHeight && !document.querySelector('.omote-sheet')) seen = true;
    }, 400);
    return () => {
      observer.disconnect();
      window.clearInterval(watch);
    };
  }, []);
  useEffect(() => {
    if (!touched) return;
    const timer = window.setTimeout(() => gone(), GONE_MS);
    return () => window.clearTimeout(timer);
  }, [touched]);

  return (
    <article ref={card} aria-hidden="true" data-touched={touched} onClick={() => setTouched(true)} className="omote-extra omote-work omote-sealed">
      <div className="omote-extra-photo omote-work-photo" />
      <div className="omote-work-text">
        <div className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-ink-3)]">{EDITORIAL_COPY[locale].platePrefix} #0{OPEN_WORKS.length + SEALED_WORKS.length + 1}</div>
        <div className="omote-work-title mt-1.5 xl:mt-3 font-editorial text-base sm:text-lg xl:text-xl font-semibold tracking-tight leading-snug">{name || words.you}</div>
        <p className="omote-work-summary mt-2 mb-3 text-xs xl:text-sm text-[var(--c-ink-2)] leading-relaxed">{words.extra(arrivedAt())}</p>
        <div className="mt-auto pt-2 xl:pt-3 border-t border-[var(--c-rule)] text-xs text-[var(--c-accent)]">
          <Lock className="inline w-3.5 h-3.5 mr-1.5 align-[-0.15em]" />{locked}
        </div>
      </div>
    </article>
  );
};
