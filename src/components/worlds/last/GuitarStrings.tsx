import { useEffect, useRef, type FC, type PointerEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { LAST_COPY } from '../../../content/worlds';
import { soundFX } from '../../../lib/sound';
import { send } from '../../../lib/stage/egg';

/** 6 本の弦の、和音ごとの高さ（MIDI の番号。高い弦から）。6 本を鳴らしきるたびに、次の和音へ進む */
const CHORDS = [
  [64, 59, 55, 52, 47, 40], // Em
  [64, 60, 55, 52, 48, 40], // C
  [67, 59, 55, 50, 47, 43], // G
  [66, 62, 57, 50, 45, 42], // D/F#
];
const hertz = (note: number) => 440 * 2 ** ((note - 69) / 12);
/** 弦の揺れが消えるまで（ミリ秒） */
const RINGS_MS = 2200;

/** ギターの弦。ポインターが横切った弦だけが揺れて、鳴る。速くなでるほど、強く鳴る */
export const GuitarStrings: FC<{ locale: Locale }> = ({ locale }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({ last: null as number | null, when: 0, chord: 0, count: 0, hits: CHORDS[0].map(() => ({ at: -Infinity, x: 0.5, force: 0 })), draw: () => {} });

  useEffect(() => {
    const board = canvas.current!, paint = board.getContext('2d')!, { hits } = state.current;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const now = performance.now(), dpr = Math.min(2, devicePixelRatio);
      const wide = board.clientWidth, tall = board.clientHeight;
      if (board.width !== Math.round(wide * dpr)) { board.width = Math.round(wide * dpr); board.height = Math.round(tall * dpr); }
      paint.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint.clearRect(0, 0, wide, tall);
      let moving = false;
      hits.forEach(({ at, x, force }, i) => {
        const age = now - at, y = tall * (i + 0.5) / hits.length;
        const swing = age < RINGS_MS ? force * tall * 0.055 * Math.exp(-age / 520) : 0;
        if (swing > 0.05) moving = true;
        const width = 1.1 + i * 0.42;
        // 揺れている間は、行き来する 2 本に分かれて見える
        for (const side of swing > 0.4 ? [-1, 1] : [0]) {
          paint.beginPath();
          for (let k = 0; k <= 60; k++) {
            const u = k / 60, bow = u < x ? u / x : (1 - u) / (1 - x);
            const wave = swing && Math.sin(Math.PI * Math.min(1, bow) * 0.5) * swing * (side * Math.abs(Math.cos(age * 0.045)) + 0.25 * Math.sin(age * 0.09 + u * 9));
            paint[k ? 'lineTo' : 'moveTo'](u * wide, y + wave);
          }
          paint.lineWidth = width + 2.2;
          paint.strokeStyle = 'rgb(28 18 8 / 0.42)';
          paint.stroke();
          paint.lineWidth = width;
          paint.strokeStyle = i < 2 ? '#fff6e2' : '#f0c98c';
          paint.stroke();
        }
      });
      if (moving) frame = requestAnimationFrame(draw);
    };
    state.current.draw = () => { if (!frame) frame = requestAnimationFrame(draw); };
    draw();
    const resized = new ResizeObserver(draw);
    resized.observe(board);
    return () => { resized.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  const strum = (event: PointerEvent<HTMLCanvasElement>) => {
    const one = state.current, box = canvas.current!.getBoundingClientRect(), { hits } = one;
    const y = (event.clientY - box.top) / box.height * hits.length - 0.5, x = Math.min(0.97, Math.max(0.03, (event.clientX - box.left) / box.width));
    const before = one.last, now = performance.now(), speed = before === null ? 0 : Math.abs(y - before) / Math.max(8, now - one.when);
    one.last = y;
    one.when = now;
    if (before === null) return;
    const crossed = hits.map((_, i) => i).filter(i => (before < i) !== (y < i));
    if (y < before) crossed.reverse();
    crossed.forEach((i, order) => {
      if (now - hits[i].at < 60) return;
      const force = Math.min(1, 0.42 + speed * 12);
      Object.assign(hits[i], { at: now, x, force });
      const note = CHORDS[one.chord][i];
      window.setTimeout(() => soundFX.playString(hertz(note), force, x * 1.2 - 0.6), order * 26);
      if (++one.count % hits.length === 0) one.chord = (one.chord + 1) % CHORDS.length;
    });
    if (!crossed.length) return;
    one.draw();
    // 音は、葉の向こうのキリンにも届く（lib/stage/last/visit.ts）
    for (const i of crossed) send('giraffe', String(i));
  };

  return (
    <figure className="lt-strings">
      <canvas ref={canvas} aria-hidden="true" onPointerMove={strum} onPointerLeave={() => { state.current.last = null; }} />
      <figcaption>{LAST_COPY[locale].strum}</figcaption>
    </figure>
  );
};
