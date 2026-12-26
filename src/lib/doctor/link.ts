import type { DoctorWord } from '../../content/world-words/doctor';
import { touchable } from '../touch';

/** 広い版面の条件。world-doctor-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を画面に留めて、窓を踊らせられるか（world-doctor-wide.css の、留める所の条件と同じ） */
export const HOLDS = !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');

/** 場面に隠した彩蛋：耳のはまった青い袖・診察室の戸棚・広間の呼び出しぼたん・写真の隅の虫・喫茶の一杯・画面の右の端 */
export type DoctorEgg = 'sleeve' | 'locker' | 'bell' | 'bug' | 'coffee' | 'intern';
/** x・y は、話すものの頭の上（px） */
export interface Line { egg: DoctorEgg; word: DoctorWord; x: number; y: number }
const eggs = touchable<DoctorEgg>();
export const { touch, onTouch, said, watchLine } = eggs;
export const say = (line: Line | null) => eggs.say(line);

let calling = false;
/** 連絡先のぼたんを指している間、灯りの看板の線が、速く打つ */
export const call = (on?: boolean) => (on === undefined ? calling : (calling = on));

/** 1 ドットが何 px か。場面が測って知らせ、題名の字と、部品の角（CSS の --px）が、同じ大きさのドットでそろう */
let grain = 0;
const waiting = new Set<() => void>();
export const grainNow = () => grain || Math.max(2, Math.round(innerHeight / 232));
export const watchGrain = (tell: () => void) => { waiting.add(tell); return () => { waiting.delete(tell); }; };
export function setGrain(px: number) { if (px === grain) return; grain = px; if (px) document.documentElement.style.setProperty('--px', `${px}px`); else document.documentElement.style.removeProperty('--px'); waiting.forEach(tell => tell()); }
