import { useEffect, useRef, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import type { ProfileTopic } from '../../../content/profile';
import { bars, blot, head, scrawl } from '../../../lib/scene/splat-glyphs';

/** この街の字と印は、壁の海報と同じ筆（lib/scene/splat-glyphs）で描く */
const Drawn: FC<{ className: string; wide: number; high: number; draw: (pen: CanvasRenderingContext2D) => void }> = ({ className, wide, high, draw }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const pen = ref.current!.getContext('2d')!; pen.setTransform(2, 0, 0, 2, 0, 0); pen.clearRect(0, 0, wide, high); draw(pen); }, [draw, wide, high]);
  return <canvas ref={ref} className={className} width={wide * 2} height={high * 2} aria-hidden="true" />;
};
const WHITE = '#fff', HOLE = '#000';
const line = (pen: CanvasRenderingContext2D, width: number, ...points: [number, number][]) => { pen.strokeStyle = WHITE; pen.lineWidth = width; pen.lineCap = pen.lineJoin = 'round'; pen.beginPath(); points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y))); pen.stroke(); };
/** 4 つの項目の印：兔の名札・耳でたずねる・兔のコントローラー・耳の生えた鉛筆 */
const PICTS: Record<ProfileTopic, (pen: CanvasRenderingContext2D) => void> = {
  intro: pen => { pen.fillStyle = WHITE; pen.beginPath(); pen.roundRect(14, 30, 92, 74, 11); pen.fill(); pen.fillRect(50, 16, 20, 18); pen.fillStyle = HOLE; pen.beginPath(); pen.roundRect(53, 22, 14, 6, 3); pen.fill(); head(pen, 42, 66, 52, HOLE, WHITE); pen.fillStyle = HOLE; for (const [y, w] of [[54, 28], [67, 20], [80, 26]]) { pen.beginPath(); pen.roundRect(68, y, w, 6.5, 3); pen.fill(); } },
  qa: pen => { pen.fillStyle = WHITE; pen.beginPath(); pen.roundRect(10, 12, 74, 58, 20); pen.moveTo(26, 62); pen.lineTo(20, 88); pen.lineTo(48, 66); pen.fill(); pen.fillStyle = pen.strokeStyle = HOLE; pen.lineWidth = 8; pen.lineCap = 'round'; pen.beginPath(); pen.arc(47, 33, 10, Math.PI, Math.PI * 2.35); pen.quadraticCurveTo(47, 45, 47, 49); pen.stroke(); pen.beginPath(); pen.arc(47, 60, 4.6, 0, Math.PI * 2); pen.fill(); head(pen, 86, 86, 66, HOLE, HOLE); head(pen, 86, 86, 56, WHITE, HOLE); },
  playlog: pen => { head(pen, 60, 38, 74, WHITE, WHITE); pen.fillStyle = WHITE; pen.beginPath(); pen.roundRect(10, 48, 100, 44, 22); pen.fill(); pen.beginPath(); pen.ellipse(25, 82, 15, 23, 0.32, 0, Math.PI * 2); pen.ellipse(95, 82, 15, 23, -0.32, 0, Math.PI * 2); pen.fill(); pen.fillStyle = HOLE; pen.fillRect(28, 58, 7, 21); pen.fillRect(21, 65, 21, 7); for (const [x, y] of [[82, 62], [93, 71], [71, 71], [82, 80]]) { pen.beginPath(); pen.arc(x, y, 4.2, 0, Math.PI * 2); pen.fill(); } },
  skills: pen => { blot(pen, 34, 88, 25, WHITE, 0.8); pen.save(); pen.translate(66, 58); pen.rotate(0.72); pen.fillStyle = WHITE; pen.fillRect(-13, -36, 26, 62); pen.beginPath(); pen.moveTo(-13, 30); pen.lineTo(13, 30); pen.lineTo(0, 56); pen.fill(); pen.fillStyle = HOLE; pen.fillRect(-3, -28, 6, 48); pen.restore(); line(pen, 10, [82, 22], [76, 4]); line(pen, 10, [96, 32], [113, 26]); },
};
export const Pict: FC<{ name: ProfileTopic; seed: number }> = ({ name }) => <Drawn className="sp-pict" wide={120} high={120} draw={PICTS[name]} />;

const strip = (pen: CanvasRenderingContext2D) => { scrawl(pen, 7, 6, 4, 5, 30, HOLE); bars(pen, 238, 4, 128, 32, 4, HOLE); };
/** 荷札の頭：この街の字・縦じま・小さな札 */
export const Strip: FC<{ locale: Locale; note: string }> = ({ note }) => <p className="sp-strip" aria-hidden="true"><Drawn className="sp-script" wide={370} high={40} draw={strip} /><b>{note}</b></p>;
