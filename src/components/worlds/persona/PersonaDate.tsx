import { useEffect, useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { HOURS, PERSONA_WORDS } from '../../../content/world-words/persona';
import { CutText } from './CutText';

const INTL: Record<Locale, string> = { ja: 'ja-JP', zh: 'zh-CN', en: 'en-US' };

/** 左上の日付：訪問者の時計の、月日・曜日・時間帯。押すと、表紙へ戻る */
export const PersonaDate: FC<{ locale: Locale; onHome: () => void }> = ({ locale, onHome }) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);
  const words = PERSONA_WORDS[locale], part = HOURS.filter(from => now.getHours() >= from).length - 1;
  return (
    <button type="button" className="ps-date" onClick={onHome} aria-label={words.home}>
      <span className="ps-date-day" aria-hidden="true"><CutText text={String(now.getMonth() + 1)} locale="en" seed={3} quiet /><i>/</i><CutText text={String(now.getDate())} locale="en" seed={8} quiet /></span>
      <span className="ps-date-side" aria-hidden="true">
        <b data-sunday={now.getDay() === 0 || undefined}>{now.toLocaleDateString(INTL[locale], { weekday: locale === 'zh' ? 'narrow' : 'short' })}</b>
        <small>{words.hours[part]}</small>
      </span>
    </button>
  );
};
