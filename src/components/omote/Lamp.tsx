import { useRef, type CSSProperties, type FC } from 'react';
import { useLamp } from '../../hooks/useLamp';
import { WAKE_MS } from '../../lib/lamp';

/** 明かりが弱ったときに、画面にかぶさる暗がり。動きは hooks/useLamp.ts、割れたあと、目が暗さに慣れていく様子は styles/omote-lamp.css */
export const Lamp: FC<Parameters<typeof useLamp>[1]> = (props) => {
  const shade = useRef<HTMLDivElement>(null);
  useLamp(shade, props);
  return <div ref={shade} className="omote-lamp" style={{ '--wake': `${WAKE_MS}ms` } as CSSProperties} aria-hidden="true" />;
};
