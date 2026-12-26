import { useEffect, useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { NIER_WORDS } from '../../../content/world-words/nier';
import { unit } from '../../../lib/nier/unit';

/** 黒い画面が出ている長さ（ミリ秒） */
const ENDS_MS = 5600;

/** 途中で終わってしまったときの、黒い画面。ひと言だけ出て、ひとりでに立ち上がり直す。押しても、キーでも、早く戻れる */
export const NierLast: FC<{ locale: Locale }> = ({ locale }) => {
  const { last, out } = useSyncExternalStore(unit.watch, unit.look), t = NIER_WORDS[locale];
  useEffect(() => () => unit.reboot(), []);
  useEffect(() => {
    if (!last) return;
    const begun = performance.now(), skip = (event: Event) => { if (performance.now() - begun < 500) return; event.preventDefault(); unit.reboot(); };
    const timer = window.setTimeout(unit.reboot, ENDS_MS);
    addEventListener('pointerdown', skip); addEventListener('keydown', skip);
    return () => { clearTimeout(timer); removeEventListener('pointerdown', skip); removeEventListener('keydown', skip); };
  }, [last]);
  return (
    <>
      {out.has('colour') && <i className="ni-grey" aria-hidden="true" />}
      {last && <div className="ni-last" role="status"><p>{t.lasts[last]}</p><small>{t.reboot}</small></div>}
    </>
  );
};
