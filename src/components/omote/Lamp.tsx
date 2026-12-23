import { useRef, type FC } from 'react';
import { useLamp } from '../../hooks/useLamp';

/** 明かりが弱ったときに、画面にかぶさる暗がり。動きは hooks/useLamp.ts、割れたあとの残り火は styles/omote-lamp.css */
export const Lamp: FC<Parameters<typeof useLamp>[1]> = (props) => {
  const shade = useRef<HTMLDivElement>(null);
  useLamp(shade, props);
  return <div ref={shade} className="omote-lamp" aria-hidden="true" />;
};
