import { useEffect, useRef, useState, type FC } from 'react';
import type { ProfileTopic } from '../../../content/profile';
import { PLAY_RECORDS } from '../../../content/profile/playlog';
import { runFigure, type Figure } from '../../../lib/holo/figure';
import { mountains, nut, question, rabbit, type Grid, type Shape } from '../../../lib/holo/shapes';

/** 山の数。遊んだ時間の長い順に、ここまでを峰にする */
const PEAKS = 90;
const hours = () => PLAY_RECORDS.flatMap(record => (record.excluded || !record.hours ? [] : record.hours)).sort((a, b) => b - a).slice(0, PEAKS);

/** 4 つの入口が、それぞれ何の形で映るか。プレイ履歴は、ほんとうに遊んだ時間でできた山になる */
const SHAPES: Record<ProfileTopic, (grid: Grid) => Shape> = { intro: rabbit, qa: question, playlog: grid => mountains(grid, hours()), skills: nut };
/** 山だけは、少し上から見おろす */
const PITCHES: Record<ProfileTopic, number> = { intro: 0.04, qa: 0.04, playlog: 0.4, skills: 0.22 };

/** 谷に立つ立体映像。つかんで回せる。描けない端末では、何も出さない */
export const StrandFigure: FC<{ topic: ProfileTopic }> = ({ topic }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const figure = useRef<Figure | null>(null);
  const [broken, setBroken] = useState(false);
  const held = useRef<{ x: number; y: number } | null>(null);

  // はじめから、いまの形で現れる（うさぎを通って組み替わると、待たされる）
  const first = useRef(topic);
  useEffect(() => {
    const made = runFigure(ref.current!, SHAPES, PITCHES, first.current, error => { setBroken(true); console.warn('Figure unavailable', error); });
    figure.current = made;
    return () => { made.stop(); figure.current = null; };
  }, []);
  useEffect(() => figure.current?.show(topic), [topic]);

  if (broken) return null;
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="st-figure"
      onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); held.current = { x: event.clientX, y: event.clientY }; }}
      onPointerMove={event => {
        if (!held.current) return;
        figure.current?.turn(event.clientX - held.current.x, event.clientY - held.current.y);
        held.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerUp={() => { held.current = null; }}
      onPointerCancel={() => { held.current = null; }}
    />
  );
};
