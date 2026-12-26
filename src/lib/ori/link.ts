import type { ProfileTopic } from '../../content/profile';
import type { OriWord } from '../../content/world-words/ori';
import { touchable } from '../touch';

/** 広い版面の条件。world-ori-*.css の @media と、必ずそろえる */
export const WIDE = '(min-width: 1024px) and (min-aspect-ratio: 11/10)';
/** 章を画面に留めて、森の中を飛んで移れるか（world-ori-wide.css の、留める所の条件と同じ） */
export const HOLDS = !matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()');

/** 場面に隠した彩蛋：表紙の光る葉・枝先の実・宙に止まった火種・湖の渦・門の欠けた石・流れてくる羽根 */
export type OriEgg = 'leaf' | 'fruit' | 'ember' | 'tide' | 'stone' | 'plume';
/** x・y は、話すものの頭の上（px） */
export interface Line { egg: OriEgg; word: OriWord; x: number; y: number }
const eggs = touchable<OriEgg>();
export const { touch, onTouch, said, watchLine } = eggs;
export const say = (line: Line | null) => eggs.say(line);

/** 画面の部品から場面へ。works・print：いま見ている作品と記事の番号 */
export const seen = { works: 0, print: 0 };
let [calling, bud] = [false, null as ProfileTopic | null];
/** 連絡先のボタンを指している間、門の文字が灯る */
export const call = (on?: boolean) => (on === undefined ? calling : (calling = on));
/** 指しているつぼみ */
export const bloom = (topic: ProfileTopic | null) => { bud = topic; };
export const bloomed = () => bud;
