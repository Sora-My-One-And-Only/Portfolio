import type { FC } from 'react';

/** 音量のつまみ（0〜1）。onDone は、動かし終えて、指かキーを離したとき（いまの大きさを 1 つ聞かせるのに使う） */
export const VolumeInput: FC<{
  value: number;
  onChange: (value: number) => void;
  onDone?: () => void;
  /** 読み上げの名前。label 要素の中に置くときは要らない */
  label?: string;
  className?: string;
}> = ({ value, onChange, onDone, label, className }) => (
  <input
    type="range" min="0" max="100" value={Math.round(value * 100)} aria-label={label} className={className}
    onChange={event => onChange(event.target.valueAsNumber / 100)}
    onPointerUp={onDone} onKeyUp={event => { if (/^(Arrow|Page|Home|End)/.test(event.key)) onDone?.(); }}
  />
);
