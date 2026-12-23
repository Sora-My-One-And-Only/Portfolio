import type { FC, RefObject } from 'react';
import { useRabbitGlitch } from '../../hooks/useRabbitGlitch';
import { StudioMark } from '../common/StudioMark';
import { RabbitEye } from './RabbitEye';

/** 表紙のうさぎ。still の間は、ふつうのマークのまま。故障すると、本体の後ろから赤と青緑の像がはみ出し、画面を横切る帯が走る（動きは styles/omote-rabbit.css） */
export const OmoteRabbit: FC<{ rabbitRef: RefObject<HTMLDivElement | null>; still?: boolean }> = ({ rabbitRef, still = false }) => {
  const { glitch, letter } = useRabbitGlitch(still);
  return (
    <div ref={rabbitRef} className="omote-rabbit w-40 h-40 sm:w-60 sm:h-60" data-glitch={glitch} data-letter={letter}>
      <i className="omote-rabbit-band" aria-hidden="true" />
      <div className="omote-rabbit-ghost is-red"><StudioMark className="w-full h-full" /></div>
      <div className="omote-rabbit-ghost is-cyan"><StudioMark className="w-full h-full" /></div>
      <div className="omote-rabbit-body"><StudioMark className="w-full h-full" /><RabbitEye /></div>
    </div>
  );
};
