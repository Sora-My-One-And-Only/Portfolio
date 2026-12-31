import { useLayoutEffect, useRef, useSyncExternalStore, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { MGS_WORDS } from '../../../content/world-words/mgs';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/mgs/link';
import { Spot } from '../Spot';

/** 題名：毎回の放映の頭に出る字幕。細い白い字の上に、赤い「第何話」が、少しだけ重なる */
export const Title: FC<{ no: number; children: string }> = ({ no, children }) => <h2 className="mg-title"><i className="mg-ep" aria-hidden="true">Episode {String(no).padStart(2, '0')}</i><span>{children}</span></h2>;
/** 縦に長い画面で、場面の見える帯（lib/stage/mgs/world が読む） */
export const Band: FC = () => <i className="mg-band" data-band aria-hidden="true" />;
export const MgsSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="mg-spot" touch={touch} />;
/** 場面の中の声：映画の字幕。話しているものの、すぐ上に出る */
export const MgsVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => { const one = box.current; if (!line || !one) return; const { width, height } = one.getBoundingClientRect(); one.style.left = `${Math.max(width / 2 + 16, Math.min(innerWidth - width / 2 - 26, line.x))}px`; one.style.top = `${Math.max(height / 2 + 76, Math.min(innerHeight - height - 74, line.y - height * 0.6))}px`; }, [line, locale]);
  return <p role="status" ref={box} className="mg-voice">{line && <span key={line.word}>{MGS_WORDS[locale][line.word]}</span>}</p>;
};
