import { useRef, type FC, type RefObject } from 'react';
import { POKE_LABEL } from '../../content/omote/pokes';
import type { Locale } from '../../content/interface-copy';
import { useRabbitDrawing } from '../../hooks/useRabbitDrawing';
import { useRabbitGaze } from '../../hooks/useRabbitGaze';
import { useRabbitGlitch } from '../../hooks/useRabbitGlitch';
import { useRabbitPoke } from '../../hooks/useRabbitPoke';
import type { ShapeId } from '../../lib/pokes';
import { StudioMark } from '../common/StudioMark';
import { RabbitEye } from './RabbitEye';

/**
 * 表紙のうさぎ。still の間は、ふつうのマークのまま。故障すると、本体の後ろから赤と青緑の像がはみ出し、画面を横切る帯が走る（動きは styles/omote-rabbit.css）。落書きや液体の金属などは、画布に描く（lib/rabbit-fx/）。
 * 目は、ときどきだけ、マウスを追って回る（hooks/useRabbitGaze.ts）。
 * 押すと形が変わり、ときどき返事をする。何が起きるかは onPoke が選ぶ（lib/pokes.ts）。故障とぶつからないよう、形は外側の 1 枚（omote-rabbit-pose）だけを動かす。
 */
export const OmoteRabbit: FC<{ rabbitRef: RefObject<HTMLDivElement | null>; still?: boolean; locale: Locale; onPoke: () => ShapeId }> = ({ rabbitRef, still = false, locale, onPoke }) => {
  const { glitch, letter, drawing, ms } = useRabbitGlitch(still);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gaze = useRabbitGaze(rabbitRef, still);
  useRabbitDrawing(rabbitRef, canvasRef, { kind: drawing, ms, letter, gaze, still });
  const poseRef = useRef<HTMLButtonElement>(null);
  const warpRef = useRef<SVGFEDisplacementMapElement>(null);
  const { play, press } = useRabbitPoke(poseRef, warpRef);
  return (
    <div ref={rabbitRef} className="omote-rabbit w-40 h-40 sm:w-60 sm:h-60" data-glitch={glitch} data-letter={letter}>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id="omote-poke-warp" x="-40%" y="-40%" width="180%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.014 0.042" numOctaves="2" result="noise" />
          <feDisplacementMap ref={warpRef} in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <i className="omote-rabbit-band" aria-hidden="true" />
      <button ref={poseRef} type="button" aria-label={POKE_LABEL[locale]} className="omote-rabbit-pose" onPointerDown={press} onClick={() => play(onPoke())}>
        <span className="omote-rabbit-ghost is-red"><StudioMark className="w-full h-full" /></span>
        <span className="omote-rabbit-ghost is-cyan"><StudioMark className="w-full h-full" /></span>
        <span className="omote-rabbit-body"><StudioMark className="w-full h-full" /><RabbitEye /></span>
        <canvas ref={canvasRef} className="omote-rabbit-canvas" aria-hidden="true" />
      </button>
    </div>
  );
};
