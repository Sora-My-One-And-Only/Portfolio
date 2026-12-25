import { useEffect, useState, type FC } from 'react';

/** 出ている長さ（ミリ秒） */
const STAYS_MS = 3600;

/** 画面の下に出る字幕。ゲームの中の「拾った」や、せりふと同じ出し方。turn が変わると、同じ言葉でも出し直す */
export const Caption: FC<{ line: string; turn: number }> = ({ line, turn }) => {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!line) { setShown(false); return; }
    setShown(true);
    const timer = window.setTimeout(() => setShown(false), STAYS_MS);
    return () => window.clearTimeout(timer);
  }, [line, turn]);
  return <p className="rs-caption" role="status" data-shown={(shown && !!line) || undefined}>{shown && line ? <span key={turn}>{line}</span> : null}</p>;
};
