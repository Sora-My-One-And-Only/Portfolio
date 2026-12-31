import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { VENDOR_LINES, type VendorLine } from '../../../content/world-words/cyber';
import { drawFace, type FaceState } from '../../../lib/scene/cyber-face';
import { soundFX } from '../../../lib/sound';
import { calm } from '../../../lib/stage/egg';
import { watchView } from '../../../lib/in-view';

/** 1 文字を打つ間（ミリ秒）と、話し終わってから札をしまうまで */
const PACE: Record<Locale, number> = { ja: 78, zh: 88, en: 36 };
const RESTS = 6500;

/** 夜ふけに来た人か */
const late = () => { const hour = new Date().getHours(); return hour >= 23 || hour < 5; };

/** 自動販売機のおしゃべり：押すたびに次のひとことを、1 文字ずつ、声を付けて話す。顔は点の光で、マウスのほうを見る */
export function useVendor(face: RefObject<HTMLCanvasElement | null>, locale: Locale) {
  const [turn, setTurn] = useState(-1);
  const [night] = useState(late);
  const [typed, setTyped] = useState(0);
  const [open, setOpen] = useState(false);
  const [over, setOver] = useState(false);
  const [given, setGiven] = useState(false);
  const [seen, setSeen] = useState(false);
  const look = useRef<FaceState>({ mood: 'plain', mouth: 0, gaze: [0, 0], blink: false, tick: 0 });

  const { night: first, talk, again } = VENDOR_LINES[locale];
  const all: readonly VendorLine[] = night ? [first, ...talk] : talk;
  const line = turn < 0 ? null : turn < all.length ? all[turn] : again[(turn - all.length) % again.length];
  const talking = open && !!line && typed < line.say.length;
  const mood = talking ? 'plain' : open && line ? line.mood : over ? 'smile' : 'plain';

  const draw = (change: Partial<FaceState>) => {
    Object.assign(look.current, change);
    if (face.current?.width) drawFace(face.current, look.current);
  };

  useEffect(() => {
    const canvas = face.current!;
    const fit = new ResizeObserver(() => {
      const ratio = Math.min(2, devicePixelRatio || 1);
      [canvas.width, canvas.height] = [Math.round(canvas.clientWidth * ratio), Math.round(canvas.clientHeight * ratio)];
      draw({});
    });
    fit.observe(canvas);
    const watch = watchView(entry => setSeen(entry.isIntersecting));
    watch.observe(canvas);
    return () => { fit.disconnect(); watch.disconnect(); };
  }, []);

  // 見えている間だけ、まばたきをして、マウスを目で追う
  useEffect(() => {
    if (!seen || calm) return;
    let timer = 0;
    const blink = () => {
      draw({ blink: true });
      timer = window.setTimeout(() => { draw({ blink: false }); timer = window.setTimeout(blink, 2200 + Math.random() * 3800); }, 130);
    };
    timer = window.setTimeout(blink, 1800);
    const follow = (event: PointerEvent) => {
      const box = face.current!.getBoundingClientRect();
      const near = (v: number) => Math.round(Math.max(-1, Math.min(1, v)) * 3) / 3;
      const gaze = [near((event.clientX - box.x - box.width / 2) / 420), near((event.clientY - box.y - box.height / 2) / 320)] as const;
      if (gaze.join() !== look.current.gaze.join()) draw({ gaze });
    };
    addEventListener('pointermove', follow, { passive: true });
    return () => { clearTimeout(timer); removeEventListener('pointermove', follow); look.current.blink = false; };
  }, [seen]);

  useEffect(() => { draw({ mood, mouth: talking ? look.current.mouth : 0 }); }, [mood, talking]);
  useEffect(() => {
    if (mood !== 'cry' || calm) return;
    const timer = setInterval(() => draw({ tick: look.current.tick + 1 }), 170);
    return () => clearInterval(timer);
  }, [mood]);

  // 1 文字ずつ。句読点では、ひと息おく
  useEffect(() => {
    if (!talking) return;
    const last = line.say[typed - 1] ?? '';
    const timer = setTimeout(() => {
      const now = line.say[typed], voiced = /[\p{L}\p{N}]/u.test(now);
      if (voiced && (locale !== 'en' || typed % 2 === 0)) soundFX.playEgg('say', { level: 0.75, rate: 0.86 + (now.codePointAt(0)! * 7 % 11) * 0.042, vary: 0 });
      draw({ mouth: voiced ? 1 + typed % 2 : 0 });
      setTyped(typed + 1);
    }, /[。！？!?…]/.test(last) ? PACE[locale] * 4 : /[、，,]/.test(last) ? PACE[locale] * 2.4 : PACE[locale]);
    return () => clearTimeout(timer);
  }, [talking, typed, line, locale]);

  const done = open && !!line && !talking;
  useEffect(() => {
    if (!done) return;
    if (line.can) setGiven(true);
    const timer = setTimeout(() => setOpen(false), RESTS);
    return () => clearTimeout(timer);
  }, [done, line]);

  return {
    line: open ? line : null, typed, given,
    hover: setOver,
    /** 話の途中で押したら、最後まで出す。話し終わっていれば、次のひとこと */
    press() {
      if (talking) { setTyped(line.say.length); return; }
      setTurn(turn + 1);
      setTyped(calm ? 999 : 0);
      setOpen(true);
    },
  };
}
