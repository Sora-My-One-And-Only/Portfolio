import { useEffect, useEffectEvent, useState, type FC } from 'react';
import { TriangleAlert } from 'lucide-react';
import { SITE_NOTICE } from '../../content/disclaimer';
import { LOCALES, LOCALE_NAMES, type Locale } from '../../content/interface-copy';
import { SoundCheck } from './SoundCheck';
import { WARNING } from '../../content/omote/warning';

/** 目を閉じるように暗くなるまで（styles/omote-warning.css と合わせる） */
const SHUT_MS = 700;

/** 開いて最初に出る、白い注意書き。地下通路の壁のように、何もない中に札だけがある。「入る」を押すと暗くなり、onEnter を呼ぶ。
    注意は読めなければ意味がなく、ヘッダーの言語の切り替えは本文まで下りないと出ないので、ここでも言語を選べるようにする。音の大きさも、驚かされる前に、ここで決めてもらう */
export const OmoteWarning: FC<{ locale: Locale; onLocaleChange: (locale: Locale) => void; onEnter: () => void }> = ({ locale, onLocaleChange, onEnter }) => {
  const { title, lines, enter, ...check } = WARNING[locale];
  const [shutting, setShutting] = useState(false);
  const leave = useEffectEvent(onEnter);
  useEffect(() => {
    if (!shutting) return;
    const timer = window.setTimeout(leave, SHUT_MS);
    return () => window.clearTimeout(timer);
  }, [shutting]);

  return (
    <main className="omote-warning" data-shutting={shutting}>
      <div className="omote-warning-sign">
        <div role="group" aria-label="Language" className="mb-8 flex justify-center gap-2">
          {LOCALES.map(loc => (
            <button key={loc} type="button" lang={loc === 'zh' ? 'zh-CN' : loc} aria-pressed={loc === locale} onClick={() => onLocaleChange(loc)}
              className="omote-warning-locale h-10 min-w-20 px-3 text-sm cursor-pointer">{LOCALE_NAMES[loc]}</button>
          ))}
        </div>
        <TriangleAlert aria-hidden="true" className="w-9 h-9 mx-auto" strokeWidth={1.6} />
        <h1 className="mt-4 text-2xl font-semibold tracking-[0.3em] indent-[0.3em]">{title}</h1>
        <div className="mt-7 space-y-2.5 text-sm sm:text-base leading-relaxed">
          {lines.map(line => <p key={line} className="text-balance">{line}</p>)}
        </div>
        <SoundCheck {...check} />
        <button type="button" autoFocus onClick={() => setShutting(true)}
          className="omote-warning-enter mt-8 h-11 px-12 text-sm tracking-[0.2em] cursor-pointer">{enter}</button>
        {/* フッターは、下へ行くほど暗くなって読めないので、だれもが先に見るここに出す */}
        <p className="mt-8 text-xs leading-relaxed text-balance">{SITE_NOTICE[locale]}</p>
      </div>
    </main>
  );
};
