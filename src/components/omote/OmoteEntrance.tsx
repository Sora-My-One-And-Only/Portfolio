import { useEffect, useState, type CSSProperties, type FC } from 'react';
import { readWarned, saveWarned } from '../../lib/omote';
import { OmoteSite, type OmoteSiteProps } from './OmoteSite';
import { OmoteWarning } from './OmoteWarning';

/** 表紙が見えてくるまで。電球が割れたあとより短くし、話しかけられるころには見えるようにする */
const OPEN_EYES_MS = 5200;

/**
 * 表版の入口。はじめに注意書きを見せ（読み込み直しただけなら、もう出さない）、入ると、真っ暗な中で目を開けて、
 * 表紙がゆっくり見えてくる。まぶたの動きは、電球が割れたあとと同じもの（styles/omote-lamp.css の waking）を使う。
 * 悪夢の最後に目を閉じたときも、ここから始め直す（begun が増える）。探すのをやめて、はじめからにしたときも同じ。汚れも、変わった題名も、話の続きも残さない。
 */
export const OmoteEntrance: FC<OmoteSiteProps> = (props) => {
  const [warned, setWarned] = useState(readWarned);
  const { begun } = props.omote;
  /** 目を開け終えたのは、何回目の始まりか */
  const [awake, setAwake] = useState(-1);
  const waking = awake !== begun;
  useEffect(() => {
    if (!warned) return;
    const timer = window.setTimeout(() => setAwake(begun), OPEN_EYES_MS);
    return () => window.clearTimeout(timer);
  }, [warned, begun]);

  if (!warned) {
    return <OmoteWarning locale={props.locale} onLocaleChange={props.onLocaleChange} onEnter={() => { saveWarned(); setWarned(true); }} />;
  }
  return (
    <>
      <OmoteSite key={begun} {...props} />
      {waking && <div key={`wake-${begun}`} className="omote-lamp" data-state="waking" style={{ '--wake': `${OPEN_EYES_MS}ms` } as CSSProperties} aria-hidden="true" />}
    </>
  );
};
