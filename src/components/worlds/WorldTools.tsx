import { useEffect, useRef, useState, type FC } from 'react';
import { createPortal } from 'react-dom';
import { LogOut, Volume2, X } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { WORLD_COPY } from '../../content/worlds';
import { LocaleSwitch } from '../layout/LocaleSwitch';
import { SoundSettings } from '../layout/SoundSettings';

/** 世界のページの、言語・サウンド・標志の画面へ戻るボタン。配色と昼夜は世界が決めるので、置かない */
export const WorldTools: FC<{ locale: Locale; onLocaleChange: (locale: Locale) => void; onLeave: () => void }> = ({ locale, onLocaleChange, onLeave }) => {
  const t = WORLD_COPY[locale];
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      trigger.current?.focus();
    };
  }, [open]);

  return (
    <div className="world-tools">
      <LocaleSwitch locale={locale} onChange={onLocaleChange} />
      <button ref={trigger} type="button" className="world-tool" onClick={() => setOpen(true)} aria-label={t.sound} title={t.sound} aria-haspopup="dialog">
        <Volume2 className="h-4 w-4" />
      </button>
      <button type="button" className="world-tool" onClick={onLeave} aria-label={t.leave} title={t.leave}>
        <LogOut className="h-4 w-4" />
      </button>
      {/* ヘッダーの切り抜きや重なりの影響を受けないよう、body の直下に出す */}
      {open && createPortal(
        <div className="world-dialog" onClick={event => { if (event.target === event.currentTarget) setOpen(false); }}>
          <div ref={panel} role="dialog" aria-modal="true" aria-label={t.sound} className="world-dialog-panel">
            <button type="button" className="world-tool world-dialog-close" onClick={() => setOpen(false)} aria-label={t.close}><X className="h-4 w-4" /></button>
            <SoundSettings locale={locale} />
          </div>
        </div>, document.body)}
    </div>
  );
};
