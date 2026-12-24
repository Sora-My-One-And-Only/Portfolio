import { useEffect, useState, type CSSProperties, type FC } from 'react';
import { readWarned, saveWarned } from '../../lib/omote';
import { OmoteSite, type OmoteSiteProps } from './OmoteSite';
import { OmoteWarning } from './OmoteWarning';

/** 表紙が見えてくるまで。電球が割れたあとより短くし、話しかけられるころには見えるようにする */
const OPEN_EYES_MS = 5200;

/**
 * 表版の入口。はじめに注意書きを見せ（読み込み直しただけなら、もう出さない）、入ると、真っ暗な中で目を開けて、
 * 表紙がゆっくり見えてくる。まぶたの動きは、電球が割れたあとと同じもの（styles/omote-lamp.css の waking）を使う。
 */
export const OmoteEntrance: FC<OmoteSiteProps> = (props) => {
  const [warned, setWarned] = useState(readWarned);
  const [waking, setWaking] = useState(true);
  useEffect(() => {
    if (!warned) return;
    const timer = window.setTimeout(() => setWaking(false), OPEN_EYES_MS);
    return () => window.clearTimeout(timer);
  }, [warned]);

  if (!warned) {
    return <OmoteWarning locale={props.locale} onLocaleChange={props.onLocaleChange} onEnter={() => { saveWarned(); setWarned(true); }} />;
  }
  return (
    <>
      <OmoteSite {...props} />
      {waking && <div className="omote-lamp" data-state="waking" style={{ '--wake': `${OPEN_EYES_MS}ms` } as CSSProperties} aria-hidden="true" />}
    </>
  );
};
